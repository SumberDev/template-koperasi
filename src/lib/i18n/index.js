import id from './id.json';
import en from './en.json';
import { createStore, useStore } from '../stores/store.js';

/** Kunci localStorage. HARUS sama dengan static/theme-init.js. */
export const LANG_KEY = 'sd-lang';
export const LOCALES = /** @type {const} */ (['id', 'en']);
export const DEFAULT_LOCALE = 'id';

/** @typedef {typeof LOCALES[number]} Locale */

/** @type {Record<Locale, Record<string, any>>} */
const dicts = { id, en };

const store = createStore(/** @type {Locale} */ (DEFAULT_LOCALE));

/** @param {Record<string, any>} dict @param {string} key */
function lookup(dict, key) {
	let node = dict;
	for (const part of key.split('.')) {
		if (node == null || typeof node !== 'object') return undefined;
		node = node[part];
	}
	return node;
}

/**
 * Terjemahkan kunci bertitik, mis. t('nav.dashboard') atau t('table.showing', { from: 1, to: 10, total: 50 }).
 * Bisa dipanggil di render maupun di event handler. Saat bahasa diganti, <App> (yang berlangganan locale)
 * merender ulang seluruh pohon komponen sehingga semua t() ikut berganti.
 * Kunci yang hilang tampil apa adanya (dan gagal QA).
 * @param {string} key
 * @param {Record<string, string | number>} [vars]
 * @returns {string}
 */
export function t(key, vars) {
	let value = lookup(dicts[store.get()], key);
	if (typeof value !== 'string') value = lookup(dicts[DEFAULT_LOCALE], key);
	if (typeof value !== 'string') return key;
	if (!vars) return value;
	return value.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
}

/**
 * Ambil array/objek dari kamus (mis. daftar FAQ). Kembalikan [] bila tidak ada.
 * Panggil di dalam render (bukan di luar komponen) supaya ikut berganti bahasa.
 * @param {string} key
 * @returns {any}
 */
export function tm(key) {
	const value = lookup(dicts[store.get()], key) ?? lookup(dicts[DEFAULT_LOCALE], key);
	return value ?? [];
}

export const i18n = {
	store,
	/** @returns {Locale} */
	get locale() {
		return store.get();
	},
	/** Locale Intl untuk tanggal/angka. */
	get intl() {
		return store.get() === 'en' ? 'en-GB' : 'id-ID';
	},
	/** @param {Locale} next */
	set(next) {
		if (!LOCALES.includes(next)) return;
		document.documentElement.lang = next;
		try {
			localStorage.setItem(LANG_KEY, next);
		} catch {
			/* abaikan */
		}
		store.set(next);
	},
	toggle() {
		i18n.set(store.get() === 'id' ? 'en' : 'id');
	},
	/** Dipanggil sekali di src/main.jsx sebelum render pertama. */
	init() {
		let saved = null;
		try {
			saved = localStorage.getItem(LANG_KEY);
		} catch {
			/* abaikan */
		}
		if (saved === 'id' || saved === 'en') {
			store.set(saved);
			document.documentElement.lang = saved;
		}
	},
	/** Dipanggil setelah render pertama: tampilkan halaman (lihat data-i18n-pending di app.css). */
	ready() {
		delete document.documentElement.dataset.i18nPending;
	}
};

/**
 * Hook berlangganan bahasa aktif. <App> sudah memakainya, jadi komponen biasa cukup memanggil t().
 * Pakai hook ini di komponen yang dibungkus React.memo atau bila butuh `locale`/`intl` sebagai nilai reaktif.
 * @returns {{ locale: Locale, intl: string, t: typeof t, tm: typeof tm }}
 */
export function useI18n() {
	const locale = useStore(store);
	return { locale, intl: locale === 'en' ? 'en-GB' : 'id-ID', t, tm };
}
