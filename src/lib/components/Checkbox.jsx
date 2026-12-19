/** <Checkbox checked={remember} onChange={(e) => setRemember(e.target.checked)} label={teks} /> : label boleh diganti children. */
import { useId } from 'react';

/** @param {{ checked?: boolean, label?: string, id?: string, className?: string, children?: import('react').ReactNode, [key: string]: any }} props */
export default function Checkbox({ label, id: idProp, className = '', children, ...rest }) {
	const uid = useId();
	const id = idProp ?? uid;
	return (
		<label htmlFor={id} className={`inline-flex cursor-pointer items-start gap-2.5 text-sm text-fg ${className}`}>
			<input id={id} type="checkbox" className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-line accent-[var(--primary)]" {...rest} />
			<span>{children ?? label}</span>
		</label>
	);
}
