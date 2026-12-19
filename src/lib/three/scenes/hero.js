/**
 * Scene hero contoh: bentuk geometris melayang dengan warna token tema.
 * Template turunan WAJIB mengganti scene ini dengan konsep yang relevan dengan niche-nya.
 * Hanya file di folder ini (src/lib/three/scenes) yang boleh mengimpor 'three' (supaya Three.js tetap di chunk lazy).
 */
import {
	WebGLRenderer,
	Scene,
	PerspectiveCamera,
	Group,
	Mesh,
	IcosahedronGeometry,
	TorusGeometry,
	SphereGeometry,
	MeshStandardMaterial,
	AmbientLight,
	DirectionalLight,
	PointLight,
	Color
} from 'three';

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ context: WebGL2RenderingContext, width: number, height: number, dpr: number, colors: Record<string, number>, reducedMotion: boolean }} opts
 */
export default function createScene(canvas, { context, width, height, dpr, colors }) {
	const renderer = new WebGLRenderer({ canvas, context, antialias: true, alpha: true });
	renderer.setPixelRatio(dpr);
	renderer.setSize(width, height, false);
	renderer.setClearColor(0x000000, 0);

	const scene = new Scene();
	const camera = new PerspectiveCamera(40, width / Math.max(1, height), 0.1, 100);
	camera.position.set(0, 0, 9);

	const root = new Group();
	scene.add(root);

	const matPrimary = new MeshStandardMaterial({ color: colors.primary, roughness: 0.35, metalness: 0.15, flatShading: true });
	const matAccent = new MeshStandardMaterial({ color: colors.accent, roughness: 0.3, metalness: 0.25 });
	const matSoft = new MeshStandardMaterial({ color: colors.surface, roughness: 0.6, metalness: 0 });

	const core = new Mesh(new IcosahedronGeometry(1.6, 1), matPrimary);
	root.add(core);

	const ring = new Mesh(new TorusGeometry(2.6, 0.12, 24, 120), matAccent);
	ring.rotation.set(1.15, 0.2, 0);
	root.add(ring);

	/** @type {{ mesh: Mesh, r: number, speed: number, phase: number, y: number }[]} */
	const orbiters = [];
	const sphere = new SphereGeometry(1, 32, 16);
	for (let i = 0; i < 7; i++) {
		const m = new Mesh(sphere, i % 3 === 0 ? matAccent : i % 3 === 1 ? matPrimary : matSoft);
		const s = 0.14 + (i % 4) * 0.07;
		m.scale.setScalar(s);
		root.add(m);
		orbiters.push({ mesh: m, r: 2.9 + (i % 3) * 0.45, speed: 0.25 + i * 0.04, phase: i * 0.9, y: ((i % 5) - 2) * 0.35 });
	}

	scene.add(new AmbientLight(0xffffff, 1.1));
	const key = new DirectionalLight(0xffffff, 2.2);
	key.position.set(4, 5, 6);
	scene.add(key);
	const rim = new PointLight(colors.accent, 18, 20);
	rim.position.set(-4, -2, 3);
	scene.add(rim);

	let px = 0;
	let py = 0;
	let tx = 0;
	let ty = 0;

	function fit(w, h) {
		camera.aspect = w / Math.max(1, h);
		// Di layar sempit, mundurkan kamera supaya bentuk tidak terpotong.
		camera.position.z = camera.aspect < 1 ? 9 / Math.max(0.6, camera.aspect) : 9;
		camera.updateProjectionMatrix();
	}
	fit(width, height);

	return {
		/** @param {number} t detik */
		render(t) {
			px += (tx - px) * 0.05;
			py += (ty - py) * 0.05;
			root.rotation.y = t * 0.15 + px * 0.35;
			root.rotation.x = py * 0.2;
			core.rotation.set(t * 0.2, t * 0.3, 0);
			core.position.y = Math.sin(t * 0.8) * 0.12;
			ring.rotation.z = t * 0.1;
			for (const o of orbiters) {
				const a = o.phase + t * o.speed;
				o.mesh.position.set(Math.cos(a) * o.r, o.y + Math.sin(a * 1.3) * 0.25, Math.sin(a) * o.r * 0.6);
			}
			renderer.render(scene, camera);
		},
		/** @param {number} w @param {number} h */
		resize(w, h) {
			renderer.setSize(w, h, false);
			fit(w, h);
		},
		/** @param {Record<string, number>} c */
		setColors(c) {
			matPrimary.color = new Color(c.primary);
			matAccent.color = new Color(c.accent);
			matSoft.color = new Color(c.surface);
			rim.color = new Color(c.accent);
		},
		/** @param {number} x -1..1 @param {number} y -1..1 */
		pointer(x, y) {
			tx = x;
			ty = y;
		},
		dispose() {
			scene.traverse((obj) => {
				const m = /** @type {any} */ (obj);
				m.geometry?.dispose?.();
			});
			matPrimary.dispose();
			matAccent.dispose();
			matSoft.dispose();
			renderer.dispose();
		}
	};
}
