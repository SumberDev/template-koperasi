/** Navbar situs (menempel). Berisi toggle tema & bahasa, tombol janji, dan tautan kecil Masuk staf. */
import { useEffect, useState } from 'react';
import { Menu, X, CalendarCheck } from 'lucide-react';
import Logo from '../../lib/layout/Logo.jsx';
import ThemeToggle from '../../lib/layout/ThemeToggle.jsx';
import LangToggle from '../../lib/layout/LangToggle.jsx';
import AppLink from '../../lib/components/AppLink.jsx';
import Button from '../../lib/components/Button.jsx';
import { t } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';

const LINKS = [
	['#tur', 'landing.nav.tour'],
	['#tarif', 'landing.nav.tarif'],
	['#pengurus', 'landing.nav.team'],
	['#catatan', 'landing.nav.notes'],
	['#lokasi', 'landing.nav.visit'],
	['#tanya', 'landing.nav.faq']
];

export default function SiteNav() {
	const [open, setOpen] = useState(false);
	useEffect(() => {
		if (!open) return;
		const onKey = (e) => e.key === 'Escape' && setOpen(false);
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, [open]);

	return (
		<header className="sticky top-0 z-50 border-b border-line bg-glass backdrop-blur-lg">
			<div className="mx-auto flex h-16 max-w-[96rem] items-center gap-2 px-3 sm:gap-3 sm:px-6">
				<Logo className="shrink-0" />
				<nav aria-label={t('a11y.mainNav')} className="ml-6 hidden items-center gap-1 xl:flex">
					{LINKS.map(([href, key]) => (
						<a key={href} href={href} className="rounded-[10px] px-3 py-2 text-sm font-medium text-muted transition hover:bg-surface-2 hover:text-fg">
							{t(key)}
						</a>
					))}
				</nav>
				<div className="ml-auto flex items-center gap-1 sm:gap-2">
					<AppLink href={link('/login')} className="hidden px-2 text-sm font-medium text-muted underline-offset-4 hover:text-fg hover:underline sm:inline">
						{t('landing.nav.login')}
					</AppLink>
					<LangToggle />
					<ThemeToggle />
					<Button href="#lokasi" size="sm" className="hidden sm:inline-flex">
						<CalendarCheck className="size-4" aria-hidden="true" />
						{t('landing.nav.book')}
					</Button>
					<button
						type="button"
						className="grid size-10 place-items-center rounded-[10px] border border-line text-fg xl:hidden"
						aria-expanded={open}
						aria-controls="site-menu"
						aria-label={open ? t('a11y.closeMenu') : t('a11y.openMenu')}
						onClick={() => setOpen((v) => !v)}
					>
						{open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
					</button>
				</div>
			</div>
			{open && (
				<div id="site-menu" className="border-t border-line bg-surface xl:hidden">
					<nav aria-label={t('landing.nav.menu')} className="mx-auto grid max-w-[96rem] grid-cols-2 gap-1 p-3 sm:grid-cols-3 sm:px-6">
						{LINKS.map(([href, key]) => (
							<a key={href} href={href} onClick={() => setOpen(false)} className="rounded-[10px] px-3 py-3 text-base font-medium text-fg hover:bg-surface-2">
								{t(key)}
							</a>
						))}
						<Button href="#lokasi" className="col-span-2 mt-1 sm:col-span-1" onClick={() => setOpen(false)}>
							{t('landing.nav.book')}
						</Button>
						<AppLink href={link('/login')} className="col-span-2 px-3 py-3 text-sm text-muted underline underline-offset-4 sm:col-span-1" onClick={() => setOpen(false)}>
							{t('landing.nav.login')}
						</AppLink>
					</nav>
				</div>
			)}
		</header>
	);
}
