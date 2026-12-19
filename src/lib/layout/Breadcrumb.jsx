/** Breadcrumb otomatis dari URL + NAV_LABELS. Bisa juga diisi manual lewat prop `items`. */
import { useLocation } from 'react-router';
import { ChevronRight } from 'lucide-react';
import AppLink from '../components/AppLink.jsx';
import { t } from '../i18n/index.js';
import { link, stripBase } from '../utils/paths.js';
import { NAV_LABELS } from '../config/nav.js';

/** @param {{ items?: { href?: string, label: string }[], className?: string }} props */
export default function Breadcrumb({ items, className = '' }) {
	const { pathname } = useLocation();
	let crumbs = items;
	if (!crumbs) {
		const parts = stripBase(pathname).split('/').filter(Boolean);
		crumbs = [];
		let acc = '';
		for (const part of parts) {
			acc += `/${part}`;
			const key = NAV_LABELS[acc];
			crumbs.push({ href: link(acc), label: key ? t(key) : part });
		}
	}
	return (
		<nav aria-label={t('a11y.breadcrumb')} className={`min-w-0 ${className}`}>
			<ol className="flex min-w-0 items-center gap-1 text-sm">
				{crumbs.map((c, i) => (
					<li key={c.href ?? i} className={`flex min-w-0 items-center gap-1 ${i < crumbs.length - 1 ? 'hidden sm:flex' : ''}`}>
						{i > 0 && <ChevronRight className="hidden size-3.5 shrink-0 text-muted sm:block" aria-hidden="true" />}
						{i === crumbs.length - 1 ? (
							<span className="truncate font-semibold text-fg" aria-current="page">
								{c.label}
							</span>
						) : (
							<AppLink href={c.href} className="truncate text-muted hover:text-fg">
								{c.label}
							</AppLink>
						)}
					</li>
				))}
			</ol>
		</nav>
	);
}
