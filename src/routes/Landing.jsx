/** Website Koperasi Lumbung Arta untuk calon anggota. Alur: tur tempat (hero diorama) lalu tarif, pengurus, catatan, lokasi, tanya jawab. */
import SiteNav from './landing/SiteNav.jsx';
import Hero from './landing/Hero.jsx';
import Tour from './landing/Tour.jsx';
import Tarif from './landing/Tarif.jsx';
import Team from './landing/Team.jsx';
import Notes from './landing/Notes.jsx';
import Visit from './landing/Visit.jsx';
import Faq from './landing/Faq.jsx';
import SiteFooter from './landing/SiteFooter.jsx';
import { t } from '../lib/i18n/index.js';

export default function Landing() {
	return (
		<>
			<title>{`${t('brand.full')} · Malang`}</title>
			<a href="#tur" className="sr-only z-[60] rounded-lg bg-gold px-4 py-2 text-gold-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
				{t('a11y.skipToContent')}
			</a>
			<SiteNav />
			<main>
				<Hero />
				<Tour />
				<Tarif />
				<Team />
				<Notes />
				<Visit />
				<Faq />
			</main>
			<SiteFooter />
		</>
	);
}
