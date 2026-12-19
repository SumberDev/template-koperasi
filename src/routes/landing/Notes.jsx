/** Catatan anggota: satu kutipan besar, pilih lewat daftar nama. */
import { useState } from 'react';
import { t, tm } from '../../lib/i18n/index.js';

export default function Notes() {
	const items = tm('landing.notes.items');
	const [i, setI] = useState(0);
	const cur = items[i];
	return (
		<section id="catatan" className="scroll-mt-16 border-y border-line bg-surface-2/50 py-16 sm:py-24">
			<div className="mx-auto max-w-[80rem] px-4 sm:px-6">
				<h2 className="font-display text-4xl font-semibold text-fg sm:text-5xl">{t('landing.notes.title')}</h2>
				<div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]">
					<div role="tablist" aria-label={t('landing.notes.pick')} className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
						{items.map((n, k) => (
							<button
								key={n.name}
								role="tab"
								aria-selected={i === k}
								aria-controls="note-panel"
								id={`note-${k}`}
								tabIndex={i === k ? 0 : -1}
								onClick={() => setI(k)}
								onKeyDown={(e) => {
									if (e.key === 'ArrowDown' || e.key === 'ArrowRight') setI((i + 1) % items.length);
									if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') setI((i + items.length - 1) % items.length);
								}}
								className={`min-h-12 shrink-0 rounded-[10px] border px-4 py-2 text-left transition ${i === k ? 'border-gold bg-surface shadow-[var(--shadow-card)]' : 'border-line text-muted hover:bg-surface'}`}
							>
								<span className={`block font-display text-xl leading-tight font-semibold ${i === k ? 'text-fg' : ''}`}>{n.name}</span>
								<span className="hidden text-xs lg:block">{n.who}</span>
							</button>
						))}
					</div>
					<figure id="note-panel" role="tabpanel" aria-labelledby={`note-${i}`} className="relative rounded-[10px] border border-primary/30 bg-surface p-6 sm:p-10">
						<span className="absolute -top-5 left-6 font-display text-8xl leading-none text-gold select-none" aria-hidden="true">
							{'“'}
						</span>
						<blockquote className="pt-6 font-display text-2xl leading-snug text-fg sm:text-[2rem] sm:leading-[1.25]">{cur.quote}</blockquote>
						<figcaption className="mt-6 flex flex-wrap items-baseline gap-x-3 border-t border-dotted border-line pt-4">
							<span className="font-semibold text-fg">{cur.name}</span>
							<span className="text-sm text-muted">{cur.who}</span>
						</figcaption>
					</figure>
				</div>
			</div>
		</section>
	);
}
