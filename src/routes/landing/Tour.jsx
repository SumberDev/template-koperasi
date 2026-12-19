/** Tur area A-E: foto besar + penanda yang sama dengan denah di hero. Tata letak berganti tiap area. */
import { ArrowUp } from 'lucide-react';
import Photo from './Photo.jsx';
import MiniPlan from './MiniPlan.jsx';
import { ZONES } from '../../lib/three/dioramaLayout.js';
import { t, tm } from '../../lib/i18n/index.js';

function Mark({ i }) {
	return (
		<span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
			<span className="grid size-9 place-items-center rounded-[8px] bg-gold font-display text-xl text-gold-fg">{ZONES[i].id}</span>
			{t('landing.tour.area')} {ZONES[i].id}
		</span>
	);
}

function Facts({ facts, cols = false }) {
	return (
		<ul className={cols ? 'grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-3' : 'grid grid-cols-1 gap-2'}>
			{facts.map((f) => (
				<li key={f} className="flex items-baseline gap-2 border-b border-dotted border-line pb-2 text-sm text-fg">
					<span className="mt-1.5 size-1.5 shrink-0 rotate-45 bg-gold" aria-hidden="true"></span>
					<span>{f}</span>
				</li>
			))}
		</ul>
	);
}

export default function Tour() {
	const areas = tm('landing.areas.items');
	return (
		<section id="tur" className="scroll-mt-16 pt-16 pb-10 sm:pt-24 sm:pb-14">
			<div className="mx-auto max-w-[80rem] px-4 sm:px-6">
				<div className="flex flex-wrap items-end justify-between gap-4">
					<h2 className="max-w-2xl font-display text-4xl leading-[1.05] font-semibold text-fg sm:text-5xl">{t('landing.tour.title')}</h2>
					<a href="#atas" className="inline-flex items-center gap-2 rounded-[10px] border border-line px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-fg">
						<ArrowUp className="size-4" aria-hidden="true" />
						{t('landing.tour.seeMap')}
					</a>
				</div>
			</div>

			{/* A: foto potret kiri, teks kanan */}
			<article id="area-a" className="mx-auto mt-12 grid max-w-[80rem] scroll-mt-20 grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
				<div className="mx-auto w-full max-w-md overflow-hidden rounded-[10px] border border-primary/30 lg:max-w-none">
					<div className="aspect-[4/5] lg:aspect-[5/6]">
						<Photo index={0} alt={areas[0].alt} sizes="(min-width:1024px) 40vw, 90vw" />
					</div>
				</div>
				<div>
					<div className="flex items-center justify-between gap-4">
						<Mark i={0} />
						<MiniPlan active={0} label={t('landing.tour.map')} className="w-36" />
					</div>
					<h3 className="mt-3 font-display text-4xl font-semibold text-fg sm:text-5xl">{areas[0].name}</h3>
					<p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">{areas[0].text}</p>
					<div className="mt-6 max-w-xl">
						<Facts facts={areas[0].facts} />
					</div>
					<p className="mt-4 text-sm text-muted">{areas[0].caption}</p>
				</div>
			</article>

			{/* B: foto kanan dengan bingkai bergeser, teks kiri */}
			<article id="area-b" className="mx-auto mt-20 grid max-w-[80rem] scroll-mt-20 grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:gap-14">
				<div className="order-2 lg:order-1">
					<div className="flex items-center justify-between gap-4">
						<Mark i={1} />
						<MiniPlan active={1} label={t('landing.tour.map')} className="w-32" />
					</div>
					<h3 className="mt-3 font-display text-4xl font-semibold text-fg sm:text-5xl">{areas[1].name}</h3>
					<p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">{areas[1].text}</p>
					<div className="mt-6 max-w-xl">
						<Facts facts={areas[1].facts} />
					</div>
				</div>
				<figure className="order-1 lg:order-2">
					<div className="relative sm:mr-3 sm:mb-3">
						<span className="absolute -right-3 -bottom-3 hidden size-full rounded-[10px] border border-gold sm:block" aria-hidden="true"></span>
						<div className="relative aspect-[4/3] overflow-hidden rounded-[10px] border border-primary/30">
							<Photo index={1} alt={areas[1].alt} sizes="(min-width:1024px) 45vw, 92vw" />
						</div>
					</div>
					<figcaption className="mt-5 text-sm text-muted">{areas[1].caption}</figcaption>
				</figure>
			</article>

			{/* C: pita lebar dengan panel solid */}
			<article id="area-c" className="mx-auto mt-20 max-w-[96rem] scroll-mt-20 sm:px-6">
				<div className="relative">
					<div className="aspect-[4/3] overflow-hidden sm:aspect-[5/2] sm:rounded-[10px]">
						<Photo index={2} alt={areas[2].alt} sizes="100vw" />
					</div>
					<div className="relative z-10 mx-4 -mt-10 rounded-[10px] border border-primary/40 bg-surface p-5 shadow-[var(--shadow-card)] sm:absolute sm:right-6 sm:bottom-6 sm:mx-0 sm:mt-0 sm:max-w-sm sm:p-5">
						<div className="flex items-center justify-between gap-4">
							<Mark i={2} />
							<MiniPlan active={2} label={t('landing.tour.map')} className="w-24" />
						</div>
						<h3 className="mt-2 font-display text-3xl font-semibold text-fg">{areas[2].name}</h3>
						<p className="mt-2 text-sm leading-relaxed text-muted">{areas[2].text}</p>
					</div>
				</div>
				<div className="mx-auto mt-6 max-w-[80rem] px-4 sm:px-0">
					<Facts facts={areas[2].facts} cols />
				</div>
			</article>

			{/* D: foto potret sempit di kanan, daftar di kiri */}
			<article id="area-d" className="mx-auto mt-20 grid max-w-[80rem] scroll-mt-20 grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
				<div>
					<div className="flex items-center gap-4">
						<Mark i={3} />
						<MiniPlan active={3} label={t('landing.tour.map')} className="w-28" />
					</div>
					<h3 className="mt-3 font-display text-4xl font-semibold text-fg sm:text-5xl">{areas[3].name}</h3>
					<p className="mt-4 text-base leading-relaxed text-muted">{areas[3].text}</p>
					<div className="mt-5">
						<Facts facts={areas[3].facts} />
					</div>
				</div>
				<figure>
					<div className="mx-auto aspect-[4/5] max-w-md overflow-hidden rounded-[10px] border border-primary/30 lg:max-w-none">
						<Photo index={3} alt={areas[3].alt} sizes="(min-width:1024px) 40vw, 90vw" />
					</div>
					<figcaption className="mt-2 text-sm text-muted">{areas[3].caption}</figcaption>
				</figure>
			</article>

			{/* E: foto lebar, panel solid di kanan atas */}
			<article id="area-e" className="mx-auto mt-20 max-w-[80rem] scroll-mt-20 px-4 sm:px-6">
				<div className="relative">
					<div className="aspect-[16/9] overflow-hidden rounded-[10px] border border-primary/30 sm:aspect-[2/1]">
						<Photo index={4} alt={areas[4].alt} sizes="(min-width:1280px) 1200px, 94vw" />
					</div>
					<div className="relative z-10 mx-3 -mt-8 rounded-[10px] border border-primary/40 bg-surface p-5 shadow-[var(--shadow-card)] sm:absolute sm:top-5 sm:right-5 sm:mx-0 sm:mt-0 sm:w-[22rem]">
						<Mark i={4} />
						<h3 className="mt-2 font-display text-3xl font-semibold text-fg">{areas[4].name}</h3>
						<p className="mt-2 text-sm leading-relaxed text-muted">{areas[4].text}</p>
					</div>
				</div>
				<div className="mt-6 flex flex-wrap items-center justify-between gap-6">
					<div className="min-w-0 flex-1">
						<Facts facts={areas[4].facts} cols />
					</div>
					<MiniPlan active={4} label={t('landing.tour.map')} className="w-32" />
				</div>
			</article>
		</section>
	);
}
