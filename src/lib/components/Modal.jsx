/**
 * Modal berbasis <dialog> native (fokus terkunci, Esc menutup, lapisan atas, klik latar menutup, scroll halaman dikunci).
 * <Modal open={open} onClose={() => setOpen(false)} title={judul} footer={<Button ...>Simpan</Button>}>
 *   isi form
 * </Modal>
 */
import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { t } from '../i18n/index.js';

const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' };
let locks = 0;

/** @param {{ open?: boolean, onClose?: () => void, title: string, description?: string, size?: 'sm'|'md'|'lg', children?: import('react').ReactNode, footer?: import('react').ReactNode }} props */
export default function Modal({ open = false, onClose, title, description, size = 'md', children, footer }) {
	/** @type {import('react').RefObject<HTMLDialogElement | null>} */
	const ref = useRef(null);
	const titleId = useId();
	const onCloseRef = useRef(onClose);
	useEffect(() => {
		onCloseRef.current = onClose;
	});

	useEffect(() => {
		const dialog = ref.current;
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		else if (!open && dialog.open) dialog.close();
		if (!open) return;
		// Kunci scroll halaman selama modal terbuka.
		const root = document.documentElement;
		if (locks++ === 0) root.style.overflow = 'hidden';
		return () => {
			if (--locks === 0) root.style.overflow = '';
		};
	}, [open]);

	// Tutup bila komponen dilepas saat masih terbuka (mis. pindah halaman).
	useEffect(() => {
		const dialog = ref.current;
		return () => {
			if (dialog?.open) dialog.close();
		};
	}, []);

	return (
		<dialog
			ref={ref}
			aria-labelledby={titleId}
			className={`m-auto w-[calc(100%-2rem)] ${widths[size]} rounded-[10px] border border-primary/30 bg-surface p-0 text-fg shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-[2px]`}
			onClose={() => onCloseRef.current?.()}
			onClick={(e) => {
				if (e.target === ref.current) onCloseRef.current?.();
			}}
		>
			{open && (
				<div className="flex max-h-[85dvh] flex-col">
					<header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
						<div className="min-w-0">
							<h2 id={titleId} className="font-display text-xl font-semibold">
								{title}
							</h2>
							{description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
						</div>
						<button
							type="button"
							className="-mr-1 grid size-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg"
							aria-label={t('action.close')}
							onClick={() => onCloseRef.current?.()}
						>
							<X className="size-4" aria-hidden="true" />
						</button>
					</header>
					<div className="overflow-y-auto px-5 py-4">{children}</div>
					{footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3">{footer}</footer>}
				</div>
			)}
		</dialog>
	);
}
