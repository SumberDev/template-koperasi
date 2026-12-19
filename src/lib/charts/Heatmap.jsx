/** Peta panas hari x jam. Intensitas = persentase emas di atas latar kartu. */
/** @param {{ rows: string[], cols: string[], data: number[][], valueLabel: string, ariaLabel: string }} props */
export default function Heatmap({ rows, cols, data, valueLabel, ariaLabel }) {
	const max = Math.max(...data.flat(), 1);
	return (
		<div role="img" aria-label={ariaLabel} className="min-w-0">
			<div className="grid gap-1" style={{ gridTemplateColumns: `2.2rem repeat(${cols.length}, minmax(0, 1fr))` }}>
				<span></span>
				{cols.map((c) => (
					<span key={c} className="text-center text-[11px] text-muted tabular-nums">
						{c}
					</span>
				))}
				{rows.map((r, ri) => (
					<div key={r} className="contents">
						<span className="self-center text-xs text-muted">{r}</span>
						{data[ri].map((v, ci) => (
							<span
								key={ci}
								title={`${r} ${cols[ci]}: ${v} ${valueLabel}`}
								className="aspect-[1.25] rounded-[4px]"
								style={{ background: `color-mix(in oklab, var(--c1) ${Math.round((v / max) * 100)}%, var(--surface-2))` }}
							></span>
						))}
					</div>
				))}
			</div>
		</div>
	);
}
