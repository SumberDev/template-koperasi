/** Batang dua arah per hari: setoran ke atas, penarikan ke bawah. Nilai terbaca di baris atas saat hover/fokus. */
import { useState } from 'react';

/** @param {{ data: { label: string, full?: string, up: number, down: number }[], closedLabel?: string, upLabel: string, downLabel: string, format: (v: number) => string, ariaLabel: string }} props */
export default function DiverBars({ data, closedLabel = '', upLabel, downLabel, format, ariaLabel }) {
	const [hover, setHover] = useState(/** @type {number | null} */ (null));
	const W = 560;
	const H = 210;
	const mid = 132;
	const maxUp = Math.max(...data.map((d) => d.up), 1);
	const top = Math.ceil(maxUp / 5) * 5;
	const slot = (W - 50) / data.length;
	const idx = hover ?? data.length - 1;
	const cur = data[idx];
	const hUp = (v) => (v / top) * 100;
	const hDown = (v) => (v / top) * 100;
	return (
		<div>
			<p className="mb-2 flex flex-wrap items-baseline gap-x-5 gap-y-1 text-xs text-muted" aria-live="polite">
				<span className="font-semibold text-fg">{cur.full ?? cur.label}</span>
				<span className="inline-flex items-center gap-1.5">
					<i className="size-2 rounded-sm" style={{ background: 'var(--c1)' }}></i>
					{upLabel} <span className="text-fg">{format(cur.up)}</span>
				</span>
				<span className="inline-flex items-center gap-1.5">
					<i className="size-2 rounded-sm" style={{ background: 'var(--c2)' }}></i>
					{downLabel} <span className="text-fg">{format(cur.down)}</span>
				</span>
			</p>
			<svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={ariaLabel}>
				{[0.5, 1].map((p) => (
					<g key={p}>
						<line x1="44" x2={W} y1={mid - 100 * p} y2={mid - 100 * p} stroke="var(--line)" strokeWidth="1" strokeDasharray="2 5" />
						<text x="38" y={mid - 100 * p + 4} textAnchor="end" fontSize="11" fill="var(--muted)">
							{top * p}
						</text>
					</g>
				))}
				<line x1="44" x2={W} y1={mid} y2={mid} stroke="var(--muted)" strokeWidth="1" opacity="0.5" />
				<text x="38" y={mid + 4} textAnchor="end" fontSize="11" fill="var(--muted)">
					0
				</text>
				{data.map((d, i) => {
					const x = 50 + i * slot + slot * 0.2;
					const bw = slot * 0.6;
					const dim = hover !== null && hover !== i;
					return (
						<g key={d.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} tabIndex={0} aria-label={`${d.label}: ${upLabel} ${format(d.up)}, ${downLabel} ${format(d.down)}`}>
							<rect x={50 + i * slot} y="4" width={slot} height={H - 24} fill={hover === i ? 'var(--surface-2)' : 'transparent'} rx="6" />
							<rect x={x} y={mid - hUp(d.up)} width={bw} height={hUp(d.up)} rx="3" fill="var(--c1)" opacity={dim ? 0.5 : 1} />
							<rect x={x} y={mid} width={bw} height={hDown(d.down)} rx="3" fill="var(--c2)" opacity={dim ? 0.5 : 1} />
							{d.up === 0 && d.down === 0 && (
								<text x={x + bw / 2} y={mid - 8} textAnchor="middle" fontSize="11" fill="var(--muted)">
									{closedLabel}
								</text>
							)}
							<text x={x + bw / 2} y={H - 4} textAnchor="middle" fontSize="12" fill="var(--muted)">
								{d.label}
							</text>
						</g>
					);
				})}
			</svg>
		</div>
	);
}
