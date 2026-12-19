/** Base path aktif, mis. "/apotek" (kosong saat dev). Dari `base` di vite.config.js (env BASE_PATH). */
export const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

/**
 * Bangun URL internal yang benar untuk BASE_PATH apa pun (demo dilayani di /<slug>/).
 * SELALU pakai ini untuk href internal: <AppLink href={link('/dashboard')}> atau <Button href={link('/login')}>.
 * Hasil selalu diakhiri "/" (sama dengan versi Svelte, trailingSlash = 'always').
 * @param {string} path mis. '/', '/login', '/dashboard/orders', '/dashboard/orders?status=paid'
 */
export function link(path = '/') {
	const [pathname, query = ''] = path.split(/(?=[?#])/);
	let p = pathname.startsWith('/') ? pathname : `/${pathname}`;
	if (!p.endsWith('/')) p += '/';
	return `${basePath}${p}${query}`;
}

/**
 * Pathname tanpa base dan tanpa garis miring akhir, mis. "/dashboard/orders". Root = "/".
 * @param {string} pathname
 */
export function stripBase(pathname) {
	let p = basePath && pathname.startsWith(basePath) ? pathname.slice(basePath.length) : pathname;
	if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
	return p || '/';
}

/**
 * Ubah href hasil link() menjadi target React Router (relatif terhadap basename), mis. "/apotek/login/" -> "/login/".
 * Kembalikan null bila href bukan rute internal (anchor "#faq", mailto:, URL lain).
 * @param {string} href
 */
export function toRoute(href) {
	if (!href || !href.startsWith('/') || href.startsWith('//')) return null;
	if (basePath && href !== basePath && !href.startsWith(`${basePath}/`)) return null;
	return href.slice(basePath.length) || '/';
}

/** URL file di folder static/, mis. asset('/illustration.svg'). @param {string} file */
export function asset(file) {
	return `${basePath}${file.startsWith('/') ? file : `/${file}`}`;
}
