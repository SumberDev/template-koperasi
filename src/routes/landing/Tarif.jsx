/** Papan tarif: tab kategori, daftar bertitik-titik ala buku kas, dan penghitung angsuran. */
import { useState } from 'react';
import { t, tm } from '../../lib/i18n/index.js';
import { formatRupiah } from '../../lib/utils/format.js';

const TABS = ['simpanan', 'pinjaman', 'layanan'];
const TERMS = [6, 12, 18, 24, 36];
const RATE = 1.2;

function Calc() {
	const [amount, setAmount] = useState(10000000);
	const [term, setTerm] = useState(12);
	const fee = (amount * RATE) / 100;
	const perMonth = Math.round((amount / term + fee) / 500) * 500;
	const totalFee = Math.round(fee * term);
	return (
		<div className="rounded-[10px] border border-primary/30 bg-surface p-5 shadow-[var(--shadow-card)]">
			<h3 className="font-display text-2xl font-semibold text-fg">{t('landing.tarif.calc.title')}</h3>
			<div className="mt-4">
				<div className="flex items-baseline justify-between gap-3">
					<label htmlFor="calc-amount" className="text-sm font-medium text-fg">
						{t('landing.tarif.calc.amount')}
					</label>
					<output className="font-display text-2xl font-semibold text-fg tabular-nums">{formatRupiah(amount)}</output>
				</div>
				<input id="calc-amount" type="range" min={2000000} max={50000000} step={500000} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="mt-2 h-8 w-full cursor-pointer accent-[var(--primary)]" />
			</div>
			<div className="mt-3">
				<p className="text-sm font-medium text-fg" id="calc-term-label">
					{t('landing.tarif.calc.term')}
				</p>
				<div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="calc-term-label">
					{TERMS.map((m) => (
						<button
							key={m}
							type="button"
							aria-pressed={term === m}
							onClick={() => setTerm(m)}
							className={`min-h-10 rounded-[10px] border px-3 text-sm font-medium tabular-nums transition ${term === m ? 'border-gold bg-gold text-gold-fg' : 'border-line bg-surface text-fg hover:bg-surface-2'}`}
						>
							{t('landing.tarif.calc.months', { n: m })}
						</button>
					))}
				</div>
			</div>
			<dl className="mt-5 grid grid-cols-2 gap-4 border-t border-dotted border-line pt-4">
				<div>
					<dt className="text-xs text-muted">{t('landing.tarif.calc.perMonth')}</dt>
					<dd className="font-display text-3xl font-semibold text-primary tabular-nums">{formatRupiah(perMonth)}</dd>
				</div>
				<div>
					<dt className="text-xs text-muted">{t('landing.tarif.calc.fee')}</dt>
					<dd className="font-display text-3xl font-semibold text-fg tabular-nums">{formatRupiah(totalFee)}</dd>
				</div>
			</dl>
			<p className="mt-3 text-xs text-muted">{t('landing.tarif.calc.note')}</p>
		</div>
	);
}

export default function Tarif() {
	const [tab, setTab] = useState('simpanan');
	const rows = tm(`landing.tarif.${tab}`);
	return (
		<section id="tarif" className="scroll-mt-16 border-y border-line bg-surface-2/50 py-16 sm:py-24">
			<div className="mx-auto grid max-w-[80rem] grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
				<div>
					<h2 className="font-display text-4xl leading-[1.05] font-semibold text-fg sm:text-5xl">{t('landing.tarif.title')}</h2>
					<p className="mt-4 max-w-md text-lg text-muted">{t('landing.tarif.lead')}</p>
					<div className="mt-8">
						<Calc />
					</div>
				</div>
				<div className="min-w-0">
					<div role="tablist" aria-label={t('landing.tarif.tabsLabel')} className="flex gap-1 border-b border-line">
						{TABS.map((k) => (
							<button
								key={k}
								role="tab"
								id={`tab-${k}`}
								aria-selected={tab === k}
								aria-controls="tarif-panel"
								tabIndex={tab === k ? 0 : -1}
								onClick={() => setTab(k)}
								onKeyDown={(e) => {
									const i = TABS.indexOf(tab);
									if (e.key === 'ArrowRight') setTab(TABS[(i + 1) % TABS.length]);
									if (e.key === 'ArrowLeft') setTab(TABS[(i + TABS.length - 1) % TABS.length]);
								}}
								className={`-mb-px min-h-11 border-b-2 px-4 font-display text-xl font-semibold transition ${tab === k ? 'border-gold text-fg' : 'border-transparent text-muted hover:text-fg'}`}
							>
								{t(`landing.tarif.tabs.${k}`)}
							</button>
						))}
					</div>
					<div id="tarif-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="ledger-lines relative rounded-b-[10px] border border-t-0 border-line bg-surface px-4 py-1 sm:px-6">
						<ul>
							{rows.map((r) => (
								<li key={r.name} className="flex min-h-11 flex-wrap items-baseline gap-x-2 pt-[0.7rem] text-base leading-[1.5rem]">
									<span className="font-medium text-fg">{r.name}</span>
									<span className="dot-leader hidden sm:block" aria-hidden="true"></span>
									<span className="ml-auto text-right text-fg tabular-nums sm:ml-0">{r.price}</span>
								</li>
							))}
						</ul>
					</div>
					<p className="mt-4 border-l-2 border-gold pl-3 text-sm text-muted">{t('landing.tarif.footnote')}</p>
					<div className="mt-8 rounded-[10px] border border-line bg-surface p-5">
						<h3 className="font-display text-2xl font-semibold text-fg">{t('landing.tarif.syarat.title')}</h3>
						<ul className="mt-3 grid gap-x-6 sm:grid-cols-2">
							{tm('landing.tarif.syarat.items').map((r) => (
								<li key={r.name} className="flex gap-2 border-b border-dotted border-line py-2.5 text-sm text-fg">
									<span className="mt-[0.45rem] size-1.5 shrink-0 rotate-45 bg-gold" aria-hidden="true"></span>
									{r.name}
								</li>
							))}
						</ul>
					</div>
				</div>
			</div>
		</section>
	);
}
