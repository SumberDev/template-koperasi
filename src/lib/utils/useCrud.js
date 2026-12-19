import { useState } from 'react';
import { toast } from '../stores/toast.js';
import { t } from '../i18n/index.js';

/**
 * Pola tambah/ubah/hapus untuk halaman manajemen (data di memori, tanpa backend).
 * @param {{ initial: any[], empty: () => any, validate: (form: any) => Record<string, string>, build: (form: any, id: string | null) => any }} opts
 */
export function useCrud({ initial, empty, validate, build }) {
	const [rows, setRows] = useState(initial);
	const [open, setOpen] = useState(false);
	const [editingId, setEditingId] = useState(/** @type {string | null} */ (null));
	const [form, setForm] = useState(empty);
	const [errors, setErrors] = useState(/** @type {Record<string, string>} */ ({}));
	const [deleting, setDeleting] = useState(/** @type {{ id: string, label: string } | null} */ (null));

	const field = (key) => ({ value: form[key], onChange: (e) => setForm((f) => ({ ...f, [key]: e.target.value })) });

	return {
		rows,
		setRows,
		open,
		editingId,
		form,
		errors,
		field,
		setForm,
		deleting,
		openNew() {
			setEditingId(null);
			setForm(empty());
			setErrors({});
			setOpen(true);
		},
		openEdit(row, toForm) {
			setEditingId(row.id);
			setForm(toForm(row));
			setErrors({});
			setOpen(true);
		},
		close: () => setOpen(false),
		save(e) {
			e.preventDefault();
			const errs = validate(form);
			setErrors(errs);
			if (Object.keys(errs).length) return;
			const row = build(form, editingId);
			if (editingId) {
				setRows((list) => list.map((r) => (r.id === editingId ? { ...r, ...row } : r)));
				toast.success(t('toast.updated'));
			} else {
				setRows((list) => [row, ...list]);
				toast.success(t('toast.created'));
			}
			setOpen(false);
		},
		askDelete: (row, label) => setDeleting({ id: row.id, label }),
		cancelDelete: () => setDeleting(null),
		confirmDelete() {
			setRows((list) => list.filter((r) => r.id !== deleting?.id));
			setDeleting(null);
			toast.success(t('toast.deleted'));
		}
	};
}

/** Validasi umum. */
export const required = (v) => (String(v ?? '').trim().length < 2 ? t('validation.required') : '');
export const positive = (v) => (!(Number(v) > 0) ? t('validation.positive') : '');
export const phoneOk = (v) => (/^08\d{2}[-\s]?\d{3,4}[-\s]?\d{3,4}$/.test(String(v).trim()) ? '' : t('validation.phone'));
