/** Wadah notifikasi. Sudah dipasang sekali di src/App.jsx. Pakai `toast` dari src/lib/stores/toast.js. */
import { CircleCheck, CircleAlert, Info, TriangleAlert, X } from 'lucide-react';
import { toast, useToasts } from '../stores/toast.js';
import { t } from '../i18n/index.js';

const icons = { success: CircleCheck, error: CircleAlert, info: Info, warning: TriangleAlert };
const colors = {
	success: 'text-emerald-600 dark:text-emerald-400',
	error: 'text-red-600 dark:text-red-400',
	info: 'text-muted',
	warning: 'text-amber-600 dark:text-amber-400'
};

export default function Toaster() {
	const items = useToasts();
	return (
		<div className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex flex-col items-center gap-2 p-4 sm:items-end" role="region" aria-label={t('a11y.notifications')}>
			{items.map((item) => {
				const Icon = icons[item.tone];
				return (
					<div
						key={item.id}
						className="sd-toast-in pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-line bg-surface p-3.5 text-sm text-fg shadow-lg"
						role={item.tone === 'error' ? 'alert' : 'status'}
					>
						<Icon className={`mt-0.5 size-[18px] shrink-0 ${colors[item.tone]}`} aria-hidden="true" />
						<p className="min-w-0 flex-1">{item.message}</p>
						<button
							type="button"
							className="-m-1 grid size-7 shrink-0 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-fg"
							aria-label={t('action.close')}
							onClick={() => toast.dismiss(item.id)}
						>
							<X className="size-3.5" aria-hidden="true" />
						</button>
					</div>
				);
			})}
		</div>
	);
}
