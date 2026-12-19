/**
 * Menu rail dashboard. `label` = KUNCI i18n. `href` tanpa base path.
 */
import { LayoutDashboard, Users, PiggyBank, HandCoins, ChartPie, BookOpenText } from 'lucide-react';

/** @typedef {{ href: string, label: string, title: string, icon: any }} NavItem */

/** @type {NavItem[]} */
export const NAV_ITEMS = [
	{ href: '/dashboard', label: 'nav.dashboard', title: 'pageTitle.dashboard', icon: LayoutDashboard },
	{ href: '/dashboard/anggota', label: 'nav.anggota', title: 'pageTitle.anggota', icon: Users },
	{ href: '/dashboard/simpanan', label: 'nav.simpanan', title: 'pageTitle.simpanan', icon: PiggyBank },
	{ href: '/dashboard/pinjaman', label: 'nav.pinjaman', title: 'pageTitle.pinjaman', icon: HandCoins },
	{ href: '/dashboard/shu', label: 'nav.shu', title: 'pageTitle.shu', icon: ChartPie },
	{ href: '/dashboard/kas', label: 'nav.kas', title: 'pageTitle.kas', icon: BookOpenText }
];

/** Peta href -> kunci label, dipakai breadcrumb dan judul topbar. */
export const NAV_LABELS = Object.fromEntries(NAV_ITEMS.map((i) => [i.href, i.label]));

/** Peta href -> kunci judul pendek untuk topbar. */
export const NAV_TITLES = Object.fromEntries(NAV_ITEMS.map((i) => [i.href, i.title]));
