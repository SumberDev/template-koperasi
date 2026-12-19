/**
 * Diorama isometrik kantor Koperasi Lumbung Arta (low-poly, kamera ortografis).
 * Semua benda dimodelkan dari geometri prosedural lalu DIGABUNG per jenis material (vertex color),
 * jadi hanya sekitar 8 draw call. Tanpa shadow map: bayangan kontak memakai tekstur gradien radial.
 * Area A-E dapat disorot lewat event window 'diorama:focus' (detail = indeks area atau -1).
 * Hanya folder ini yang boleh mengimpor 'three'.
 */
import {
	WebGLRenderer,
	Scene,
	OrthographicCamera,
	BoxGeometry,
	CylinderGeometry,
	SphereGeometry,
	LatheGeometry,
	CapsuleGeometry,
	ConeGeometry,
	TorusGeometry,
	TubeGeometry,
	PlaneGeometry,
	CatmullRomCurve3,
	Mesh,
	MeshStandardMaterial,
	MeshBasicMaterial,
	MeshPhysicalMaterial,
	HemisphereLight,
	DirectionalLight,
	PointLight,
	Matrix4,
	Quaternion,
	Euler,
	Vector3,
	Vector2,
	Color,
	CanvasTexture,
	SRGBColorSpace,
	ACESFilmicToneMapping,
	PMREMGenerator,
	Float32BufferAttribute,
	DoubleSide
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CAM, ZONES, viewFor } from '../dioramaLayout.js';

/* ---------- palet benda (hex sRGB) ---------- */
const C = {
	cream: 0xf0e4cb,
	creamDark: 0xd9c8a6,
	wood: 0x8a5a33,
	woodDark: 0x5e3b22,
	woodLight: 0xb98a58,
	gold: 0xe0aa3a,
	clay: 0xb85c38,
	clayDark: 0x8f4326,
	terracotta: 0xc2623a,
	moss: 0x5d7a4b,
	mossDark: 0x3f5a35,
	rug: 0x7b2d24,
	paper: 0xf6efdd,
	ink: 0x2a2118,
	steel: 0x5d625a,
	mustard: 0xd49b2a,
	rattan: 0xc9a266,
	skinA: 0xc98f66,
	skinB: 0xa9704a,
	skinC: 0xe0b08a,
	hair: 0x20150e,
	white: 0xfaf5e8,
	sage: 0x9aa98a,
	maroon: 0x6c2a2a
};

