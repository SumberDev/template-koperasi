/** <Badge tone="success">{t('status.paid')}</Badge> */
const tones = {
	neutral: 'bg-surface-2 text-muted ring-line',
	primary: 'bg-primary-soft text-primary-soft-fg ring-primary/20',
	accent: 'bg-accent-100 text-accent-900 ring-accent-300/60 dark:bg-accent-900/40 dark:text-accent-200 dark:ring-accent-700/50',
	success: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-500/30',
	warning: 'bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-500/30',
	danger: 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-950/50 dark:text-red-300 dark:ring-red-500/30',
	info: 'bg-stone-100 text-stone-700 ring-stone-500/20 dark:bg-stone-800 dark:text-stone-200 dark:ring-stone-500/30'
};

/** @param {{ tone?: 'neutral'|'primary'|'accent'|'success'|'warning'|'danger'|'info', dot?: boolean, className?: string, children?: import('react').ReactNode }} props */
export default function Badge({ tone = 'neutral', dot = false, className = '', children }) {
	return (
		<span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset ${tones[tone]} ${className}`}>
			{dot && <span className="size-1.5 rounded-full bg-current" aria-hidden="true"></span>}
			{children}
		</span>
	);
}
