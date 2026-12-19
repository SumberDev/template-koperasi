/** Gauge setengah lingkaran. value/max -> persen. */
/** @param {{ value: number, max: number, centerValue: string, centerLabel?: string, ariaLabel: string, className?: string }} props */
export default function Gauge({ value, max, centerValue, centerLabel, ariaLabel, className = '' }) {
	const R = 70;
	const arc = Math.PI * R;
	const pct = Math.max(0, Math.min(1, value / max));
	const d = `M ${80 - R} 84 A ${R} ${R} 0 0 1 ${80 + R} 84`;
	return (
		<div className={`relative mx-auto w-full max-w-[17rem] ${className}`}>
			<svg viewBox="0 0 160 96" className="w-full" role="img" aria-label={ariaLabel}>
				<path d={d} fill="none" stroke="var(--surface-2)" strokeWidth="14" strokeLinecap="round" />
				<path d={d} fill="none" stroke="var(--c1)" strokeWidth="14" strokeLinecap="round" strokeDasharray={`${arc * pct} ${arc}`} />
			</svg>
			<div className="absolute inset-x-0 bottom-0 text-center">
				<p className="font-display text-3xl leading-none font-semibold text-fg tabular-nums">{centerValue}</p>
				{centerLabel && <p className="mt-1 text-xs text-muted">{centerLabel}</p>}
			</div>
		</div>
	);
}
