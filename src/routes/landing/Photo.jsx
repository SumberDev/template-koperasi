/** Foto area dengan srcset, ukuran asli, dan perlakuan tema gelap. */
import { asset } from '../../lib/utils/paths.js';

export const PHOTOS = [
	{ id: 'A', file: 'foto-09', w: 850, h: 1280, w800: 531, pos: '50% 46%' },
	{ id: 'B', file: 'foto-04', w: 1280, h: 758, w800: 800, pos: '50% 50%', zoom: 2.3, origin: '73% 78%' },
	{ id: 'C', file: 'foto-05', w: 1280, h: 874, w800: 800, pos: '50% 40%' },
	{ id: 'D', file: 'foto-10', w: 956, h: 1280, w800: 597, pos: '50% 25%' },
	{ id: 'E', file: 'foto-08', w: 1280, h: 848, w800: 800, pos: '50% 50%' }
];

/** @param {{ index: number, alt: string, sizes: string, className?: string, eager?: boolean, pos?: string }} props */
export default function Photo({ index, alt, sizes, className = '', eager = false, pos }) {
	const p = PHOTOS[index];
	const base = asset(`/photos/${p.file}`);
	return (
		<img
			src={`${base}.webp`}
			srcSet={`${base}-800.webp ${p.w800}w, ${base}.webp ${p.w}w`}
			sizes={sizes}
			width={p.w}
			height={p.h}
			alt={alt}
			loading={eager ? 'eager' : 'lazy'}
			decoding="async"
			style={{ objectPosition: pos ?? p.pos, ...(p.zoom ? { transform: `scale(${p.zoom})`, transformOrigin: p.origin } : null) }}
			className={`photo-tone block size-full object-cover ${className}`}
		/>
	);
}
