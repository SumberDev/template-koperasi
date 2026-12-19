import { createStore, useStore } from './store.js';

/** Kunci localStorage. HARUS sama dengan static/theme-init.js. */
export const SIDEBAR_KEY = 'sd-sidebar';
/** Breakpoint desktop (px), sama dengan `lg` Tailwind. */
export const DESKTOP_MIN = 1024;

const store = createStore({ collapsed: true, mobileOpen: false, desktop: true });

/** Nilai data-state sidebar (dibaca QA): expanded/collapsed (desktop) atau open/closed (mobile). */
const sidebarState = (s) => (s.desktop ? (s.collapsed ? 'collapsed' : 'expanded') : s.mobileOpen ? 'open' : 'closed');

/**
 * State tata letak dashboard.
 * Desktop (>= 1024px): sidebar bisa diciutkan (disimpan). Mobile/tablet: drawer.
 * Di komponen: const { collapsed, mobileOpen, desktop, sidebarState } = useUi();
 */
export const ui = {
	store,
	get collapsed() {
		return store.get().collapsed;
	},
	get mobileOpen() {
		return store.get().mobileOpen;
	},
	get desktop() {
		return store.get().desktop;
	},
	get sidebarState() {
		return sidebarState(store.get());
	},
	toggleSidebar() {
		const s = store.get();
		if (s.desktop) ui.setCollapsed(!s.collapsed);
		else store.set({ ...s, mobileOpen: !s.mobileOpen });
	},
	/** @param {boolean} value */
	setCollapsed(value) {
		store.set((s) => ({ ...s, collapsed: value }));
		document.documentElement.dataset.sidebar = value ? 'collapsed' : 'expanded';
		try {
			localStorage.setItem(SIDEBAR_KEY, value ? 'collapsed' : 'expanded');
		} catch {
			/* abaikan */
		}
	},
	closeMobile() {
		if (store.get().mobileOpen) store.set((s) => ({ ...s, mobileOpen: false }));
	},
	/** Dipanggil sekali di src/main.jsx sebelum render pertama. */
	init() {
		const mq = window.matchMedia(`(min-width: ${DESKTOP_MIN}px)`);
		mq.addEventListener('change', (e) => {
			store.set((s) => ({ ...s, desktop: e.matches, mobileOpen: e.matches ? false : s.mobileOpen }));
		});
		store.set((s) => ({ ...s, desktop: mq.matches, collapsed: document.documentElement.dataset.sidebar === 'collapsed' }));
	}
};

export function useUi() {
	const collapsed = useStore(store, (s) => s.collapsed);
	const mobileOpen = useStore(store, (s) => s.mobileOpen);
	const desktop = useStore(store, (s) => s.desktop);
	return { collapsed, mobileOpen, desktop, sidebarState: sidebarState({ collapsed, mobileOpen, desktop }) };
}
