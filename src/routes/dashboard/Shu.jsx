/** Perhitungan SHU: komponen per anggota (jasa simpanan dan jasa pinjaman) + simulasi pembagian. */
import { useState } from 'react';
import { SlidersHorizontal, Printer } from 'lucide-react';
import PageHeader from '../../lib/components/PageHeader.jsx';
import Card from '../../lib/components/Card.jsx';
import DataTable from '../../lib/components/DataTable.jsx';
import Button from '../../lib/components/Button.jsx';
import Modal from '../../lib/components/Modal.jsx';
import Input from '../../lib/components/Input.jsx';
import { Strip, Cell, StackBar } from '../../lib/components/Strip.jsx';
import HBars from '../../lib/charts/HBars.jsx';
import { SHU_DEFAULT, hitungShu } from '../../lib/data/koperasi.js';
import { toast } from '../../lib/stores/toast.js';
import { formatRupiah, formatRupiahShort } from '../../lib/utils/format.js';
import { i18n, t } from '../../lib/i18n/index.js';

const KEYS = ['cadangan', 'jasaSimpanan', 'jasaPinjaman', 'lain'];

export default function Shu() {
	const [params, setParams] = useState(SHU_DEFAULT);
	const [open, setOpen] = useState(false);
	const [form, setForm] = useState({ pool: String(SHU_DEFAULT.pool), cadangan: '30', jasaSimpanan: '35', jasaPinjaman: '25', lain: '10' });
	const [error, setError] = useState('');
	const rows = hitungShu(params);
	const total = rows.reduce((s, r) => s + r.total, 0);
	const top = [...rows].sort((a, b) => b.total - a.total).slice(0, 4).map((r) => ({ label: r.name, value: r.total }));
	const colors = ['var(--c5)', 'var(--c1)', 'var(--c2)', 'var(--c4)'];

	function openModal() {
		setForm({ pool: String(params.pool), cadangan: String(params.cadangan), jasaSimpanan: String(params.jasaSimpanan), jasaPinjaman: String(params.jasaPinjaman), lain: String(params.lain) });
		setError('');
		setOpen(true);
	}
	function save(e) {
		e.preventDefault();
		const sum = KEYS.reduce((s, k) => s + Number(form[k] || 0), 0);
		if (!(Number(form.pool) > 0)) return setError(t('validation.positive'));
		if (sum !== 100) return setError(t('validation.percent'));
		setParams({ pool: Number(form.pool), ...Object.fromEntries(KEYS.map((k) => [k, Number(form[k])])) });
		setOpen(false);
		toast.success(t('toast.updated'));
	}
	const columns = [
		{ key: 'id', label: t('anggota.col.id'), sortable: true, hideBelow: 'lg' },
		{ key: 'name', label: t('anggota.col.name'), sortable: true, className: 'min-w-44' },
		{ key: 'simpanan', label: t('shu.col.simpanan'), sortable: true, align: 'right', hideBelow: 'lg', className: 'whitespace-nowrap' },
		{ key: 'bunga', label: t('shu.col.bunga'), sortable: true, align: 'right', hideBelow: 'lg', className: 'whitespace-nowrap' },
		{ key: 'jasaSimpanan', label: t('shu.col.jasaSimpanan'), sortable: true, align: 'right', hideBelow: 'md', className: 'whitespace-nowrap' },
		{ key: 'jasaPinjaman', label: t('shu.col.jasaPinjaman'), sortable: true, align: 'right', hideBelow: 'md', className: 'whitespace-nowrap' },
		{ key: 'total', label: t('shu.col.total'), sortable: true, align: 'right', className: 'whitespace-nowrap' }
	];
	const cell = (row, col) => (col.key === 'id' ? <span className="font-mono text-xs font-semibold">{row.id}</span> : col.key === 'name' ? <span className="font-medium text-fg">{row.name}</span> : col.key === 'total' ? <span className="font-semibold text-fg tabular-nums">{formatRupiah(row.total)}</span> : <span className="text-muted tabular-nums">{formatRupiah(row[col.key])}</span>);

	return (
		<>
			<title>{`${t('nav.shu')} · ${t('brand.name')}`}</title>
			<PageHeader
				actions={
					<>
						<Button variant="outline" onClick={() => toast.info(t('toast.exportStarted'))}>
							<Printer className="size-4" aria-hidden="true" />
							{t('action.print')}
						</Button>
						<Button data-testid="open-modal" onClick={openModal}>
							<SlidersHorizontal className="size-4" aria-hidden="true" />
							{t('shu.params')}
						</Button>
					</>
				}
			/>
			<Strip>
				<Cell label={t('strip.split')}>
					<p className="font-display text-2xl font-semibold text-fg tabular-nums">{formatRupiah(params.pool)}</p>
					<div className="mt-2">
						<StackBar ariaLabel={t('strip.split')} data={KEYS.map((k, i) => ({ label: t(`shu.part.${k}`), value: params[k], color: colors[i] }))} />
					</div>
				</Cell>
				<Cell label={t('strip.paidOut')}>
					<p className="font-display text-3xl font-semibold text-primary tabular-nums">{formatRupiah(total)}</p>
					<p className="mt-1 text-xs text-muted tabular-nums">
						{rows.length} {t('strip.members')}, {t('strip.avgOf')} {formatRupiah(Math.round(total / rows.length / 100) * 100)}
					</p>
				</Cell>
				<Cell label={t('strip.topShu')}>
					<HBars data={top} format={(v) => formatRupiahShort(v, i18n.intl)} />
				</Cell>
			</Strip>
			<Card padded={false}>
				<div className="p-5">
					<DataTable rows={rows} columns={columns} searchKeys={['id', 'name', 'wilayah']} searchPlaceholder={t('shu.search')} cell={cell} />
				</div>
			</Card>

			<Modal
				open={open}
				onClose={() => setOpen(false)}
				title={t('shu.params')}
				footer={
					<>
						<Button variant="outline" onClick={() => setOpen(false)}>
							{t('action.cancel')}
						</Button>
						<Button type="submit" form="shu-form">
							{t('action.save')}
						</Button>
					</>
				}
			>
				<form id="shu-form" className="grid grid-cols-1 gap-4" onSubmit={save} noValidate>
					<Input label={t('shu.pool')} type="number" min="0" step="1000000" value={form.pool} onChange={(e) => setForm((f) => ({ ...f, pool: e.target.value }))} />
					<div className="grid grid-cols-2 gap-4">
						{KEYS.map((k) => (
							<Input key={k} label={`${t(`shu.part.${k}`)} (%)`} type="number" min="0" max="100" value={form[k]} onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} />
						))}
					</div>
					{error && (
						<p className="text-sm text-red-700 dark:text-red-400" role="alert">
							{error}
						</p>
					)}
				</form>
			</Modal>
		</>
	);
}
