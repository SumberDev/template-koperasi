/**
 * Geometri tampilan diorama (TANPA import three) dipakai bersama oleh scene 3D, penanda HTML, dan fallback SVG.
 * Kamera ortografis isometrik: posisi tetap, bingkai (frustum) bergantung ukuran kanvas.
 */

export const CAM = { pos: [10, 8.2, 10], target: [0, 1.5, 0] };

/** Area tur A-E: titik penanda (dunia), bantalan lantai (pusat x,z + ukuran). */
export const ZONES = [
	{ id: 'A', mark: [-2.5, 2.35, -3.4], pad: [-2.5, -3.4, 4.6, 2.8] },
	{ id: 'B', mark: [-3.7, 2.15, 0.8], pad: [-3.7, 0.8, 2.8, 3.1] },
	{ id: 'C', mark: [0.4, 1.9, 2.7], pad: [0.4, 2.7, 3.6, 2.6] },
	{ id: 'D', mark: [2.9, 2.75, -4.1], pad: [2.9, -3.9, 3.9, 1.9] },
	{ id: 'E', mark: [3.5, 2.75, -0.7], pad: [3.5, -0.7, 2.8, 2.6] }
];

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => {
	const l = Math.hypot(a[0], a[1], a[2]) || 1;
	return [a[0] / l, a[1] / l, a[2] / l];
};
const fwd = norm(sub(CAM.target, CAM.pos));
const right = norm(cross(fwd, [0, 1, 0]));
const up = cross(right, fwd);

/** Bingkai ortografis (satuan dunia) untuk kanvas w x h. Desktop menggeser diorama ke kanan supaya kolom teks bebas. */
export function viewFor(w, h) {
	const aspect = w / Math.max(1, h);
	const desktop = w >= 1024;
	const fx = desktop ? 0.69 : 0.5;
	const minW = desktop ? 26.5 : 17.2;
	const minH = desktop ? 12.4 : 12.6;
	const vw = Math.max(minW, minH * aspect);
	const vh = vw / aspect;
	return { left: -vw * fx, right: vw * (1 - fx), top: vh / 2, bottom: -vh / 2 };
}

/** Titik dunia -> piksel di kanvas w x h. */
export function project(p, w, h) {
	const v = viewFor(w, h);
	const d = sub(p, CAM.target);
	const sx = dot(d, right);
	const sy = dot(d, up);
	return [((sx - v.left) / (v.right - v.left)) * w, ((v.top - sy) / (v.top - v.bottom)) * h];
}