export default function createScene(canvas, { context, width, height, dpr, colors, reducedMotion, antialias = true, lite = false }) {
	const renderer = new WebGLRenderer({ canvas, context, antialias, alpha: true });
	renderer.setPixelRatio(dpr);
	renderer.setSize(width, height, false);
	renderer.setClearColor(0x000000, 0);
	renderer.toneMapping = ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.05;
	renderer.outputColorSpace = SRGBColorSpace;

	const scene = new Scene();
	// Mode ringan (renderer software): tanpa PMREM, pencahayaan dari hemisphere + directional saja.
	const pmrem = lite ? null : new PMREMGenerator(renderer);
	const envTex = pmrem ? pmrem.fromScene(new RoomEnvironment(), 0.04).texture : null;
	scene.environment = envTex;
	scene.environmentIntensity = 0.42;

	const camera = new OrthographicCamera(-10, 10, 6, -6, 0.1, 80);
	camera.position.set(...CAM.pos);
	camera.lookAt(...CAM.target);

	/* ---------- perakit geometri tergabung ---------- */
	const parts = { matte: [], metal: [], glow: [], glass: [], shadow: [] };
	const base = new Matrix4();
	const stack = [];
	const _m = new Matrix4();
	const _q = new Quaternion();
	const _e = new Euler();
	const _p = new Vector3();
	const _s = new Vector3(1, 1, 1);

	function withT(x, y, z, ry, fn) {
		stack.push(base.clone());
		const m = new Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(0, ry, 0)), _s.set(1, 1, 1));
		base.multiply(m);
		fn();
		base.copy(stack.pop());
	}

	function put(kind, geo0, color, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
		const geo = geo0.index ? geo0.toNonIndexed() : geo0;
		for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') geo.deleteAttribute(k);
		if (!geo.attributes.uv) geo.setAttribute('uv', new Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
		_m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz));
		geo.applyMatrix4(_m);
		geo.applyMatrix4(base);
		const n = geo.attributes.position.count;
		const col = new Color(color);
		const arr = new Float32Array(n * 3);
		for (let i = 0; i < n; i++) {
			arr[i * 3] = col.r;
			arr[i * 3 + 1] = col.g;
			arr[i * 3 + 2] = col.b;
		}
		geo.setAttribute('color', new Float32BufferAttribute(arr, 3));
		parts[kind].push(geo);
	}

	/** Kotak membulat; y = sisi bawah. */
	const box = (w, h, d, c, x, y, z, o = {}) => {
		const r = o.r ?? Math.min(0.035, w / 3, h / 3, d / 3);
		const g = r > 0.004 && !o.flat ? new RoundedBoxGeometry(w, h, d, o.seg ?? 1, r) : new BoxGeometry(w, h, d);
		put(o.k ?? 'matte', g, c, x, y + h / 2, z, o.rx, o.ry, o.rz);
	};
	/** Silinder; y = sisi bawah. */
	const cyl = (rt, rb, h, c, x, y, z, o = {}) => put(o.k ?? 'matte', new CylinderGeometry(rt, rb, h, o.seg ?? 14), c, x, y + h / 2, z, o.rx, o.ry, o.rz, o.sx, 1, o.sz);
	const sph = (r, c, x, y, z, o = {}) => put(o.k ?? 'matte', new SphereGeometry(r, o.w ?? 12, o.h ?? 8), c, x, y, z, o.rx, o.ry, o.rz, o.sx, o.sy, o.sz);
	const shadow = (x, z, w, d, a = 1) => put('shadow', new PlaneGeometry(w, d).rotateX(-Math.PI / 2), 0x000000, x, 0.012 + a * 0, z);

	/* ---------- furnitur & tokoh ---------- */
	function chair(x, z, ry, c = C.wood) {
		withT(x, 0, z, ry, () => {
			box(0.46, 0.07, 0.46, c, 0, 0.42, 0);
			box(0.44, 0.1, 0.06, C.cream, 0, 0.5, 0.0, { flat: true, rx: 0 });
			box(0.46, 0.44, 0.06, c, 0, 0.5, -0.22, { rx: -0.08 });
			for (const sx of [-0.19, 0.19]) for (const sz of [-0.19, 0.19]) cyl(0.025, 0.02, 0.42, C.woodDark, sx, 0, sz, { seg: 6 });
			shadow(0, 0, 0.75, 0.75);
		});
	}

	function person(x, z, ry, o) {
		const { shirt = C.terracotta, skin = C.skinA, hair = C.hair, seated = false, pants = C.ink, long = false, scarf = null } = o;
		withT(x, 0, z, ry, () => {
			const s = 1.08;
			if (seated) {
				box(0.3 * s, 0.14, 0.5 * s, pants, -0.0, 0.44, 0.2, { flat: true });
				cyl(0.075, 0.07, 0.46, pants, -0.12 * s, 0, 0.42, { seg: 8 });
				cyl(0.075, 0.07, 0.46, pants, 0.12 * s, 0, 0.42, { seg: 8 });
				put('matte', new CapsuleGeometry(0.17 * s, 0.26 * s, 3, 10), shirt, 0, 0.88 * 1.0, 0, 0, 0, 0, 1, 1, 0.78);
				sph(0.125 * s, skin, 0, 1.3, 0.02, { w: 14, h: 10 });
				sph(0.135 * s, hair, 0, 1.335, -0.02, { sy: 0.72, sz: 1.0, w: 12, h: 8 });
				if (long) box(0.24, 0.3, 0.07, hair, 0, 1.0, -0.12, { flat: true });
			} else {
				cyl(0.075, 0.065, 0.84, pants, -0.1 * s, 0, 0, { seg: 8 });
				cyl(0.075, 0.065, 0.84, pants, 0.1 * s, 0, 0, { seg: 8 });
				put('matte', new CapsuleGeometry(0.19 * s, 0.34 * s, 3, 10), shirt, 0, 1.2, 0, 0, 0, 0, 1, 1, 0.78);
				sph(0.135 * s, skin, 0, 1.66 * 1.0, 0.0, { w: 14, h: 10 });
				sph(0.145 * s, hair, 0, 1.7, -0.025, { sy: 0.72, w: 12, h: 8 });
				if (long) box(0.26, 0.34, 0.07, hair, 0, 1.5, -0.12, { flat: true });
				if (scarf) box(0.3, 0.07, 0.2, scarf, 0, 1.46, 0.0, { flat: true });
			}
			shadow(0, 0, 0.65, 0.55);
		});
	}

	function plant(x, z, s = 1, pot = C.clay) {
		cyl(0.2 * s, 0.15 * s, 0.34 * s, pot, x, 0, z, { seg: 12 });
		cyl(0.21 * s, 0.21 * s, 0.04 * s, C.clayDark, x, 0.34 * s, z, { seg: 12 });
		const leaves = [
			[0, 0.9, 0, 0.0],
			[0.14, 0.7, 0.08, 0.5],
			[-0.14, 0.75, -0.06, -0.5],
			[0.05, 0.62, -0.14, 0.2],
			[-0.08, 0.66, 0.15, -0.3]
		];
		for (const [dx, dy, dz, r] of leaves) sph(0.17 * s, r > 0 ? C.moss : C.mossDark, x + dx * s, (0.38 + dy * 0.7) * s, z + dz * s, { sx: 0.7, sy: 1.6, sz: 0.7, rz: r, w: 8, h: 6 });
		shadow(x, z, 0.8 * s, 0.8 * s);
	}

	function pendant(x, y, z, r = 0.28) {
		cyl(0.012, 0.012, 3.2 - y, C.ink, x, y, z, { seg: 4 });
		put('matte', new ConeGeometry(r, 0.24, 14, 1, true).translate(0, 0.12, 0), C.woodDark, x, y - 0.0, z, Math.PI, 0, 0);
		sph(0.075, 0xfff0c0, x, y - 0.02, z, { k: 'glow', w: 8, h: 6 });
	}

	function stanchion(x, z) {
		cyl(0.16, 0.18, 0.04, C.gold, x, 0, z, { k: 'metal', seg: 14 });
		cyl(0.03, 0.03, 0.9, C.gold, x, 0.04, z, { k: 'metal', seg: 8 });
		sph(0.055, C.gold, x, 0.96, z, { k: 'metal', w: 8, h: 6 });
	}

	/* ---------- lantai & dinding ---------- */
	const S = 5.2; // setengah sisi lantai
	box(S * 2 + 0.3, 0.3, S * 2 + 0.3, C.creamDark, 0, -0.32, 0, { r: 0.08 });
	for (const sgn of [-1, 1]) {
		box(S * 2 + 0.38, 0.05, 0.1, C.gold, 0, -0.04, sgn * (S + 0.14), { k: 'metal', flat: true });
		box(0.1, 0.05, S * 2 + 0.38, C.gold, sgn * (S + 0.14), -0.04, 0, { k: 'metal', flat: true });
	}
	const floorGeo = new PlaneGeometry(S * 2, S * 2).rotateX(-Math.PI / 2);
	// dinding kiri (-x) dan belakang (-z)
	const WH = 3.3;
	box(0.3, WH, S * 2 + 0.3, C.cream, -S - 0.15, 0, 0.0, { r: 0.02, flat: true });
	box(S * 2 + 0.3, WH, 0.3, C.cream, 0, 0, -S - 0.15, { r: 0.02, flat: true });
	box(0.36, 0.1, S * 2 + 0.36, C.gold, -S - 0.15, WH, 0, { k: 'metal', flat: true });
	box(S * 2 + 0.36, 0.1, 0.36, C.gold, 0, WH, -S - 0.15, { k: 'metal', flat: true });
	box(0.08, 0.32, S * 2, C.woodDark, -S + 0.04, 0, 0, { flat: true });
	box(S * 2, 0.32, 0.08, C.woodDark, 0, 0, -S + 0.04, { flat: true });
	// wainscot (panel kayu bawah)
	box(0.05, 1.0, S * 2, C.woodLight, -S + 0.025, 0.32, 0, { flat: true });
	box(S * 2, 1.0, 0.05, C.woodLight, 0, 0.32, -S + 0.025, { flat: true });
	box(0.07, 0.06, S * 2, C.gold, -S + 0.035, 1.32, 0, { k: 'metal', flat: true });
	box(S * 2, 0.06, 0.07, C.gold, 0, 1.32, -S + 0.035, { k: 'metal', flat: true });

	// jendela di dinding kiri
	function windowLeft(z) {
		box(0.1, 1.4, 1.7, C.woodDark, -S + 0.06, 1.55, z, { flat: true });
		box(0.06, 1.2, 1.5, 0xfff3d2, -S + 0.12, 1.65, z, { k: 'glow', flat: true });
		box(0.09, 1.2, 0.05, C.woodDark, -S + 0.14, 1.65, z, { flat: true });
		box(0.09, 0.05, 1.5, C.woodDark, -S + 0.14, 2.2, z, { flat: true });
	}
	windowLeft(3.4);
	windowLeft(-2.7);
	// jendela di dinding belakang (antara loket dan rak)
	function windowBack(x) {
		box(1.7, 1.2, 0.1, C.woodDark, x, 1.7, -S + 0.06, { flat: true });
		box(1.5, 1.0, 0.06, 0xfff3d2, x, 1.8, -S + 0.12, { k: 'glow', flat: true });
		box(0.05, 1.0, 0.09, C.woodDark, x, 1.8, -S + 0.14, { flat: true });
	}
	windowBack(0.15);
	// jam dinding di atas loket
	cyl(0.3, 0.3, 0.06, C.cream, -2.4, 2.3, -S + 0.12, { rx: Math.PI / 2, seg: 24 });
	cyl(0.33, 0.33, 0.04, C.gold, -2.4, 2.3, -S + 0.1, { rx: Math.PI / 2, seg: 24, k: 'metal' });
	box(0.025, 0.2, 0.02, C.ink, -2.4, 2.32, -S + 0.17, { flat: true });
	box(0.16, 0.025, 0.02, C.ink, -2.33, 2.3, -S + 0.17, { flat: true });
	// papan pengumuman & foto pengurus di dinding kiri
	box(0.06, 0.9, 1.5, C.woodDark, -S + 0.08, 1.8, 0.9, { flat: true });
	box(0.05, 0.78, 1.38, C.paper, -S + 0.12, 1.86, 0.9, { flat: true });
	for (let i = 0; i < 4; i++) box(0.06, 0.28, 0.28, [C.terracotta, C.gold, C.sage, C.clay][i], -S + 0.15, 1.95 + (i % 2) * 0.3 - 0.08, 0.5 + i * 0.28, { flat: true });

	/* ---------- permadani & jalur ---------- */
	box(3.4, 0.02, 3.8, C.rug, 0.0, 0.005, -0.6, { flat: true });
	box(3.1, 0.025, 3.5, C.maroon, 0.0, 0.012, -0.6, { flat: true });
	box(2.8, 0.03, 0.04, C.gold, 0.0, 0.02, 0.95, { k: 'metal', flat: true });
	box(2.8, 0.03, 0.04, C.gold, 0.0, 0.02, -2.15, { k: 'metal', flat: true });
	box(0.04, 0.03, 3.2, C.gold, -1.4, 0.02, -0.6, { k: 'metal', flat: true });
	box(0.04, 0.03, 3.2, C.gold, 1.4, 0.02, -0.6, { k: 'metal', flat: true });

	/* ---------- A. Loket simpanan ---------- */
	box(4.1, 1.0, 0.95, C.wood, -2.5, 0, -3.35, { r: 0.04 });
	for (let i = 0; i < 5; i++) box(0.62, 0.78, 0.04, C.woodLight, -4.1 + i * 0.8, 0.1, -2.87, { flat: true });
	box(4.4, 0.09, 1.2, C.woodLight, -2.5, 1.0, -3.35, { r: 0.03 });
	box(4.4, 0.03, 0.05, C.gold, -2.5, 1.08, -2.74, { k: 'metal', flat: true });
	// kaca loket
	put('glass', new BoxGeometry(3.7, 0.85, 0.03), C.white, -2.4, 1.55, -3.0);
	box(3.8, 0.05, 0.07, C.gold, -2.4, 1.1, -3.0, { k: 'metal', flat: true });
	box(3.8, 0.05, 0.07, C.gold, -2.4, 1.95, -3.0, { k: 'metal', flat: true });
	for (const gx of [-4.3, -0.5]) box(0.05, 0.87, 0.07, C.gold, gx, 1.1, -3.0, { k: 'metal', flat: true });
	// teller
	person(-2.9, -4.1, 0.0, { shirt: C.terracotta, skin: C.skinB, long: true, pants: C.ink });
	// komputer
	box(0.5, 0.32, 0.03, C.ink, -3.5, 1.34, -3.55, { flat: true });
	box(0.44, 0.26, 0.02, 0xeadcb8, -3.5, 1.37, -3.53, { k: 'glow', flat: true });
	cyl(0.04, 0.06, 0.18, C.steel, -3.5, 1.09, -3.55, { seg: 8 });
	box(0.4, 0.015, 0.14, C.steel, -3.5, 1.09, -3.3, { flat: true });
	// tumpukan buku tabungan
	for (let i = 0; i < 3; i++) box(0.3, 0.025, 0.2, [C.terracotta, C.gold, C.sage][i], -1.9 + i * 0.01, 1.09 + i * 0.027, -3.5, { flat: true, ry: i * 0.18 });
	// koin bertumpuk (3 susun)
	[
		[-1.15, -3.0, 5],
		[-0.95, -3.1, 8],
		[-1.32, -3.12, 3]
	].forEach(([cx, cz, n], k) => {
		for (let i = 0; i < n; i++) cyl(0.085, 0.085, 0.022, C.gold, cx, 1.09 + i * 0.024, cz, { k: 'metal', seg: 14, ry: k * 0.5 });
		cyl(0.07, 0.07, 0.008, 0xf4d27a, cx, 1.09 + n * 0.024, cz, { k: 'metal', seg: 14 });
	});
	// celengan tanah liat (lathe)
	{
		const pts = [
			[0.001, 0],
			[0.16, 0.0],
			[0.21, 0.05],
			[0.27, 0.15],
			[0.28, 0.26],
			[0.23, 0.36],
			[0.13, 0.43],
			[0.085, 0.48],
			[0.09, 0.54],
			[0.12, 0.56],
			[0.001, 0.56]
		].map(([r, y]) => new Vector2(r, y));
		put('matte', new LatheGeometry(pts, 20), C.clay, -0.55, 1.09, -3.35, 0, 0, 0, 1.15, 1.15, 1.15);
		put('matte', new TorusGeometry(0.2, 0.022, 6, 20), C.clayDark, -0.55, 1.09 + 0.3, -3.35, Math.PI / 2, 0, 0, 1.3, 1.3, 1.3);
		box(0.12, 0.012, 0.03, C.ink, -0.55, 1.09 + 0.655, -3.35, { flat: true });
		shadow(-0.55, -3.35, 0.9, 0.9);
	}
	// buku tabungan bersandar pada celengan
	{
		const px = -0.95;
		const pz = -3.55;
		box(0.34, 0.5, 0.025, C.terracotta, px, 1.09, pz, { rx: -0.22, ry: 0.35, r: 0.01 });
		box(0.3, 0.035, 0.03, C.gold, px, 1.33, pz + 0.07, { rx: -0.22, ry: 0.35, k: 'metal', flat: true });
		box(0.3, 0.48, 0.012, C.paper, px + 0.01, 1.09, pz + 0.02, { rx: -0.22, ry: 0.35, flat: true });
	}
	// brankas
	box(1.35, 1.6, 1.3, C.steel, -4.3, 0, -4.3, { r: 0.06, k: 'metal' });
	cyl(0.46, 0.46, 0.07, C.gold, -3.58, 0.7, -4.3, { rz: Math.PI / 2, seg: 22, k: 'metal' });
	cyl(0.38, 0.38, 0.09, C.steel, -3.56, 0.7, -4.3, { rz: Math.PI / 2, seg: 22, k: 'metal' });
	cyl(0.07, 0.07, 0.12, C.gold, -3.5, 0.7, -4.3, { rz: Math.PI / 2, seg: 10, k: 'metal' });
	box(0.05, 0.36, 0.05, C.gold, -3.48, 0.7, -4.3, { k: 'metal', flat: true });
	shadow(-4.3, -4.3, 1.8, 1.8);
	// tiang antrean + tali
	stanchion(-4.0, -1.8);
	stanchion(-1.4, -1.8);
	{
		const curve = new CatmullRomCurve3([new Vector3(-4.0, 0.92, -1.8), new Vector3(-3.2, 0.78, -1.8), new Vector3(-2.2, 0.76, -1.8), new Vector3(-1.4, 0.92, -1.8)]);
		put('matte', new TubeGeometry(curve, 16, 0.022, 5, false), C.maroon, 0, 0, 0);
	}
	pendant(-2.5, 2.55, -2.6);
	pendant(-3.5, 2.5, -3.2);
	shadow(-2.5, -3.4, 4.8, 1.5);

	/* ---------- B. Meja pinjaman ---------- */
	withT(-3.7, 0, 0.8, 0, () => {
		box(1.15, 0.08, 2.2, C.woodLight, 0, 0.72, 0, { r: 0.03 });
		box(1.15, 0.04, 2.2, C.woodDark, 0, 0.68, 0, { flat: true });
		for (const sx of [-0.5, 0.5]) for (const sz of [-1.0, 1.0]) box(0.07, 0.68, 0.07, C.woodDark, sx, 0, sz, { flat: true });
		// laptop
		box(0.36, 0.02, 0.26, C.steel, -0.05, 0.8, 0.3, { k: 'metal', ry: 0.2 });
		box(0.36, 0.24, 0.015, C.steel, -0.21, 0.82, 0.3 - 0.0, { k: 'metal', rx: 0, ry: 0.2 + Math.PI / 2, rz: -0.25, flat: true });
		// map berkas
		box(0.26, 0.03, 0.34, C.terracotta, 0.2, 0.8, -0.5, { ry: 0.1, flat: true });
		box(0.26, 0.03, 0.34, C.paper, 0.2, 0.83, -0.5, { ry: -0.05, flat: true });
		box(0.26, 0.03, 0.34, C.gold, 0.22, 0.86, -0.52, { ry: 0.2, flat: true });
		// pena & papan nama
		box(0.1, 0.1, 0.34, C.gold, -0.3, 0.8, -0.2, { k: 'metal', flat: true, ry: 0.0 });
		// lampu meja
		cyl(0.1, 0.12, 0.03, C.ink, 0.3, 0.8, 0.8, { seg: 10 });
		cyl(0.012, 0.012, 0.42, C.ink, 0.3, 0.83, 0.8, { seg: 5 });
		put('matte', new ConeGeometry(0.12, 0.14, 12, 1, true), C.moss, 0.26, 1.28, 0.8, 0, 0, 0.35);
		sph(0.035, 0xfff0c0, 0.25, 1.22, 0.8, { k: 'glow', w: 6, h: 5 });
	});
	chair(-4.5, 0.55, Math.PI / 2, C.woodDark);
	chair(-2.9, 1.15, -Math.PI / 2, C.terracotta);
	person(-4.5, 0.55, Math.PI / 2, { shirt: C.white, skin: C.skinA, seated: true, pants: C.ink, scarf: null });
	person(-2.9, 1.15, -Math.PI / 2, { shirt: C.mustard, skin: C.skinC, seated: true, pants: C.maroon, long: true, hair: 0x3a2a1a });
	// rak arsip di dinding kiri
	box(0.5, 2.0, 1.4, C.woodDark, -4.85, 0, -1.5, { r: 0.03 });
	for (let s = 0; s < 4; s++) {
		box(0.46, 0.04, 1.3, C.wood, -4.8, 0.3 + s * 0.45, -1.5, { flat: true });
		for (let i = 0; i < 7; i++) box(0.3, 0.3, 0.1, [C.terracotta, C.paper, C.gold, C.sage, C.clayDark][(i + s) % 5], -4.7, 0.34 + s * 0.45, -2.05 + i * 0.17, { flat: true });
	}
	pendant(-3.7, 2.45, 0.8);
	shadow(-3.7, 0.8, 2.6, 2.8);

	/* ---------- C. Ruang rapat ---------- */
	withT(0.4, 0, 2.7, 0, () => {
		box(3.1, 0.08, 1.35, C.woodLight, 0, 0.72, 0, { r: 0.05 });
		box(1.6, 0.68, 0.5, C.woodDark, 0, 0, 0, { r: 0.04 });
		for (let i = 0; i < 4; i++) box(0.3, 0.012, 0.22, C.paper, -1.0 + i * 0.66, 0.8, i % 2 ? 0.25 : -0.22, { flat: true, ry: i * 0.3 - 0.4 });
		for (let i = 0; i < 3; i++) cyl(0.04, 0.035, 0.09, C.white, -0.6 + i * 0.6, 0.8, i % 2 ? -0.05 : 0.08, { seg: 8 });
		cyl(0.045, 0.045, 0.2, C.gold, 0.1, 0.8, 0.0, { k: 'metal', seg: 8 });
	});
	[-0.8, 0.4, 1.6].forEach((dx) => {
		chair(0.4 + dx, 1.7, 0, C.moss);
		chair(0.4 + dx, 3.7, Math.PI, C.moss);
	});
	person(-0.4, 1.78, 0.0, { shirt: C.sage, skin: C.skinB, seated: true, pants: C.ink, scarf: C.terracotta, long: true });
	person(1.6, 1.78, 0.0, { shirt: C.white, skin: C.skinC, seated: true, pants: C.ink });
	person(0.4, 3.62, Math.PI, { shirt: C.clay, skin: C.skinA, seated: true, pants: C.ink });
	// papan tulis lipat (flipchart)
	box(0.06, 1.9, 0.06, C.woodDark, -2.0, 0, 3.25, { flat: true });
	box(0.06, 1.9, 0.06, C.woodDark, -1.1, 0, 3.25, { flat: true });
	box(1.1, 0.95, 0.05, C.paper, -1.55, 0.95, 3.25, { r: 0.015 });
	[0.25, 0.4, 0.55, 0.38].forEach((h, i) => box(0.13, h, 0.06, [C.gold, C.terracotta, C.sage, C.gold][i], -1.9 + i * 0.22, 1.05, 3.28, { flat: true }));
	pendant(0.4, 2.35, 2.7);
	shadow(0.4, 2.7, 3.5, 2.4);

	/* ---------- D. Pojok usaha anggota (rak produk) ---------- */
	withT(2.9, 0, -4.65, 0, () => {
		box(0.07, 2.35, 0.7, C.woodDark, -1.75, 0, 0, { flat: true });
		box(0.07, 2.35, 0.7, C.woodDark, 1.75, 0, 0, { flat: true });
		box(3.5, 0.08, 0.7, C.woodDark, 0, 0.2, 0, { flat: true });
		for (let s = 0; s < 4; s++) box(3.5, 0.06, 0.66, C.woodLight, 0, 0.75 + s * 0.52, 0, { flat: true });
		box(3.5, 2.35, 0.04, C.wood, 0, 0, -0.33, { flat: true });
		const jar = [C.mustard, C.terracotta, C.sage, C.cream];
		// rak 1 (bawah): keranjang rotan
		for (let i = 0; i < 4; i++) {
			put('matte', new LatheGeometry([new Vector2(0.001, 0), new Vector2(0.17, 0.02), new Vector2(0.24, 0.22), new Vector2(0.22, 0.24)].map((p) => p), 12), C.rattan, -1.3 + i * 0.85, 0.28, 0.0);
			sph(0.16, [C.terracotta, C.mustard, C.moss, C.clay][i], -1.3 + i * 0.85, 0.5, 0.0, { sy: 0.65 });
		}
		// rak 2: toples
		for (let i = 0; i < 9; i++) {
			cyl(0.1, 0.1, 0.26, jar[i % 4], -1.5 + i * 0.37, 0.81, 0.02, { seg: 10 });
			cyl(0.105, 0.105, 0.05, C.gold, -1.5 + i * 0.37, 1.07, 0.02, { k: 'metal', seg: 10 });
		}
		// rak 3: gulungan batik
		for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) cyl(0.11, 0.11, 0.62, [C.terracotta, C.mustard, C.moss, C.maroon, C.cream][(i + j) % 5], -1.2 + i * 0.6, 1.36 + j * 0.2, 0.0, { rz: Math.PI / 2, seg: 10, sx: 1 });
		// rak 4: botol & tanaman kecil
		for (let i = 0; i < 6; i++) {
			cyl(0.06, 0.07, 0.34, [C.clay, C.mustard, C.sage][i % 3], -1.5 + i * 0.45, 1.85, 0.05, { seg: 8 });
			cyl(0.035, 0.035, 0.07, C.woodDark, -1.5 + i * 0.45, 2.19, 0.05, { seg: 6 });
		}
		plant(1.25, 0.05, 0.45, C.clayDark);
	});
	shadow(2.9, -4.2, 3.9, 1.3);

	/* ---------- E. Bazar anggota (lapak berkanopi) ---------- */
	withT(3.5, 0, -0.7, 0, () => {
		// meja lapak
		box(2.1, 0.1, 1.0, C.woodLight, 0, 0.8, 0, { r: 0.03 });
		box(2.0, 0.78, 0.9, C.wood, 0, 0.02, 0, { r: 0.04 });
		box(2.05, 0.46, 0.04, C.cream, 0, 0.3, 0.46, { flat: true });
		// tiang
		for (const sx of [-1.05, 1.05]) for (const sz of [-0.55, 0.55]) cyl(0.04, 0.04, 2.5, C.woodDark, sx, 0, sz, { seg: 6 });
		// kanopi belang
		for (let i = 0; i < 10; i++) {
			const x = -1.1 + i * 0.245;
			box(0.245, 0.05, 1.5, i % 2 ? C.cream : C.terracotta, x + 0.1, 2.5, 0.0, { flat: true, rx: -0.12 });
			box(0.245, 0.17, 0.04, i % 2 ? C.cream : C.terracotta, x + 0.1, 2.35, 0.78, { flat: true });
		}
		// dagangan di meja
		for (let i = 0; i < 3; i++) {
			put('matte', new LatheGeometry([new Vector2(0.001, 0), new Vector2(0.2, 0.02), new Vector2(0.26, 0.2), new Vector2(0.25, 0.22)], 12), C.rattan, -0.65 + i * 0.65, 0.9, -0.08);
			for (let k = 0; k < 5; k++) sph(0.075, [C.mustard, 0xd9772a, C.moss][i], -0.65 + i * 0.65 + (k % 3 - 1) * 0.1, 1.13 + (k > 2 ? 0.08 : 0), -0.08 + (k % 2 ? 0.07 : -0.07), { w: 8, h: 6 });
		}
		// pisang (batang melengkung)
		const banana = new CatmullRomCurve3([new Vector3(0, 0, 0), new Vector3(0.14, 0.07, 0), new Vector3(0.3, 0.05, 0), new Vector3(0.4, -0.03, 0)]);
		for (let k = 0; k < 4; k++) put('matte', new TubeGeometry(banana, 8, 0.03, 5, false), 0xe6c13a, 0.35, 0.92 + k * 0.045, 0.2 - 0.0, 0, 0.2 * k, 0);
		// lampu tali (bohlam)
		const wire = new CatmullRomCurve3([new Vector3(-1.1, 2.32, 0.6), new Vector3(-0.4, 2.14, 0.6), new Vector3(0.4, 2.14, 0.6), new Vector3(1.1, 2.32, 0.6)]);
		put('matte', new TubeGeometry(wire, 14, 0.008, 4, false), C.ink, 0, 0, 0);
		for (let i = 0; i < 6; i++) {
			const p = wire.getPoint(0.08 + i * 0.168);
			sph(0.045, 0xffe9a8, p.x, p.y - 0.06, p.z, { k: 'glow', w: 6, h: 5 });
		}
	});
	person(3.5, -1.5, 0.0, { shirt: C.mustard, skin: C.skinB, pants: C.maroon, scarf: null });
	shadow(3.5, -0.7, 2.6, 1.6);

	/* ---------- ruang tunggu (pelengkap) ---------- */
	withT(3.9, 0, 3.6, Math.PI / 2 + 0.0, () => {
		box(1.9, 0.38, 0.8, C.moss, 0, 0.1, 0, { r: 0.08, seg: 2 });
		box(1.9, 0.6, 0.22, C.mossDark, 0, 0.1, -0.3, { r: 0.07, seg: 2 });
		box(0.2, 0.5, 0.8, C.mossDark, -0.85, 0.1, 0, { r: 0.07 });
		box(0.2, 0.5, 0.8, C.mossDark, 0.85, 0.1, 0, { r: 0.07 });
		for (const sx of [-0.8, 0.8]) cyl(0.03, 0.025, 0.12, C.woodDark, sx, 0, 0.3, { seg: 6 });
		for (const sx of [-0.4, 0.4]) box(0.5, 0.18, 0.1, [C.terracotta, C.mustard][sx > 0 ? 1 : 0], sx, 0.5, -0.12, { r: 0.05, rx: -0.2 });
	});
	// meja kopi rendah
	cyl(0.32, 0.32, 0.05, C.woodLight, 2.4, 0.38, 3.65, { seg: 18 });
	cyl(0.04, 0.05, 0.38, C.woodDark, 2.4, 0, 3.65, { seg: 6 });
	cyl(0.04, 0.035, 0.08, C.white, 2.5, 0.43, 3.6, { seg: 8 });
	shadow(3.9, 3.6, 1.6, 2.4);
	plant(-4.4, 4.0, 1.4);
	plant(4.55, 1.6, 1.0);
	shadow(0, 0, 0.01, 0.01);

	/* ---------- bantalan area (sorot) ---------- */
	const pads = ZONES.map((z) => {
		const mat = new MeshBasicMaterial({ color: 0xf2c458, transparent: true, opacity: 0, depthWrite: false });
		const m = new Mesh(new PlaneGeometry(z.pad[2], z.pad[3]).rotateX(-Math.PI / 2), mat);
		m.position.set(z.pad[0], 0.028, z.pad[1]);
		m.renderOrder = 2;
		scene.add(m);
		return mat;
	});

	/* ---------- material ---------- */
	function plankTexture() {
		const cv = document.createElement('canvas');
		cv.width = cv.height = 512;
		const g = cv.getContext('2d');
		const rows = 16;
		for (let r = 0; r < rows; r++) {
			const y = (r * 512) / rows;
			const l = 62 + ((r * 37) % 11);
			g.fillStyle = `hsl(33 ${38 + ((r * 13) % 8)}% ${l - 8}%)`;
			g.fillRect(0, y, 512, 512 / rows);
			let x = ((r * 97) % 190) - 60;
			while (x < 512) {
				const w = 150 + ((x * 31 + r * 17) % 120);
				g.fillStyle = `hsl(32 ${36 + ((x + r * 7) % 9)}% ${l - 6 + ((x + r) % 7)}%)`;
				g.fillRect(x, y + 1, w - 2, 512 / rows - 2);
				g.fillStyle = 'rgba(60,35,12,0.6)';
				g.fillRect(x + w - 3, y, 3, 512 / rows);
				x += w;
			}
			g.fillStyle = 'rgba(60,35,12,0.55)';
			g.fillRect(0, y, 512, 3);
		}
		const tex = new CanvasTexture(cv);
		tex.colorSpace = SRGBColorSpace;
		tex.anisotropy = 4;
		return tex;
	}
	function blobTexture() {
		const cv = document.createElement('canvas');
		cv.width = cv.height = 64;
		const g = cv.getContext('2d');
		const grd = g.createRadialGradient(32, 32, 2, 32, 32, 31);
		grd.addColorStop(0, 'rgba(0,0,0,0.55)');
		grd.addColorStop(0.55, 'rgba(0,0,0,0.22)');
		grd.addColorStop(1, 'rgba(0,0,0,0)');
		g.fillStyle = grd;
		g.fillRect(0, 0, 64, 64);
		return new CanvasTexture(cv);
	}

	const plank = plankTexture();
	const matFloor = new MeshStandardMaterial({ map: plank, roughness: 0.62, metalness: 0 });
	const matMatte = new MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.02 });
	const matMetal = new MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.9 });
	const matGlow = new MeshBasicMaterial({ vertexColors: true });
	const matGlass = new MeshPhysicalMaterial({ color: 0xfff7e0, transparent: true, opacity: 0.16, roughness: 0.04, metalness: 0, side: DoubleSide, depthWrite: false });
	const matShadow = new MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false, opacity: 0.8 });

	const floorMesh = new Mesh(floorGeo, matFloor);
	floorMesh.position.y = 0.002;
	scene.add(floorMesh);

	let triangles = 0;
	const meshes = {};
	for (const [kind, mat] of [
		['matte', matMatte],
		['metal', matMetal],
		['glow', matGlow],
		['glass', matGlass],
		['shadow', matShadow]
	]) {
		if (!parts[kind].length) continue;
		const merged = mergeGeometries(parts[kind], false);
		parts[kind].forEach((g) => g.dispose());
		const mesh = new Mesh(merged, mat);
		if (kind === 'shadow') mesh.renderOrder = 1;
		if (kind === 'glass') mesh.renderOrder = 3;
		meshes[kind] = mesh;
		triangles += merged.index ? merged.index.count / 3 : merged.attributes.position.count / 3;
		scene.add(mesh);
	}
	canvas.dataset.triangles = String(Math.round(triangles));

	/* ---------- cahaya ---------- */
	const hemi = new HemisphereLight(0xfff4de, 0xb59a74, 1.1);
	scene.add(hemi);
	const key = new DirectionalLight(0xfff0d2, 2.4);
	key.position.set(7, 11, 5);
	scene.add(key);
	const rim = new DirectionalLight(0xffd9a0, 0.7);
	rim.position.set(-6, 6, 8);
	scene.add(rim);
	const lampA = new PointLight(0xffc774, 0, 9, 1.6);
	lampA.position.set(-2.5, 2.7, -2.9);
	const lampC = new PointLight(0xffc774, 0, 9, 1.6);
	lampC.position.set(0.4, 2.6, 2.3);
	const lampB = new PointLight(0xffc774, 0, 8, 1.6);
	lampB.position.set(-3.4, 2.6, 0.8);
	scene.add(lampA, lampC, lampB);

	let dark = false;
	function lum(hex) {
		const c = new Color(hex);
		return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
	}
	function applyTheme(c) {
		dark = lum(c.page) < 0.1;
		const tint = dark ? 0x8d8070 : 0xffffff;
		matMatte.color.setHex(tint);
		matMetal.color.setHex(dark ? 0xa89a80 : 0xffffff);
		matFloor.color.setHex(dark ? 0x6f6252 : 0xffffff);
		matShadow.opacity = dark ? 0.9 : 0.75;
		hemi.intensity = dark ? 0.55 : 1.15;
		hemi.color.setHex(dark ? 0xf0d9b0 : 0xfff4de);
		key.intensity = dark ? 0.9 : 2.4;
		key.color.setHex(dark ? 0xffe0a8 : 0xfff0d2);
		rim.intensity = dark ? 0.35 : 0.7;
		scene.environmentIntensity = dark ? 0.2 : 0.42;
		renderer.toneMappingExposure = dark ? 1.15 : 1.05;
		const lampI = dark ? 7 : 0;
		lampA.intensity = lampB.intensity = lampC.intensity = lampI;
	}
	applyTheme(colors);

	/* ---------- ukuran & fokus ---------- */
	function applySize(w, h) {
		const v = viewFor(w, h);
		camera.left = v.left;
		camera.right = v.right;
		camera.top = v.top;
		camera.bottom = v.bottom;
		camera.updateProjectionMatrix();
	}
	applySize(width, height);

	let focus = typeof window.dioramaFocus === 'number' ? window.dioramaFocus : -1;
	const target = pads.map(() => 0);
	function draw(time = 0) {
		const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin(time * 2.4);
		pads.forEach((mat, i) => {
			const goal = i === focus ? 0.28 + pulse * 0.17 : 0;
			target[i] += (goal - target[i]) * (reducedMotion ? 1 : 0.18);
			mat.opacity = target[i];
		});
		renderer.render(scene, camera);
	}
	const onFocus = (e) => {
		focus = typeof e.detail === 'number' ? e.detail : -1;
		draw(0);
	};
	window.addEventListener('diorama:focus', onFocus);

	return {
		render(t) {
			draw(t);
		},
		/** Masih perlu bingkai berikutnya? (hanya saat ada area yang menyala atau sedang memudar) */
		busy() {
			return focus >= 0 || target.some((v) => v > 0.004);
		},
		resize(w, h) {
			renderer.setSize(w, h, false);
			applySize(w, h);
		},
		setColors(c) {
			applyTheme(c);
		},
		dispose() {
			window.removeEventListener('diorama:focus', onFocus);
			scene.traverse((o) => {
				if (o.geometry) o.geometry.dispose();
			});
			[matFloor, matMatte, matMetal, matGlow, matGlass, matShadow, ...pads].forEach((m) => m.dispose());
			plank.dispose();
			envTex?.dispose();
			pmrem?.dispose();
			renderer.dispose();
		}
	};
}
