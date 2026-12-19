/** Strip ringkasan di atas daftar halaman manajemen: satu panel, 2 sampai 4 sel berisi mini-grafik/indikator. */
/** @param {{ children: import('react').ReactNode, cols?: number }} props */
export function Strip({ children, cols = 3 }) {
	const grid = cols === 4 ? 'md:grid-cols-2 xl:grid-cols-4' : cols === 2 ? 'md:grid-cols-2' : 'md:grid-cols-2 xl:grid-cols-3';
	return <div className={`mb-5 grid grid-cols-1 overflow-hidden rounded-[10px] border border-line bg-glass backdrop-blur-md ${grid}`}>{children}</div>;
}

/** @param {{ label: string, children: import('react').ReactNode, className?: string }} props */
export function Cell({ label, children, className = '' }) {
	return (
		<div className={`min-w-0 border-t border-line p-4 first:border-t-0 md:border-t-0 md:border-l md:first:border-l-0 md:[&:nth-child(odd)]:border-l-0 md:[&:nth-child(n+3)]:border-t xl:[&:nth-child(n+3)]:border-t-0 xl:[&:nth-child(n+2)]:border-l ${className}`}>
			<p className="text-xs font-medium tracking-wide text-muted">{label}</p>
			<div className="mt-1.5">{children}</div>
		</div>
	);
}

/** Batang tumpuk horizontal. @param {{ data: { label: string, value: number, color: string }[], ariaLabel: string }} props */
export function StackBar({ data, ariaLabel }) {
	const total = data.reduce((s, d) => s + d.value, 0) || 1;
	return (
		<div>
			<div className="flex h-3 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={ariaLabel}>
				{data.map((d) => (
					<span key={d.label} style={{ width: `${(d.value / total) * 100}%`, background: d.color }} title={d.label}></span>
				))}
			</div>
			<ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
				{data.map((d) => (
					<li key={d.label} className="inline-flex items-center gap-1.5">
						<i className="size-2 rounded-sm" style={{ background: d.color }}></i>
						{d.label} <span className="text-fg tabular-nums">{Math.round((d.value / total) * 100)}%</span>
					</li>
				))}
			</ul>
		</div>
	);
}

/** Batang mini vertikal. @param {{ data: { label: string, value: number }[], ariaLabel: string }} props */
export function MiniBars({ data, ariaLabel }) {
	const max = Math.max(...data.map((d) => d.value), 1);
	return (
		<div className="flex h-[4.5rem] items-end gap-2" role="img" aria-label={ariaLabel}>
			{data.map((d, i) => (
				<div key={d.label} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1" title={`${d.label}: ${d.value}`}>
					<span className="text-[11px] leading-none text-fg tabular-nums">{d.value}</span>
					<span className="w-full rounded-t-[3px]" style={{ height: `${Math.max(3, (d.value / max) * 34)}px`, background: i === data.length - 1 ? 'var(--c1)' : 'var(--c4)' }}></span>
					<span className="text-[10px] leading-none text-muted">{d.label}</span>
				</div>
			))}
		</div>
	);
}
