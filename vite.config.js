import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// BASE_PATH diisi saat build demo, mis. BASE_PATH=/apotek. Kosong untuk dev lokal.
const basePath = process.env.BASE_PATH ?? '';
if (basePath && !/^\/[a-z]+(-[a-z]+)*$/.test(basePath)) {
	throw new Error(`BASE_PATH tidak valid: "${basePath}" (contoh: /apotek)`);
}

/**
 * Daftar rute diambil dari atribut path="/..." di src/App.jsx (satu sumber kebenaran).
 * Rute dinamis (":id") dan "*" dilewati.
 */
function readRoutes() {
	const src = fs
		.readFileSync(path.resolve('src/App.jsx'), 'utf8')
		.replace(/\/\*[\s\S]*?\*\//g, ' ')
		.replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, ' ')
		.replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
	const routes = new Set();
	for (const m of src.matchAll(/\bpath=["'](\/[^"']*)["']/g)) {
		const r = m[1].replace(/\/+$/, '') || '/';
		if (/^\/[a-z0-9_/-]*$/i.test(r)) routes.add(r);
	}
	return [...routes];
}

/**
 * Setelah bundle ditulis: salin build/index.html ke build/200.html (fallback SPA untuk nginx & QA)
 * dan ke build/<rute>/index.html untuk setiap rute di App.jsx (server statis tanpa fallback tetap jalan).
 * Saat dev, meta CSP dibuang karena preamble React Refresh memakai skrip inline.
 */
function spaFallback() {
	let outDir = 'build';
	return [
		{
			name: 'sd-spa-fallback',
			apply: 'build',
			configResolved(config) {
				outDir = path.resolve(config.root, config.build.outDir);
			},
			closeBundle() {
				const index = path.join(outDir, 'index.html');
				if (!fs.existsSync(index)) return;
				const html = fs.readFileSync(index, 'utf8');
				if (/<script(?![^>]*\bsrc=)[^>]*>\s*\S/i.test(html)) throw new Error('build/index.html berisi skrip inline (dilarang CSP)');
				fs.writeFileSync(path.join(outDir, '200.html'), html);
				const routes = readRoutes();
				if (routes.length < 5) throw new Error(`hanya ${routes.length} rute terbaca dari src/App.jsx (tulis path="/..." absolut)`);
				for (const r of routes) {
					if (r === '/') continue;
					const dir = path.join(outDir, r.slice(1));
					fs.mkdirSync(dir, { recursive: true });
					fs.writeFileSync(path.join(dir, 'index.html'), html);
				}
			}
		},
		{
			name: 'sd-dev-no-csp',
			apply: 'serve',
			transformIndexHtml(html) {
				return html.replace(/<meta http-equiv="content-security-policy"[^>]*>\s*/i, '');
			}
		}
	];
}

export default defineConfig({
	base: basePath ? `${basePath}/` : '/',
	publicDir: 'static',
	plugins: [tailwindcss(), react(), spaFallback()],
	build: {
		outDir: 'build',
		emptyOutDir: true,
		// Jangan inline aset (font/gambar) sebagai data: URI: CSP font-src 'self' memblokirnya.
		assetsInlineLimit: 0,
		sourcemap: false,
		// Chunk Three.js (lazy) memang ~540 KB; bukan bagian JS awal.
		chunkSizeWarningLimit: 700,
		// Tanpa skrip polyfill modulepreload inline.
		modulePreload: { polyfill: false }
	}
});
