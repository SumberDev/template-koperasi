/** Baris atas halaman dashboard: breadcrumb di kiri, aksi di kanan. Judul halaman ada di topbar. */
import Breadcrumb from '../layout/Breadcrumb.jsx';

/** @param {{ actions?: import('react').ReactNode }} props */
export default function PageHeader({ actions }) {
	return (
		<div className="mb-5 flex flex-wrap items-center justify-between gap-3">
			<Breadcrumb className="max-w-full shrink-0 sm:flex-1" />
			{actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
		</div>
	);
}
