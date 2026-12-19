import { createStore, useStore } from './store.js';

/** Kunci localStorage. HARUS sama dengan static/theme-init.js. */
export const THEME_KEY = 'sd-theme';

/** @typedef {'light' | 'dark' | 'system'} ThemeMode */

const store = createStore({ mode: /** @type {ThemeMode} */ ('system'), systemDark: false });

const isDark = (s) => s.mode === 'dark' || (s.mode === 'system' && s.systemDark);

function apply() {
	const root = document.documentElement;
	const dark = isDark(store.get());
	root.classList.toggle('dark', dark);
	root.style.colorScheme = dark ? 'dark' : 'light';
	root.dataset.theme = store.get().mode;
}

/**
 * Store tema: light / dark / system (mengikuti OS). Disimpan di localStorage.
 * Kelas `dark` dipasang di <html>; tanpa flash karena static/theme-init.js
 * sudah memasangnya sebelum halaman tampil.
 * Di komponen: const { mode, dark } = useTheme();
 */
export const theme = {
	store,
	get mode() {
		return store.get().mode;
	},
	get dark() {
		return isDark(store.get());
	},
	/** @param {ThemeMode} next */
	set(next) {
		if (next !== 'light' && next !== 'dark' && next !== 'system') return;
		try {
			localStorage.setItem(THEME_KEY, next);
		} catch {
			/* mode privat: abaikan */
		}
		store.set((s) => ({ ...s, mode: next }));
		apply();
	},
	/** Ganti terang <-> gelap (dipakai tombol di navbar). */
	toggle() {
		theme.set(theme.dark ? 'light' : 'dark');
	},
	/** Dipanggil sekali di src/main.jsx sebelum render pertama. */
	init() {
		const mq = window.matchMedia('(prefers-color-scheme: dark)');
		mq.addEventListener('change', (e) => {
			store.set((s) => ({ ...s, systemDark: e.matches }));
			apply();
		});
		let saved = null;
		try {
			saved = localStorage.getItem(THEME_KEY);
		} catch {
			/* abaikan */
		}
		store.set({ mode: saved === 'light' || saved === 'dark' ? saved : 'system', systemDark: mq.matches });
		apply();
	}
};

/** @returns {{ mode: ThemeMode, dark: boolean }} */
export function useTheme() {
	const mode = useStore(store, (s) => s.mode);
	const dark = useStore(store, isDark);
	return { mode, dark };
}
