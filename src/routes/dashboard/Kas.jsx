/** Kas & jurnal: masuk/keluar, akun, saldo berjalan. */
import { useState } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '../../lib/components/PageHeader.jsx';
import Card from '../../lib/components/Card.jsx';
import DataTable from '../../lib/components/DataTable.jsx';
import Badge from '../../lib/components/Badge.jsx';
import Button from '../../lib/components/Button.jsx';
import Modal from '../../lib/components/Modal.jsx';
import Input from '../../lib/components/Input.jsx';
import Select from '../../lib/components/Select.jsx';
import RowActions from '../../lib/components/RowActions.jsx';
import ConfirmDelete from '../../lib/components/ConfirmDelete.jsx';
import { Strip, Cell } from '../../lib/components/Strip.jsx';
import Sparkline from '../../lib/charts/Sparkline.jsx';
import DonutChart from '../../lib/charts/DonutChart.jsx';
import { KAS, AKUN, SPARKS } from '../../lib/data/koperasi.js';
import { REF_DATE, code } from '../../lib/data/dummy.js';
import { useCrud, required, positive } from '../../lib/utils/useCrud.js';
import { formatDate, formatRupiah, formatRupiahShort } from '../../lib/utils/format.js';
import { i18n, t } from '../../lib/i18n/index.js';

let nextNo = KAS.length + 1;
const empty = () => ({ uraian: '', akun: 'kas_loket', arah: 'in', jumlah: '' });

