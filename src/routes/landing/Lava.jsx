/**
 * Latar gumpalan (metaball) 2D: medan dihitung pada resolusi rendah lalu diperhalus oleh peramban.
 * Gumpalan bergerak pelan dan saling melebur; sentuhan/pointer menarik gumpalan terdekat.
 * Berhenti saat di luar layar; reduced motion = satu bingkai diam; warna ikut tema.
 */
import { useEffect, useRef } from 'react';
import { cssToHex } from '../../lib/three/colors.js';
import { useTheme } from '../../lib/stores/theme.js';

const W = 128;
const H = 72;
const BALLS = [
	{ x: 0.2, y: 0.35, r: 15, vx: 0.012, vy: 0.008, c: 0 },
	{ x: 0.5, y: 0.6, r: 20, vx: -0.009, vy: 0.011, c: 1 },
	{ x: 0.78, y: 0.3, r: 17, vx: 0.01, vy: -0.01, c: 0 },
	{ x: 0.35, y: 0.8, r: 13, vx: 0.014, vy: -0.007, c: 1 },
	{ x: 0.85, y: 0.75, r: 14, vx: -0.011, vy: -0.006, c: 0 },
	{ x: 0.12, y: 0.12, r: 11, vx: 0.008, vy: 0.012, c: 1 }
];

/** @param {{ className?: string }} props */
export default function Lava({ className = '' }) {
	const ref = useRef(/** @type {HTMLCanvasElement | null} */ (null));
	const { dark } = useTheme();
	const redraw = useRef(() => {});

	useEffect(() => {
		const cv = ref.current;
		if (!cv) return;
		cv.width = W;
		cv.height = H;
		const ctx = cv.getContext('2d');
		if (!ctx) return;
		const img = ctx.createImageData(W, H);
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const balls = BALLS.map((b) => ({ ...b, px: b.x * W, py: b.y * H, tx: null, ty: null }));
		const s = getComputedStyle(document.documentElement);
		const toRgb = (v) => {
			const hex = cssToHex(s.getPropertyValue(v).trim() || '#c9a24a');
			return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
		};
		const cols = [toRgb('--c1'), toRgb('--c2')];
		const alpha = dark ? 0.7 : 0.85;
		let raf = 0;
		let visible = true;
		let last = 0;

		function frame(now) {
			raf = 0;
			const dt = Math.min(64, now - last || 16);
			last = now;
			if (!reduced) {
				for (const b of balls) {
					b.px += b.vx * dt * 0.6;
					b.py += b.vy * dt * 0.6;
					if (b.px < b.r * 0.4 || b.px > W - b.r * 0.4) b.vx *= -1;
					if (b.py < b.r * 0.4 || b.py > H - b.r * 0.4) b.vy *= -1;
					if (b.tx != null) {
						b.px += (b.tx - b.px) * 0.04;
						b.py += (b.ty - b.py) * 0.04;
					}
				}
			}
			const d = img.data;
			for (let y = 0; y < H; y++) {
				for (let x = 0; x < W; x++) {
					let f = 0;
					let mix = 0;
					for (const b of balls) {
						const dx = x - b.px;
						const dy = y - b.py;
						const v = (b.r * b.r) / (dx * dx + dy * dy + 1);
						f += v;
						mix += v * b.c;
					}
					const i = (y * W + x) * 4;
					const a = Math.min(1, Math.max(0, (f - 0.8) / 0.5));
					const m = f ? mix / f : 0;
					d[i] = cols[0][0] * (1 - m) + cols[1][0] * m;
					d[i + 1] = cols[0][1] * (1 - m) + cols[1][1] * m;
					d[i + 2] = cols[0][2] * (1 - m) + cols[1][2] * m;
					d[i + 3] = a * 255 * alpha;
				}
			}
			ctx.putImageData(img, 0, 0);
			if (!reduced && visible) raf = requestAnimationFrame(frame);
		}
		const kick = () => {
			if (!raf) raf = requestAnimationFrame(frame);
		};
		redraw.current = kick;

		const io = new IntersectionObserver(([e]) => {
			visible = e.isIntersecting;
			if (visible) kick();
		});
		io.observe(cv);

		/** @param {PointerEvent} e */
		const move = (e) => {
			const r = cv.getBoundingClientRect();
			const x = ((e.clientX - r.left) / r.width) * W;
			const y = ((e.clientY - r.top) / r.height) * H;
			let best = balls[0];
			let bd = Infinity;
			for (const b of balls) {
				const dd = (b.px - x) ** 2 + (b.py - y) ** 2;
				if (dd < bd) {
					bd = dd;
					best = b;
				}
			}
			for (const b of balls) {
				b.tx = null;
				b.ty = null;
			}
			best.tx = x;
			best.ty = y;
		};
		const leave = () => {
			for (const b of balls) {
				b.tx = null;
				b.ty = null;
			}
		};
		const host = cv.parentElement ?? cv;
		host.addEventListener('pointermove', move, { passive: true });
		host.addEventListener('pointerleave', leave);
		host.addEventListener('pointerup', leave);
		kick();
		return () => {
			cancelAnimationFrame(raf);
			io.disconnect();
			host.removeEventListener('pointermove', move);
			host.removeEventListener('pointerleave', leave);
			host.removeEventListener('pointerup', leave);
		};
	}, [dark]);

	return <canvas ref={ref} className={`absolute inset-0 size-full ${className}`} aria-hidden="true"></canvas>;
}
