/** Hero "Tur Tempat": diorama isometrik 3D dengan penanda A-E, panel judul solid, dan kartu foto area. */
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CalendarCheck, ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import ThreeCanvas from '../../lib/three/ThreeCanvas.jsx';
import DioramaFallback from './DioramaFallback.jsx';
import Photo from './Photo.jsx';
import Button from '../../lib/components/Button.jsx';
import { ZONES, project } from '../../lib/three/dioramaLayout.js';
import { useMedia } from '../../lib/utils/useMedia.js';
import { t, tm } from '../../lib/i18n/index.js';

const loadScene = () => import('../../lib/three/scenes/diorama.js');

function setFocus(i) {
	window.dioramaFocus = i;
	window.dispatchEvent(new CustomEvent('diorama:focus', { detail: i }));
}

/** @param {{ area: any, index: number, onPrev: () => void, onNext: () => void }} props */
function AreaCard({ area, index, onPrev, onNext }) {
	return (
		<div className="overflow-hidden rounded-[10px] border border-primary/30 bg-surface shadow-[var(--shadow-card)]">
			<div className="relative aspect-[16/8] overflow-hidden bg-surface-2">
				<Photo index={index} alt={area.alt} sizes="(min-width:1024px) 560px, 90vw" pos={index === 0 ? '50% 68%' : undefined} />
			</div>
			<div className="p-4">
				<div className="flex items-center gap-3">
					<span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-gold font-display text-lg font-semibold text-gold-fg">{ZONES[index].id}</span>
					<h2 className="min-w-0 flex-1 truncate font-display text-xl font-semibold text-fg">{area.name}</h2>
					<div className="flex shrink-0 gap-1">
						<button type="button" className="grid size-9 place-items-center rounded-[10px] border border-line text-fg hover:bg-surface-2" aria-label={t('action.prev')} onClick={onPrev}>
							<ChevronLeft className="size-4" aria-hidden="true" />
						</button>
						<button type="button" className="grid size-9 place-items-center rounded-[10px] border border-line text-fg hover:bg-surface-2" aria-label={t('action.next')} onClick={onNext}>
							<ChevronRight className="size-4" aria-hidden="true" />
						</button>
					</div>
				</div>
				<p className="mt-2 text-sm text-muted">{area.caption}</p>
			</div>
		</div>
	);
}

/** @param {{ areas: any[], active: number, setActive: (i: number) => void }} props */
function Stage({ areas, active, setActive }) {
	const ref = useRef(/** @type {HTMLDivElement | null} */ (null));
	const [size, setSize] = useState({ w: 0, h: 0 });
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
		ro.observe(el);
		setSize({ w: el.clientWidth, h: el.clientHeight });
		return () => ro.disconnect();
	}, []);
	return (
		<div ref={ref} className="absolute inset-0">
			<div className="absolute inset-0">
				<ThreeCanvas load={loadScene} label={t('landing.hero.stage')} className="size-full" fallback={<DioramaFallback w={size.w} h={size.h} />} />
			</div>
			{size.w > 0 &&
				ZONES.map((z, i) => {
					const [x, y] = project(z.mark, size.w, size.h);
					const on = i === active;
					return (
						<button
							key={z.id}
							type="button"
							aria-label={t('landing.hero.open', { name: areas[i].name })}
							aria-pressed={on}
							onMouseEnter={() => setActive(i)}
							onFocus={() => setActive(i)}
							onClick={() => setActive(i)}
							className={`group absolute z-10 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 font-display text-lg font-semibold transition-transform hover:scale-110 ${
								on ? 'border-gold bg-gold text-gold-fg shadow-[0_0_0_6px_color-mix(in_oklab,var(--gold)_30%,transparent)]' : 'border-gold bg-surface text-fg'
							}`}
							style={{ left: x, top: y }}
						>
							{z.id}
							<span
								className={`pointer-events-none absolute top-1/2 left-full ml-2 -translate-y-1/2 rounded-md bg-rail px-2 py-1 font-sans text-xs font-medium whitespace-nowrap text-rail-fg shadow-md transition-opacity ${
									on ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
								}`}
								aria-hidden="true"
							>
								{areas[i].name}
							</span>
						</button>
					);
				})}
		</div>
	);
}

