/** <Pagination page={page} onPageChange={setPage} total={rows.length} pageSize={10} /> */
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { t } from '../i18n/index.js';

/** @param {{ page?: number, onPageChange?: (p: number) => void, total: number, pageSize?: number, className?: string }} props */
export default function Pagination({ page: pageProp = 1, onPageChange, total, pageSize = 10, className = '' }) {
	const pages = Math.max(1, Math.ceil(total / pageSize));
	const page = Math.min(Math.max(1, pageProp), pages);
	const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
	const to = Math.min(total, page * pageSize);

	/** Nomor halaman ringkas: 1 … 4 5 6 … 12 */
	const items = [];
	for (let p = 1; p <= pages; p++) {
		if (p === 1 || p === pages || Math.abs(p - page) <= 1) items.push(p);
		else if (items[items.length - 1] !== '…') items.push('…');
	}
	const go = (p) => onPageChange?.(Math.min(pages, Math.max(1, p)));

	return (
		<nav className={`flex flex-wrap items-center justify-between gap-3 ${className}`} aria-label={t('table.pagination')}>
			<p className="text-sm text-muted">{t('table.showing', { from, to, total })}</p>
			<div className="flex items-center gap-1">
				<button
					type="button"
					className="grid size-8 place-items-center rounded-lg border border-line text-fg hover:bg-surface-2 disabled:opacity-40"
					disabled={page <= 1}
					aria-label={t('table.prev')}
					onClick={() => go(page - 1)}
				>
					<ChevronLeft className="size-4" aria-hidden="true" />
				</button>
				{items.map((item, i) =>
					item === '…' ? (
						<span key={`gap-${i}`} className="hidden px-1 text-sm text-muted sm:inline">
							{'…'}
						</span>
					) : (
						<button
							key={item}
							type="button"
							className={`hidden h-8 min-w-8 rounded-lg px-2 text-sm font-medium tabular-nums sm:inline-block ${
								item === page ? 'bg-primary text-primary-fg' : 'text-fg hover:bg-surface-2'
							}`}
							aria-current={item === page ? 'page' : undefined}
							onClick={() => go(item)}
						>
							{item}
						</button>
					)
				)}
				<span className="px-2 text-sm text-muted tabular-nums sm:hidden">
					{page} / {pages}
				</span>
				<button
					type="button"
					className="grid size-8 place-items-center rounded-lg border border-line text-fg hover:bg-surface-2 disabled:opacity-40"
					disabled={page >= pages}
					aria-label={t('table.next')}
					onClick={() => go(page + 1)}
				>
					<ChevronRight className="size-4" aria-hidden="true" />
				</button>
			</div>
		</nav>
	);
}
