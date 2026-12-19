/** Auth "kartu di tengah": satu kartu di atas latar bermotif benda koperasi (koin, buku tabungan, atap lumbung). Tanpa panel samping. */
import { Suspense } from 'react';
import { Outlet } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { LogoMark } from '../../lib/layout/Logo.jsx';
import ThemeToggle from '../../lib/layout/ThemeToggle.jsx';
import LangToggle from '../../lib/layout/LangToggle.jsx';
import AppLink from '../../lib/components/AppLink.jsx';
import { t } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';

function Pattern() {
	return (
		<svg className="pointer-events-none absolute inset-0 size-full text-primary opacity-[0.22]" aria-hidden="true">
			<defs>
				<pattern id="koperasi-motif" width="150" height="150" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
					<g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
						<circle cx="26" cy="28" r="14" />
						<circle cx="26" cy="28" r="9" />
						<path d="M26 23v10M22 28h8" />
						<rect x="86" y="14" width="34" height="44" rx="4" />
						<path d="M86 24h34M96 14v44" />
						<path d="M18 112l22-18 22 18" />
						<path d="M23 108v24h34v-24" />
						<circle cx="40" cy="122" r="5" />
						<circle cx="108" cy="112" r="9" />
						<circle cx="108" cy="104" r="9" />
						<circle cx="108" cy="96" r="9" />
					</g>
				</pattern>
			</defs>
			<rect width="100%" height="100%" fill="url(#koperasi-motif)" />
		</svg>
	);
}

export default function AuthLayout() {
	return (
		<div className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-page">
			<Pattern />
			<div className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_40rem_at_50%_35%,var(--surface-2),transparent)]" aria-hidden="true"></div>
			<header className="relative z-10 flex items-center justify-between gap-3 px-4 py-4 sm:px-8">
				<AppLink href={link('/')} className="inline-flex min-h-10 items-center gap-2 rounded-[10px] px-2 text-sm font-medium text-muted hover:text-fg">
					<ArrowLeft className="size-4" aria-hidden="true" />
					{t('action.back')}
				</AppLink>
				<div className="flex items-center rounded-[10px] border border-line bg-glass backdrop-blur">
					<LangToggle className="h-9 rounded-r-none px-2" />
					<span className="h-5 w-px bg-line" aria-hidden="true"></span>
					<ThemeToggle className="size-9 rounded-l-none" />
				</div>
			</header>
			<main id="main" className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-6">
				<div className="mb-6 text-center">
					<LogoMark className="mx-auto size-14" />
					<p className="mt-3 font-display text-3xl font-semibold text-fg">{t('brand.full')}</p>
					<p className="mt-1 text-sm text-muted">{t('auth.greeting')}</p>
				</div>
				<div className="rounded-[10px] border border-primary/40 bg-glass p-6 shadow-[var(--shadow-card)] backdrop-blur-md sm:p-8">
					<Suspense fallback={null}>
						<Outlet />
					</Suspense>
				</div>
				<p className="mt-5 text-center text-xs text-muted">{t('auth.demoNote')}</p>
			</main>
		</div>
	);
}
