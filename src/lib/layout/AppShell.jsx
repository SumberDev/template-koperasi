/**
 * Kerangka dashboard: sidebar + navbar + konten. Dipakai sebagai layout route /dashboard di src/App.jsx.
 * Halaman anak dirender lewat <Outlet /> (dibungkus Suspense karena halaman dashboard di-lazy-load).
 */
import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import Sidebar from './Sidebar.jsx';
import Navbar from './Navbar.jsx';
import { ui } from '../stores/ui.js';
import { t } from '../i18n/index.js';

export default function AppShell() {
	const { pathname } = useLocation();

	// Tutup drawer mobile setiap pindah halaman.
	useEffect(() => {
		ui.closeMobile();
	}, [pathname]);

	useEffect(() => {
		const onKey = (e) => {
			if (e.key === 'Escape' && ui.mobileOpen) ui.closeMobile();
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, []);

	return (
		<>
			<a href="#main" className="sr-only z-[60] lg:ml-[17rem] rounded-lg border border-line bg-surface px-4 py-2 text-fg focus:not-sr-only focus:fixed focus:top-3">
				{t('a11y.skipToContent')}
			</a>
			<div className="flex min-h-dvh">
				<Sidebar />
				<div className="flex min-w-0 flex-1 flex-col">
					<Navbar />
					<main id="main" className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
						<div className="mx-auto w-full max-w-[88rem]">
							<Suspense fallback={null}>
								<Outlet />
							</Suspense>
						</div>
					</main>
				</div>
			</div>
		</>
	);
}
