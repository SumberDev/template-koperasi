/** Cadangan statis (tanpa WebGL): denah isometrik SVG dengan bentuk sama seperti adegan 3D. */
import { ZONES, project } from '../../lib/three/dioramaLayout.js';

const poly = (pts) => pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');

/** @param {{ w: number, h: number }} props */
export default function DioramaFallback({ w, h }) {
	if (!w || !h) return null;
	const P = (x, y, z) => project([x, y, z], w, h);
	const S = 5.2;
	const floor = [P(-S, 0, -S), P(S, 0, -S), P(S, 0, S), P(-S, 0, S)];
	const wallL = [P(-S, 0, -S), P(-S, 0, S), P(-S, 3.3, S), P(-S, 3.3, -S)];
	const wallB = [P(-S, 0, -S), P(S, 0, -S), P(S, 3.3, -S), P(-S, 3.3, -S)];
	return (
		<svg viewBox={`0 0 ${w} ${h}`} className="size-full" aria-hidden="true">
			<polygon points={poly(floor)} fill="var(--c4)" opacity="0.55" stroke="var(--gold)" strokeWidth="2" />
			<polygon points={poly(wallL)} fill="var(--surface-2)" stroke="var(--gold)" strokeWidth="2" />
			<polygon points={poly(wallB)} fill="var(--surface)" stroke="var(--gold)" strokeWidth="2" />
			{ZONES.map((z) => {
				const [cx, cz, pw, pd] = z.pad;
				const pts = [P(cx - pw / 2, 0.02, cz - pd / 2), P(cx + pw / 2, 0.02, cz - pd / 2), P(cx + pw / 2, 0.02, cz + pd / 2), P(cx - pw / 2, 0.02, cz + pd / 2)];
				return <polygon key={z.id} points={poly(pts)} fill="var(--c1)" opacity="0.4" stroke="var(--c1)" strokeWidth="1.5" />;
			})}
		</svg>
	);
}