export default function Kas() {
	const crud = useCrud({
		initial: KAS,
		empty,
		validate: (f) => ({ ...(required(f.uraian) && { uraian: required(f.uraian) }), ...(positive(f.jumlah) && { jumlah: positive(f.jumlah) }) }),
		build: (f, id) => ({ ...(id ? {} : { id: code(nextNo++, 'JRN', 4), date: REF_DATE.toISOString(), saldo: 0 }), uraian: f.uraian.trim(), akun: f.akun, arah: f.arah, jumlah: Number(f.jumlah) })
	});
	const [arah, setArah] = useState('all');
	const [akun, setAkun] = useState('all');
	const rows = crud.rows.filter((r) => (arah === 'all' || r.arah === arah) && (akun === 'all' || r.akun === akun));
	const masuk = crud.rows.filter((r) => r.arah === 'in').reduce((s, r) => s + r.jumlah, 0);
	const keluar = crud.rows.filter((r) => r.arah === 'out').reduce((s, r) => s + r.jumlah, 0);
	const saldo = 214500000 + (crud.rows.length - KAS.length) * 0;
	const byAkun = AKUN.slice(0, 5).map((a) => ({ label: t(`akun.${a}`), value: crud.rows.filter((r) => r.akun === a).reduce((s, r) => s + r.jumlah, 0) })).filter((d) => d.value > 0);

	const columns = [
		{ key: 'date', label: t('kas.col.date'), sortable: true },
		{ key: 'uraian', label: t('kas.col.uraian'), sortable: true, className: 'min-w-44' },
		{ key: 'akun', label: t('kas.col.akun'), sortable: true, hideBelow: 'lg' },
		{ key: 'arah', label: t('kas.col.arah'), hideBelow: 'sm' },
		{ key: 'jumlah', label: t('kas.col.jumlah'), sortable: true, align: 'right', className: 'whitespace-nowrap' },
		{ key: 'saldo', label: t('kas.col.saldo'), align: 'right', hideBelow: 'md', className: 'whitespace-nowrap' }
	];
	function cell(row, col) {
		switch (col.key) {
			case 'date':
				return (
					<>
						<span className="block text-fg">{formatDate(row.date, 'medium', i18n.intl)}</span>
						<span className="block font-mono text-xs text-muted">{row.id}</span>
					</>
				);
			case 'uraian':
				return <span className="font-medium text-fg">{row.uraian}</span>;
			case 'akun':
				return <span className="text-muted">{t(`akun.${row.akun}`)}</span>;
			case 'arah':
				return (
					<Badge tone={row.arah === 'in' ? 'success' : 'danger'} dot>
						{t(`arah.${row.arah}`)}
					</Badge>
				);
			case 'jumlah':
				return (
					<span className={`font-semibold tabular-nums ${row.arah === 'in' ? 'text-fg' : 'text-[var(--bad)]'}`}>
						{row.arah === 'in' ? '+' : '-'}
						{formatRupiah(row.jumlah)}
					</span>
				);
			case 'saldo':
				return <span className="text-muted tabular-nums">{row.saldo ? formatRupiah(row.saldo) : t('kas.pending')}</span>;
			default:
				return row[col.key];
		}
	}

	return (
		<>
			<title>{`${t('nav.kas')} · ${t('brand.name')}`}</title>
			<PageHeader
				actions={
					<Button data-testid="open-modal" onClick={crud.openNew}>
						<Plus className="size-4" aria-hidden="true" />
						{t('kas.add')}
					</Button>
				}
			/>
			<Strip>
				<Cell label={t('strip.balance')}>
					<div className="flex items-end justify-between gap-3">
						<p className="font-display text-3xl font-semibold text-fg tabular-nums">{formatRupiah(saldo)}</p>
						<Sparkline data={SPARKS.saldoKas} className="h-9 w-24 shrink-0" ariaLabel={t('strip.balance')} />
					</div>
				</Cell>
				<Cell label={t('strip.flow')}>
					<div className="grid grid-cols-2 gap-3">
						<div>
							<p className="text-xs text-muted">{t('strip.in')}</p>
							<p className="font-display text-2xl font-semibold text-[var(--ok)] tabular-nums">{formatRupiahShort(masuk, i18n.intl)}</p>
						</div>
						<div>
							<p className="text-xs text-muted">{t('strip.out')}</p>
							<p className="font-display text-2xl font-semibold text-[var(--bad)] tabular-nums">{formatRupiahShort(keluar, i18n.intl)}</p>
						</div>
					</div>
				</Cell>
				<Cell label={t('strip.byAccount')}>
					<DonutChart data={byAkun} centerValue={String(byAkun.length)} centerLabel={t('kas.col.akun')} ariaLabel={t('strip.byAccount')} className="!flex-row !gap-5 [&>div:first-child]:size-24" />
				</Cell>
			</Strip>
			<Card padded={false}>
				<div className="p-5">
					<DataTable
						rows={rows}
						columns={columns}
						searchKeys={['id', 'uraian']}
						searchPlaceholder={t('kas.search')}
						toolbar={
							<>
								<Select value={arah} onChange={(e) => setArah(e.target.value)} aria-label={t('kas.col.arah')} className="w-36" options={[{ value: 'all', label: t('table.all') }, { value: 'in', label: t('arah.in') }, { value: 'out', label: t('arah.out') }]} />
								<Select value={akun} onChange={(e) => setAkun(e.target.value)} aria-label={t('kas.col.akun')} className="w-48" options={[{ value: 'all', label: t('table.all') }, ...AKUN.map((a) => ({ value: a, label: t(`akun.${a}`) }))]} />
							</>
						}
						cell={cell}
						actions={(row) => <RowActions onEdit={() => crud.openEdit(row, (r) => ({ uraian: r.uraian, akun: r.akun, arah: r.arah, jumlah: String(r.jumlah) }))} onDelete={() => crud.askDelete(row, row.id)} />}
					/>
				</div>
			</Card>
			<Modal
				open={crud.open}
				onClose={crud.close}
				title={crud.editingId ? t('kas.edit') : t('kas.add')}
				footer={
					<>
						<Button variant="outline" onClick={crud.close}>
							{t('action.cancel')}
						</Button>
						<Button type="submit" form="kas-form">
							{t('action.save')}
						</Button>
					</>
				}
			>
				<form id="kas-form" className="grid grid-cols-1 gap-4" onSubmit={crud.save} noValidate>
					<Input label={t('kas.col.uraian')} {...crud.field('uraian')} error={crud.errors.uraian} required />
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<Select label={t('kas.col.akun')} {...crud.field('akun')} options={AKUN.map((a) => ({ value: a, label: t(`akun.${a}`) }))} />
						<Select label={t('kas.col.arah')} {...crud.field('arah')} options={[{ value: 'in', label: t('arah.in') }, { value: 'out', label: t('arah.out') }]} />
					</div>
					<Input label={t('kas.col.jumlah')} type="number" min="0" step="10000" {...crud.field('jumlah')} error={crud.errors.jumlah} required />
				</form>
			</Modal>
			<ConfirmDelete item={crud.deleting?.label ?? null} onCancel={crud.cancelDelete} onConfirm={crud.confirmDelete} />
		</>
	);
}
