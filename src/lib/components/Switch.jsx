/** Saklar on/off. <Switch checked={on} onCheckedChange={setOn} label={teks} description={ket} /> */
import { useId } from 'react';

/** @param {{ checked?: boolean, onCheckedChange?: (v: boolean) => void, label: string, description?: string, id?: string, className?: string, [key: string]: any }} props */
export default function Switch({ checked = false, onCheckedChange, label, description, id: idProp, className = '', ...rest }) {
	const uid = useId();
	const id = idProp ?? uid;
	return (
		<div className={`flex items-start justify-between gap-4 ${className}`}>
			<div className="min-w-0">
				<label htmlFor={id} className="text-sm font-medium text-fg">
					{label}
				</label>
				{description && <p className="text-xs text-muted">{description}</p>}
			</div>
			<button
				id={id}
				type="button"
				role="switch"
				aria-checked={checked}
				onClick={() => onCheckedChange?.(!checked)}
				className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition after:absolute after:-inset-2 after:content-[''] ${checked ? 'bg-primary' : 'bg-line'}`}
				{...rest}
			>
				<span className={`inline-block size-5 rounded-full bg-white shadow transition ${checked ? 'translate-x-5.5' : 'translate-x-0.5'}`}></span>
			</button>
		</div>
	);
}
