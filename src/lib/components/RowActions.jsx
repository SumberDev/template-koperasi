import { Pencil, Trash2 } from 'lucide-react';
import Button from './Button.jsx';
import { t } from '../i18n/index.js';

/** Tombol ubah + hapus di ujung baris tabel. */
export default function RowActions({ onEdit, onDelete, extra = null }) {
	return (
		<div className="inline-flex gap-0.5">
			{extra}
			{onEdit && (
				<Button variant="ghost" size="icon" className="size-9" aria-label={t('action.edit')} title={t('action.edit')} onClick={onEdit}>
					<Pencil className="size-4" aria-hidden="true" />
				</Button>
			)}
			{onDelete && (
				<Button variant="ghost" size="icon" className="size-9 text-red-700 dark:text-red-400" aria-label={t('action.delete')} title={t('action.delete')} onClick={onDelete}>
					<Trash2 className="size-4" aria-hidden="true" />
				</Button>
			)}
		</div>
	);
}
