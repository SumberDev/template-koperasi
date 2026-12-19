/** Donat SVG + legenda. Warna dari --c1..--c5 (tanpa biru/ungu). */
import { useState } from 'react';

const palette = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)'];
const R = 56;
const C = 2 * Math.PI * R;

/** @param {{ data: { label: string, value: number, color?: string }[], centerLabel?: string, centerValue?: string, format?: (v: number) => string, ariaLabel: string, className?: string }} props */
export default function DonutChart({ data, centerLabel, centerValue, format = (v) => String(v), ariaLabel, className = '' }) {
	const [hover, setHover] = useState(/** @type {number | null} */ (null));
	const total = data.reduce((s, d) => s + d.value, 0) || 1;
	let acc = 0;
	const segments = data.map((d, i) => {
		const len = (d.value / total) * C;
		const seg = { ...d, color: d.color ?? palette[i % palette.length], len, offset: acc };
		acc += len;
		return seg;
	});
	const h = hover != null ? segments[hover] : null;
	return (
		<div className={`flex min-w-0 flex-col items-center gap-4 ${className}`}>
			<div className="relative size-36 shrink-0">
				<svg viewBox="0 0 160 160" className="size-full -rotate-90" role="img" aria-label={ariaLabel}>
					<circle cx="80" cy="80" r={R} fill="none" stroke="var(--surface-2)" strokeWidth="20" />
					{segments.map((s, i) => (
						<circle
							key={s.label}
							cx="80"
							cy="80"
							r={R}
							fill="none"
							stroke={s.color}
							strokeWidth={hover === i ? 24 : 20}
							strokeDasharray={`${Math.max(0, s.len - 2.5)} ${C}`}
							strokeDashoffset={-s.offset}
							opacity={hover == null || hover === i ? 1 : 0.5}
							onMouseEnter={() => setHover(i)}
							onMouseLeave={() => setHover(null)}
						/>
					))}
				</svg>
				<div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
					<p className="font-display text-lg leading-none font-semibold text-fg tabular-nums">{h ? format(h.value) : centerValue}</p>
					<p className="mt-1 max-w-[5.5rem] truncate text-[11px] text-muted">{h ? h.label : centerLabel}</p>
				</div>
			</div>
			<ul className="grid w-full min-w-0 grid-cols-1 gap-1.5 text-sm">
				{segments.map((s, i) => (
					<li key={s.label} className="flex items-center justify-between gap-3 rounded-md px-1.5 py-0.5 hover:bg-surface-2" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
						<span className="flex min-w-0 items-center gap-2">
							<span className="size-2.5 shrink-0 rounded-sm" style={{ background: s.color }}></span>
							<span className="truncate text-fg">{s.label}</span>
						</span>
						<span className="shrink-0 text-muted tabular-nums">{Math.round((s.value / total) * 100)}%</span>
					</li>
				))}
			</ul>
		</div>
	);
}
