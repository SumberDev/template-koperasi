/** Halaman 404 (rute "*"). Server statis melayani 200.html untuk alamat tak dikenal, lalu React Router merender ini. */
import Button from '../lib/components/Button.jsx';
import { t } from '../lib/i18n/index.js';
import { link } from '../lib/utils/paths.js';

export default function NotFound() {
	return (
		<main className="grid min-h-dvh place-items-center px-6 py-16 text-center">
			<title>{`${t('error.title')} · ${t('brand.name')}`}</title>
			<div className="max-w-md">
				<p className="font-display text-7xl font-semibold text-primary">{t('error.notFound')}</p>
				<h1 className="mt-4 font-display text-3xl font-semibold text-fg">{t('error.title')}</h1>
				<p className="mt-2 text-muted">{t('error.description')}</p>
				<div className="mt-8 flex flex-wrap justify-center gap-3">
					<Button href={link('/')}>{t('error.home')}</Button>
					<Button href={link('/dashboard')} variant="outline">
						{t('nav.dashboard')}
					</Button>
				</div>
			</div>
		</main>
	);
}
