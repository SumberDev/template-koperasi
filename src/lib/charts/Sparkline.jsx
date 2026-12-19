/** Sparkline mini. <Sparkline data={[1,2,3]} ariaLabel={teks} /> Warna dari token grafik. */
import { useId } from 'react';

/** @param {{ data: number[], color?: string, className?: string, ariaLabel: string }} props */
export default function Sparkline({ data, color = 'var(--c1)', className = 'h-8 w-24', ariaLabel }) {
	const uid = useId().replace(/:/g, '');
	const W = 100;
	const H = 32;
	const min = Math.min(...data);
	const max = Math.max(...data);
	const span = max - min || 1;
	const pts = data.map((v, i) => [(i / (data.length - 1)) * W, H - 4 - ((v - min) / span) * (H - 8)]);
	const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
	const last = pts[pts.length - 1];
	return (
		<svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label={ariaLabel} preserveAspectRatio="none">
			<defs>
				<linearGradient id={`sg${uid}`} x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor={color} stopOpacity="0.35" />
					<stop offset="1" stopColor={color} stopOpacity="0" />
				</linearGradient>
			</defs>
			<path d={`${d} L${W} ${H} L0 ${H} Z`} fill={`url(#sg${uid})`} />
			<path d={d} fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
			<circle cx={last[0]} cy={last[1]} r="2.6" fill={color} stroke="var(--surface)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
		</svg>
	);
}
