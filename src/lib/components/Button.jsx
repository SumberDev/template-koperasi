/**
 * Tombol serbaguna. Dengan `href` dirender sebagai link (pakai link() untuk href internal).
 * <Button variant="primary" size="md" onClick={...}>{t('action.save')}</Button>
 * <Button href={link('/login')} variant="secondary">...</Button>
 */
import { LoaderCircle } from 'lucide-react';
import AppLink from './AppLink.jsx';

const variants = {
	primary: 'bg-gold text-gold-fg shadow-[0_1px_0_oklch(1_0_0/0.35)_inset,0_6px_16px_-8px_oklch(0.5_0.1_80/0.6)] hover:brightness-105 active:brightness-95',
	accent: 'bg-accent text-accent-fg shadow-sm hover:brightness-105 active:brightness-95',
	secondary: 'bg-surface-2 text-fg hover:bg-line/70',
	outline: 'border border-primary/40 bg-transparent text-fg hover:bg-primary-soft',
	ghost: 'text-fg hover:bg-surface-2',
	danger: 'bg-red-700 text-white shadow-sm hover:bg-red-800 dark:bg-red-500 dark:text-red-950 dark:hover:bg-red-400'
};
const sizes = {
	sm: 'h-9 gap-1.5 rounded-[10px] px-3 text-sm',
	md: 'h-11 gap-2 rounded-[10px] px-4 text-sm',
	lg: 'h-12 gap-2 rounded-[10px] px-6 text-base',
	icon: 'size-10 rounded-[10px]'
};

/**
 * @param {{ variant?: 'primary'|'secondary'|'ghost'|'accent'|'danger'|'outline', size?: 'sm'|'md'|'lg'|'icon', href?: string, type?: 'button'|'submit'|'reset', loading?: boolean, disabled?: boolean, block?: boolean, className?: string, children?: import('react').ReactNode, [key: string]: any }} props
 */
export default function Button({
	variant = 'primary',
	size = 'md',
	href,
	type = 'button',
	loading = false,
	disabled = false,
	block = false,
	className = '',
	children,
	...rest
}) {
	// Kelas `hidden` dari pemanggil (mis. "hidden sm:inline-flex") harus menang atas display bawaan.
	const display = /(^|\s)hidden(\s|$)/.test(className) ? '' : 'inline-flex';
	const classes = [
		display,
		'shrink-0 items-center justify-center font-semibold whitespace-nowrap transition select-none',
		'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
		variants[variant],
		sizes[size],
		block ? 'w-full' : '',
		className
	].join(' ');

	if (href) {
		return (
			<AppLink href={href} className={classes} aria-disabled={disabled || undefined} {...rest}>
				{children}
			</AppLink>
		);
	}
	return (
		<button type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
			{loading && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
			{children}
		</button>
	);
}
