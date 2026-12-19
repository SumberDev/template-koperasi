/** Topbar tipis: judul halaman besar + pencarian. data-testid="sidebar-toggle" WAJIB dipertahankan (dipakai QA). */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { Menu, PanelLeftClose, PanelLeftOpen, Search, X } from 'lucide-react';
import ThemeToggle from './ThemeToggle.jsx';
import LangToggle from './LangToggle.jsx';
import AppLink from '../components/AppLink.jsx';
import { ui, useUi } from '../stores/ui.js';
import { t } from '../i18n/index.js';
import { link, stripBase } from '../utils/paths.js';
import { NAV_ITEMS, NAV_TITLES } from '../config/nav.js';
import { MEMBERS } from '../data/koperasi.js';

export default function Navbar() {
	const { desktop, collapsed, mobileOpen } = useUi();
	const { pathname } = useLocation();
	const [q, setQ] = useState('');
	const [focus, setFocus] = useState(false);
	const [mobileSearch, setMobileSearch] = useState(false);
	const box = useRef(/** @type {HTMLDivElement | null} */ (null));
	const titleKey = NAV_TITLES[stripBase(pathname)] ?? 'pageTitle.dashboard';

	const results = useMemo(() => {
		const s = q.trim().toLowerCase();
		if (!s) return [];
		const pages = NAV_ITEMS.filter((i) => t(i.label).toLowerCase().includes(s)).map((i) => ({ key: i.href, href: i.href, label: t(i.label), hint: t('search.page') }));
		const people = MEMBERS.filter((m) => m.name.toLowerCase().includes(s) || m.id.toLowerCase().includes(s))
			.slice(0, 4)
			.map((m) => ({ key: m.id, href: '/dashboard/anggota', label: m.name, hint: m.id }));
		return [...pages, ...people];
	}, [q]);

	useEffect(() => {
		const onDoc = (e) => {
			if (box.current && !box.current.contains(e.target)) setFocus(false);
		};
		document.addEventListener('pointerdown', onDoc);
		return () => document.removeEventListener('pointerdown', onDoc);
	}, []);
	useEffect(() => {
		setQ('');
		setMobileSearch(false);
	}, [pathname]);

	const searchBox = (
		<div ref={box} className="relative w-full">
			<Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
			<input
				type="search"
				value={q}
				onChange={(e) => setQ(e.target.value)}
				onFocus={() => setFocus(true)}
				onKeyDown={(e) => {
					if (e.key === 'Escape') {
						setFocus(false);
						setMobileSearch(false);
					}
				}}
				placeholder={t('search.placeholder')}
				aria-label={t('search.placeholder')}
				className="h-10 w-full rounded-[10px] border border-line bg-surface pr-3 pl-9 text-sm text-fg outline-none placeholder:text-muted/80 focus:border-primary focus:ring-4 focus:ring-primary/15"
			/>
			{focus && q.trim() && (
				<ul className="absolute top-12 right-0 left-0 z-40 max-h-72 overflow-auto rounded-[10px] border border-line bg-surface p-1 shadow-xl">
					{results.length === 0 && <li className="px-3 py-2 text-sm text-muted">{t('table.empty')}</li>}
					{results.map((r) => (
						<li key={r.key}>
							<AppLink href={link(r.href)} className="flex items-center justify-between gap-3 rounded-md px-3 py-2 text-sm hover:bg-surface-2" onClick={() => setFocus(false)}>
								<span className="min-w-0 truncate">{r.label}</span>
								<span className="shrink-0 text-xs text-muted tabular-nums">{r.hint}</span>
							</AppLink>
						</li>
					))}
				</ul>
			)}
		</div>
	);

	return (
		<header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b border-line bg-glass px-3 backdrop-blur-md sm:gap-3 sm:px-5 lg:px-6">
			<button
				type="button"
				data-testid="sidebar-toggle"
				className="grid size-10 shrink-0 place-items-center rounded-[10px] border border-line text-muted transition hover:bg-surface-2 hover:text-fg"
				aria-controls="app-sidebar"
				aria-expanded={desktop ? !collapsed : mobileOpen}
				aria-label={t('a11y.toggleSidebar')}
				onClick={() => ui.toggleSidebar()}
			>
				<Menu className="size-5 lg:hidden" aria-hidden="true" />
				<PanelLeftClose className="hidden size-5 lg:block lg:sidebar-collapsed:hidden" aria-hidden="true" />
				<PanelLeftOpen className="hidden size-5 lg:sidebar-collapsed:block" aria-hidden="true" />
			</button>

			{mobileSearch ? (
				<div className="flex min-w-0 flex-1 items-center gap-2">
					{searchBox}
					<button type="button" className="grid size-10 shrink-0 place-items-center rounded-[10px] text-muted hover:bg-surface-2" aria-label={t('action.close')} onClick={() => setMobileSearch(false)}>
						<X className="size-5" aria-hidden="true" />
					</button>
				</div>
			) : (
				<>
					<h1 className="min-w-0 flex-1 truncate font-display text-[1.65rem] leading-none font-semibold tracking-tight text-fg sm:text-3xl">{t(titleKey)}</h1>
					<div className="hidden w-72 shrink-0 md:block lg:w-80">{searchBox}</div>
					<button type="button" className="grid size-10 shrink-0 place-items-center rounded-[10px] text-muted hover:bg-surface-2 md:hidden" aria-label={t('search.open')} onClick={() => setMobileSearch(true)}>
						<Search className="size-5" aria-hidden="true" />
					</button>
					<div className="flex shrink-0 items-center rounded-[10px] border border-line">
						<LangToggle className="h-9 rounded-r-none px-2" />
						<span className="h-5 w-px bg-line" aria-hidden="true"></span>
						<ThemeToggle className="size-9 rounded-l-none" />
					</div>
				</>
			)}
		</header>
	);
}
