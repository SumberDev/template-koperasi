import { useState } from 'react';
import { Plus } from 'lucide-react';
import { t, tm } from '../../lib/i18n/index.js';

export default function Faq() {
	const items = tm('landing.faq.items');
	const [open, setOpen] = useState(0);
	return (
		<section id="tanya" className="mx-auto max-w-[72rem] scroll-mt-16 px-4 pb-16 sm:px-6 sm:pb-24">
			<div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
				<h2 className="font-display text-4xl leading-[1.05] font-semibold text-fg sm:text-5xl">{t('landing.faq.title')}</h2>
				<ul className="border-t border-line">
					{items.map((it, i) => {
						const on = open === i;
						return (
							<li key={it.q} className="border-b border-line">
								<h3>
									<button type="button" id={`faq-q-${i}`} aria-expanded={on} aria-controls={`faq-a-${i}`} onClick={() => setOpen(on ? -1 : i)} className="flex min-h-14 w-full items-center justify-between gap-4 py-3 text-left">
										<span className="font-display text-xl font-semibold text-fg sm:text-2xl">{it.q}</span>
										<Plus className={`size-5 shrink-0 text-primary transition-transform ${on ? 'rotate-45' : ''}`} aria-hidden="true" />
									</button>
								</h3>
								<div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} hidden={!on}>
									<p className="pb-4 text-base leading-relaxed text-muted">{it.a}</p>
								</div>
							</li>
						);
					})}
				</ul>
			</div>
		</section>
	);
}
