/** Beranda: agenda hari ini di kiri, tumpukan grafik di kanan. Tanpa paragraf penjelasan. */
import { TrendingUp, TrendingDown } from 'lucide-react';
import Card from '../../lib/components/Card.jsx';
import Badge from '../../lib/components/Badge.jsx';
import Sparkline from '../../lib/charts/Sparkline.jsx';
import Gauge from '../../lib/charts/Gauge.jsx';
import DiverBars from '../../lib/charts/DiverBars.jsx';
import DonutChart from '../../lib/charts/DonutChart.jsx';
import HBars from '../../lib/charts/HBars.jsx';
import Heatmap from '../../lib/charts/Heatmap.jsx';
import { MEMBERS, SPARKS, WEEK, HEAT, WILAYAH } from '../../lib/data/koperasi.js';
import { STATUS_TONE } from '../../lib/config/status.js';
import { formatPercent, formatRupiahShort } from '../../lib/utils/format.js';
import { i18n, t, tm } from '../../lib/i18n/index.js';

const DOT = { done: 'var(--ok)', now: 'var(--c1)', next: 'var(--line)', alert: 'var(--warn)' };

function Kpi({ label, value, delta, good, data }) {
	const up = delta >= 0;
	const Icon = up ? TrendingUp : TrendingDown;
	return (
		<div className="min-w-0 border-line p-3 sm:p-4 [&:nth-child(n+3)]:border-t [&:nth-child(even)]:border-l xl:border-t-0 xl:border-l xl:first:border-l-0">
			<p className="text-xs font-medium text-muted">{label}</p>
			<div className="mt-1 flex flex-col gap-2 xl:flex-row xl:items-end xl:justify-between xl:gap-3">
				<div className="min-w-0">
					<p className="truncate font-display text-2xl xl:text-[1.75rem] leading-none font-semibold text-fg tabular-nums">{value}</p>
					<p className={`mt-1.5 inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${good ? 'text-[var(--ok)]' : 'text-[var(--bad)]'}`}>
						<Icon className="size-3.5" aria-hidden="true" />
						{up ? '+' : ''}
						{formatPercent(delta, i18n.intl)} <span className="font-normal text-muted">{t('dash.vsPrev')}</span>
					</p>
				</div>
				<Sparkline data={data} color={good ? 'var(--c1)' : 'var(--c2)'} className="h-8 w-full shrink-0 xl:h-9 xl:w-24" ariaLabel={t('dash.kpi.spark', { label })} />
			</div>
		</div>
	);
}

export default function Dashboard() {
	const items = tm('dash.agenda.items');
	const jt = (v) => `${new Intl.NumberFormat(i18n.intl, { maximumFractionDigits: 1 }).format(v)} ${t('unit.jt')}`;
	const days = ['mon', 'tue', 'wed', 'thu', 'fri'].map((d) => t(`days.${d}`));
	const hours = ['08', '09', '10', '11', '12', '13', '14', '15'];
	const region = WILAYAH.map((w) => ({ label: w, value: MEMBERS.filter((m) => m.wilayah === w).length })).sort((a, b) => b.value - a.value);
	const mix = [
		{ label: t('jenis.pokok'), value: 468000000 },
		{ label: t('jenis.wajib'), value: 1599000000 },
		{ label: t('jenis.sukarela'), value: 1833000000 }
	];
	const total = mix.reduce((s, m) => s + m.value, 0);

	return (
		<>
			<title>{`${t('nav.dashboard')} · ${t('brand.name')}`}</title>
			<div className="mb-5 grid grid-cols-2 overflow-hidden rounded-[10px] border border-line bg-glass backdrop-blur-md xl:grid-cols-4">
				<Kpi label={t('dash.kpi.cash')} value={formatRupiahShort(214500000, i18n.intl)} delta={0.031} good data={SPARKS.saldoKas} />
				<Kpi label={t('dash.kpi.savings')} value={formatRupiahShort(3900000000, i18n.intl)} delta={0.024} good data={SPARKS.simpanan} />
				<Kpi label={t('dash.kpi.loans')} value={formatRupiahShort(2610000000, i18n.intl)} delta={0.042} good data={SPARKS.pinjaman} />
				<Kpi label={t('dash.kpi.arrears')} value="3,6%" delta={-0.086} good data={SPARKS.tunggakan} />
			</div>

			<div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
				<Card title={t('dash.agenda.title')} className="self-start">
					<ol className="relative">
						<span className="absolute top-2 bottom-2 left-[3.65rem] w-px bg-line" aria-hidden="true"></span>
						{items.map((it) => (
							<li key={it.time + it.title} className="relative grid grid-cols-[3rem_1.5rem_minmax(0,1fr)] items-start gap-x-2 py-2.5">
								<span className="pt-0.5 text-right text-sm font-semibold text-fg tabular-nums">{it.time}</span>
								<span className="relative mt-1.5 grid place-items-center">
									<span className="size-3 rounded-full border-2 border-surface" style={{ background: DOT[it.state] }} aria-hidden="true"></span>
								</span>
								<div className="min-w-0">
									<p className={`text-sm leading-snug ${it.state === 'now' ? 'font-semibold text-fg' : 'text-fg'}`}>{it.title}</p>
									<p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
										<Badge tone={STATUS_TONE[it.state]} dot>
											{t(`status.${it.state}`)}
										</Badge>
										<span className="tabular-nums">{it.who}</span>
									</p>
								</div>
							</li>
						))}
					</ol>
				</Card>

				<div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2">
					<Card title={t('dash.gauge.title')}>
						<div className="grid h-full place-items-center">
						<Gauge value={318} max={400} centerValue="79%" centerLabel={`Rp 318 ${t('unit.jt')} ${t('dash.gauge.of')}`} ariaLabel={t('dash.gauge.aria')} />
						</div>
					</Card>
					<Card title={t('dash.mix.title')}>
						<div className="grid h-full place-items-center">
						<DonutChart data={mix} centerValue={formatRupiahShort(total, i18n.intl)} centerLabel={t('dash.mix.center')} format={(v) => formatRupiahShort(v, i18n.intl)} ariaLabel={t('dash.mix.aria')} />
						</div>
					</Card>
					<Card title={t('dash.week.title')} actions={<span className="text-xs text-muted">{t('dash.week.unit')}</span>} className="md:col-span-2">
						<DiverBars
							data={WEEK.map((w) => ({ label: `${t(`days.${w.day}`)} ${w.date}`, full: `${t(`days.${w.day}`)}, ${w.date} ${t(w.date > 15 ? 'dash.week.nov' : 'dash.week.dec')}`, up: w.setor, down: w.tarik }))}
							closedLabel={t('dash.week.closed')}
							upLabel={t('dash.week.in')}
							downLabel={t('dash.week.out')}
							format={jt}
							ariaLabel={t('dash.week.aria')}
						/>
					</Card>
					<Card title={t('dash.region.title')}>
						<HBars data={region} format={(v) => `${v}`} />
					</Card>
					<Card title={t('dash.heat.title')}>
						<Heatmap rows={days} cols={hours} data={HEAT} valueLabel={t('dash.heat.unit')} ariaLabel={t('dash.heat.aria')} />
					</Card>
				</div>
			</div>
		</>
	);
}
