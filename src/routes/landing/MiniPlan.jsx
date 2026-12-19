/** Denah mini isometrik. Area aktif disorot; dipakai di tur sebagai penanda posisi. */
import { ZONES } from '../../lib/three/dioramaLayout.js';

const K = 5.2;
const iso = (x, z) => [60 + (x - z) * K, 26 + (x + z) * K * 0.5 + 6];
const poly = (pts) => pts.map((p) => p.join(',')).join(' ');

/** @param {{ active: number, label: string, className?: string }} props */
export default function MiniPlan({ active, label, className = 'w-44' }) {
	const floor = [iso(-5.2, -5.2), iso(5.2, -5.2), iso(5.2, 5.2), iso(-5.2, 5.2)];
	return (
		<svg viewBox="0 0 120 76" className={className} role="img" aria-label={label}>
			<polygon points={poly(floor)} fill="var(--surface-2)" stroke="var(--line)" strokeWidth="1" />
			{ZONES.map((z, i) => {
				const [cx, cz, w, d] = z.pad;
				const pts = [iso(cx - w / 2, cz - d / 2), iso(cx + w / 2, cz - d / 2), iso(cx + w / 2, cz + d / 2), iso(cx - w / 2, cz + d / 2)];
				const [lx, ly] = iso(cx, cz);
				return (
					<g key={z.id}>
						<polygon points={poly(pts)} fill={i === active ? 'var(--gold)' : 'var(--line)'} opacity={i === active ? 1 : 0.55} stroke="var(--surface)" strokeWidth="0.8" />
						<text x={lx} y={ly + 3} textAnchor="middle" fontSize="8" fontWeight="700" fill={i === active ? 'var(--gold-fg)' : 'var(--muted)'}>
							{z.id}
						</text>
					</g>
				);
			})}
		</svg>
	);
}
