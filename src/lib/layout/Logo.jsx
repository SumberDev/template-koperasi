/** Logo + nama usaha (teks dari i18n `brand.name`). Tanda: atap lumbung + koin. */
import AppLink from '../components/AppLink.jsx';
import { t } from '../i18n/index.js';
import { link } from '../utils/paths.js';

/** @param {{ className?: string }} props */
export function LogoMark({ className = 'size-9' }) {
	return (
		<svg viewBox="0 0 40 40" className={className} aria-hidden="true">
			<rect x="1.5" y="1.5" width="37" height="37" rx="10" fill="var(--rail)" stroke="var(--gold)" strokeWidth="1.5" />
			<path d="M7 18.5 20 8l13 10.5" fill="none" stroke="var(--gold)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
			<path d="M11 19.5V31h18V19.5" fill="none" stroke="var(--gold)" strokeWidth="2" strokeLinejoin="round" opacity="0.8" />
			<circle cx="20" cy="24" r="4.2" fill="var(--gold)" />
			<path d="M20 21.8v4.4M18.4 24h3.2" stroke="var(--rail)" strokeWidth="1.2" strokeLinecap="round" />
		</svg>
	);
}

/** @param {{ href?: string, compact?: boolean, className?: string, light?: boolean }} props */
export default function Logo({ href = link('/'), compact = false, className = '', light = false }) {
	return (
		<AppLink href={href} className={`flex min-w-0 items-center gap-2.5 ${light ? 'text-rail-fg' : 'text-fg'} ${className}`}>
			<LogoMark />
			<span className={`min-w-0 truncate font-display text-[1.35rem] leading-none font-semibold tracking-tight ${compact ? 'sr-only' : ''}`}>{t('brand.name')}</span>
		</AppLink>
	);
}
