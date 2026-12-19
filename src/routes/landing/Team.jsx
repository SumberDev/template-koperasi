/** Papan piket pengurus dengan sketsa wajah SVG. */
import { t, tm } from '../../lib/i18n/index.js';

const LOOKS = [
	{ skin: '#c98f66', hair: '#20150e', shirt: '#6c2a2a', long: true },
	{ skin: '#a9704a', hair: '#2a2118', shirt: '#5d7a4b', long: false },
	{ skin: '#c98f66', hair: '#20150e', shirt: '#c2623a', long: true },
	{ skin: '#e0b08a', hair: '#2a2118', shirt: '#d49b2a', long: false },
	{ skin: '#a9704a', hair: '#3a2a1a', shirt: '#9aa98a', long: true }
];

function Bust({ look }) {
	return (
		<svg viewBox="0 0 64 64" className="size-16 shrink-0 rounded-[10px] border border-primary/40 bg-surface-2" aria-hidden="true">
			{look.long && <rect x="19" y="18" width="26" height="30" rx="12" fill={look.hair} />}
			<path d="M8 64c0-13 10-20 24-20s24 7 24 20z" fill={look.shirt} />
			<rect x="28" y="36" width="8" height="10" rx="3" fill={look.skin} />
			<ellipse cx="32" cy="27" rx="10" ry="11.5" fill={look.skin} />
			<path d="M21.5 25c0-9 5-13 11-13s10.5 4 10.5 12c-3-4-7-5-11-5s-7 1-10.5 6z" fill={look.hair} />
		</svg>
	);
}

export default function Team() {
	const people = tm('landing.team.items');
	return (
		<section id="pengurus" className="mx-auto max-w-[80rem] scroll-mt-16 px-4 py-16 sm:px-6 sm:py-24">
			<div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
				<div className="lg:sticky lg:top-24 lg:self-start">
					<h2 className="font-display text-4xl leading-[1.05] font-semibold text-fg sm:text-5xl">{t('landing.team.title')}</h2>
					<p className="mt-4 max-w-sm text-lg text-muted">{t('landing.team.lead')}</p>
				</div>
				<ul className="border-t border-gold/70">
					{people.map((p, i) => (
						<li key={p.name} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-1 border-b border-line py-4 sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,17rem)]">
							<Bust look={LOOKS[i % LOOKS.length]} />
							<div className="min-w-0">
								<p className="font-display text-2xl leading-tight font-semibold text-fg">{p.name}</p>
								<p className="text-sm text-muted">{p.role}</p>
							</div>
							<p className="col-span-2 border-t border-dotted border-line pt-2 text-sm text-fg tabular-nums sm:col-span-1 sm:border-t-0 sm:pt-0 sm:text-right">{p.hours}</p>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}
