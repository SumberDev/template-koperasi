/**
 * <Select label={teks} value={status} onChange={(e) => setStatus(e.target.value)} options={[{ value: 'paid', label: teks }]} />
 */
import { useId } from 'react';
import { ChevronDown } from 'lucide-react';

/** @param {{ label?: string, value?: any, options?: { value: any, label: string }[], id?: string, hint?: string, error?: string, className?: string, [key: string]: any }} props */
export default function Select({ label, options = [], id: idProp, hint, error, className = '', ...rest }) {
	const uid = useId();
	const id = idProp ?? uid;
	return (
		<div className={`flex flex-col gap-1.5 ${className}`}>
			{label && (
				<label htmlFor={id} className="text-sm font-medium text-fg">
					{label}
				</label>
			)}
			<div className="relative">
				<select
					id={id}
					aria-invalid={error ? 'true' : undefined}
					className={`h-11 w-full min-w-0 appearance-none rounded-[10px] border bg-surface pr-9 pl-3 text-sm text-fg transition outline-none focus:border-primary focus:ring-4 focus:ring-primary/15 ${
						error ? 'border-red-500' : 'border-line'
					}`}
					{...rest}
				>
					{options.map((opt) => (
						<option key={opt.value} value={opt.value}>
							{opt.label}
						</option>
					))}
				</select>
				<ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
			</div>
			{error ? <p className="text-xs text-red-600 dark:text-red-400">{error}</p> : hint ? <p className="text-xs text-muted">{hint}</p> : null}
		</div>
	);
}
