import Logo from '../../lib/layout/Logo.jsx';
import AppLink from '../../lib/components/AppLink.jsx';
import { t, tm } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';

export default function SiteFooter() {
	const hours = tm('landing.visit.hours');
	return (
		<footer className="border-t border-primary/40 bg-rail text-rail-fg">
			<div className="mx-auto grid max-w-[80rem] grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
				<div>
					<Logo light />
					<p className="mt-4 max-w-xs text-sm text-rail-fg/80">{t('landing.footer.about')}</p>
				</div>
				<div>
					<h2 className="font-display text-xl font-semibold">{t('landing.footer.contact')}</h2>
					<p className="mt-3 text-sm text-rail-fg/85">{t('landing.visit.address')}</p>
					<p className="mt-1 text-sm text-rail-fg/85 tabular-nums">{t('landing.visit.phone')}</p>
				</div>
				<div>
					<h2 className="font-display text-xl font-semibold">{t('landing.footer.hours')}</h2>
					<ul className="mt-3 grid grid-cols-1 gap-1 text-sm text-rail-fg/85">
						{hours.map((h) => (
							<li key={h.d} className="tabular-nums">
								{h.d}: {h.h}
							</li>
						))}
					</ul>
				</div>
				<div>
					<h2 className="font-display text-xl font-semibold">{t('landing.footer.social')}</h2>
					<ul className="mt-3 grid grid-cols-1 gap-1 text-sm text-rail-fg/85">
						<li>{t('landing.footer.social1')}</li>
						<li>{t('landing.footer.social2')}</li>
					</ul>
				</div>
			</div>
			<div className="border-t border-white/10">
				<div className="mx-auto flex max-w-[80rem] flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-rail-fg/75 sm:px-6">
					<p>{t('landing.footer.rights')}</p>
					<div className="flex items-center gap-4">
						<AppLink href={link('/login')} className="underline underline-offset-4 hover:text-rail-fg">
							{t('landing.footer.staff')}
						</AppLink>
						<a href="https://sumberdev.com" className="underline underline-offset-4 hover:text-rail-fg">
							{t('landing.footer.credit')}
						</a>
					</div>
				</div>
			</div>
		</footer>
	);
}
