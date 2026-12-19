/** Bar horizontal peringkat. Murni HTML/CSS supaya responsif. */
/** @param {{ data: { label: string, value: number }[], format?: (v: number) => string }} props */
export default function HBars({ data, format = (v) => String(v) }) {
	const max = Math.max(...data.map((d) => d.value), 1);
	return (
		<ul className="grid grid-cols-1 gap-3">
			{data.map((d, i) => (
				<li key={d.label} className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-3 text-sm">
					<span className="truncate text-fg">{d.label}</span>
					<span className="h-2.5 overflow-hidden rounded-full bg-surface-2" role="presentation">
						<span className="block h-full rounded-full" style={{ width: `${(d.value / max) * 100}%`, background: i === 0 ? 'var(--c1)' : 'var(--c4)' }}></span>
					</span>
					<span className="min-w-[3.2rem] text-right text-fg tabular-nums">{format(d.value)}</span>
				</li>
			))}
		</ul>
	);
}
