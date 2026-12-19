/**
 * Rail ikon. Desktop: rail sempit (4.5rem) atau melebar (15rem) dengan label. Mobile/tablet: laci.
 * data-testid="sidebar" + data-state WAJIB dipertahankan (dipakai QA).
 */
import { useLocation } from 'react-router';
import { X, Globe, LogOut } from 'lucide-react';
import { LogoMark } from './Logo.jsx';
import AppLink from '../components/AppLink.jsx';
import { NAV_ITEMS } from '../config/nav.js';
import { ui, useUi } from '../stores/ui.js';
import { t } from '../i18n/index.js';
import { link, stripBase } from '../utils/paths.js';

const tip =
	'pointer-events-none absolute top-1/2 left-full z-50 ml-3 hidden -translate-y-1/2 rounded-md border border-primary/40 bg-rail px-2.5 py-1 text-xs font-medium whitespace-nowrap text-rail-fg shadow-lg';

export default function Sidebar() {
	const { pathname } = useLocation();
	const { desktop, mobileOpen, sidebarState } = useUi();
	const current = stripBase(pathname);
	const isActive = (href) => (href === '/dashboard' ? current === href : current === href || current.startsWith(`${href}/`));

	return (
		<>
			{mobileOpen && !desktop && (
				<button type="button" className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] lg:hidden" aria-label={t('a11y.closeMenu')} onClick={() => ui.closeMobile()}></button>
			)}

			<aside
				id="app-sidebar"
				data-testid="sidebar"
				data-state={sidebarState}
				inert={!desktop && !mobileOpen}
				aria-label={t('a11y.sidebar')}
				className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-primary/25 bg-rail text-rail-fg transition-[translate,width] duration-200 ease-out ${
					mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
				} lg:sticky lg:top-0 lg:z-30 lg:h-dvh lg:w-60 lg:translate-x-0 lg:shadow-none lg:sidebar-collapsed:w-16`}
			>
				<div className="flex h-16 shrink-0 items-center justify-between gap-2 px-4 lg:sidebar-collapsed:justify-center lg:sidebar-collapsed:px-0">
					<AppLink href={link('/dashboard')} className="flex min-w-0 items-center gap-3" aria-label={t('brand.name')}>
						<LogoMark className="size-10 shrink-0" />
						<span className="min-w-0 font-display text-xl leading-[1.05] font-semibold lg:sidebar-collapsed:hidden">{t('brand.name')}</span>
					</AppLink>
					<button
						type="button"
						className="grid size-10 place-items-center rounded-[10px] text-rail-fg/80 hover:bg-white/10 lg:hidden"
						aria-label={t('a11y.closeMenu')}
						onClick={() => ui.closeMobile()}
					>
						<X className="size-5" aria-hidden="true" />
					</button>
				</div>
				<div className="gold-rule mx-4 lg:sidebar-collapsed:mx-3"></div>

				<nav className="flex-1 px-3 py-4 lg:sidebar-collapsed:px-2.5" aria-label={t('a11y.mainNav')}>
					<ul className="grid grid-cols-1 gap-1.5">
						{NAV_ITEMS.map((item) => {
							const active = isActive(item.href);
							const Icon = item.icon;
							return (
								<li key={item.href} className="relative">
									<AppLink
										href={link(item.href)}
										aria-current={active ? 'page' : undefined}
										aria-label={t(item.label)}
										className={`group relative flex h-11 items-center gap-3 rounded-[10px] px-3 text-sm font-medium transition lg:sidebar-collapsed:justify-center lg:sidebar-collapsed:px-0 ${
											active ? 'bg-white/10 text-primary-300' : 'text-rail-fg/75 hover:bg-white/5 hover:text-rail-fg'
										}`}
									>
										{active && <span className="absolute top-2 bottom-2 -left-3 w-[3px] rounded-r bg-gold lg:sidebar-collapsed:-left-2.5" aria-hidden="true"></span>}
										<Icon className="size-5 shrink-0" aria-hidden="true" />
										<span className="min-w-0 flex-1 truncate lg:sidebar-collapsed:hidden">{t(item.label)}</span>
										<span className={`${tip} lg:sidebar-collapsed:group-hover:block lg:sidebar-collapsed:group-focus-visible:block`} aria-hidden="true">
											{t(item.label)}
										</span>
									</AppLink>
								</li>
							);
						})}
					</ul>
				</nav>

				<div className="grid grid-cols-1 gap-1 px-3 pb-4 lg:sidebar-collapsed:px-2.5">
					<AppLink
						href={link('/')}
						aria-label={t('sidebar.website')}
						className="group relative flex h-11 items-center gap-3 rounded-[10px] px-3 text-sm text-rail-fg/75 transition hover:bg-white/5 hover:text-rail-fg lg:sidebar-collapsed:justify-center lg:sidebar-collapsed:px-0"
					>
						<Globe className="size-5 shrink-0" aria-hidden="true" />
						<span className="truncate lg:sidebar-collapsed:hidden">{t('sidebar.website')}</span>
						<span className={`${tip} lg:sidebar-collapsed:group-hover:block`} aria-hidden="true">
							{t('sidebar.website')}
						</span>
					</AppLink>
					<AppLink
						href={link('/login')}
						aria-label={t('navbar.logout')}
						className="group relative flex h-11 items-center gap-3 rounded-[10px] px-3 text-sm text-rail-fg/75 transition hover:bg-white/5 hover:text-rail-fg lg:sidebar-collapsed:justify-center lg:sidebar-collapsed:px-0"
					>
						<LogOut className="size-5 shrink-0" aria-hidden="true" />
						<span className="truncate lg:sidebar-collapsed:hidden">{t('navbar.logout')}</span>
						<span className={`${tip} lg:sidebar-collapsed:group-hover:block`} aria-hidden="true">
							{t('navbar.logout')}
						</span>
					</AppLink>
				</div>
			</aside>
		</>
	);
}