/** Versi HP: daftar area yang bisa dibuka-tutup. */
function MobileAreas({ areas }) {
	const [open, setOpen] = useState(0);
	return (
		<ul className="grid grid-cols-1 gap-2" aria-label={t('landing.hero.areaList')}>
			{areas.map((a, i) => {
				const on = open === i;
				return (
					<li key={ZONES[i].id} className="overflow-hidden rounded-[10px] border border-line bg-surface">
						<button type="button" className="flex min-h-14 w-full items-center gap-3 px-3 py-2 text-left" aria-expanded={on} onClick={() => setOpen(on ? -1 : i)}>
							<span className={`grid size-9 shrink-0 place-items-center rounded-[8px] font-display text-lg font-semibold ${on ? 'bg-gold text-gold-fg' : 'border border-gold text-fg'}`}>{ZONES[i].id}</span>
							<span className="min-w-0 flex-1">
								<span className="block truncate font-display text-lg leading-tight font-semibold text-fg">{a.name}</span>
								<span className="block truncate text-xs text-muted">{a.short}</span>
							</span>
							<ChevronDown className={`size-5 shrink-0 text-muted transition-transform ${on ? 'rotate-180' : ''}`} aria-hidden="true" />
						</button>
						{on && (
							<div className="border-t border-line">
								<div className="aspect-[16/10] bg-surface-2">
									<Photo index={i} alt={a.alt} sizes="90vw" pos={i === 0 ? '50% 68%' : undefined} />
								</div>
								<p className="p-3 text-sm text-muted">{a.caption}</p>
							</div>
						)}
					</li>
				);
			})}
		</ul>
	);
}

export default function Hero() {
	const areas = tm('landing.areas.items');
	const wide = useMedia('(min-width: 768px)');
	const [active, setActive] = useState(0);
	useEffect(() => {
		if (wide) setFocus(active);
	}, [active, wide]);
	const go = (d) => setActive((i) => (i + d + areas.length) % areas.length);

	return (
		<section id="atas" className="relative border-b border-line">
			<div className="mx-auto max-w-[96rem] px-3 py-4 sm:px-6 lg:px-0 lg:py-0">
				<div className="relative lg:min-h-[47rem]">
					<div className="relative z-10 flex flex-col gap-4 lg:w-[39%] lg:p-8">
						<div className="rounded-[10px] border border-primary/40 bg-surface p-5 shadow-[var(--shadow-card)] sm:p-7">
							<h1 className="font-display text-[2.15rem] leading-[1.02] font-semibold tracking-tight text-fg sm:text-5xl lg:text-[2.4rem] xl:text-[2.85rem]">{t('landing.hero.title')}</h1>
							<p className="mt-3 text-base leading-relaxed text-muted">{t('landing.hero.lead')}</p>
							<div className="mt-5 flex flex-wrap gap-3">
								<Button href="#lokasi" size="lg">
									<CalendarCheck className="size-5" aria-hidden="true" />
									{t('landing.hero.cta1')}
								</Button>
								<Button href="#tarif" size="lg" variant="outline">
									{t('landing.hero.cta2')}
									<ArrowRight className="size-5" aria-hidden="true" />
								</Button>
							</div>
						</div>
						{wide ? <AreaCard area={areas[active]} index={active} onPrev={() => go(-1)} onNext={() => go(1)} /> : <MobileAreas areas={areas} />}
					</div>
					{wide && (
						<div className="relative mt-4 aspect-[16/11] lg:absolute lg:inset-0 lg:mt-0 lg:aspect-auto">
							<Stage areas={areas} active={active} setActive={setActive} />
							<p className="absolute bottom-3 left-1/2 hidden -translate-x-1/2 rounded-full border border-line bg-glass px-3 py-1 text-xs text-muted backdrop-blur lg:block">{t('landing.hero.pick')}</p>
						</div>
					)}
				</div>
			</div>
		</section>
	);
}
