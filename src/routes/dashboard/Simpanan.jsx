/** Simpanan: mutasi (setor/tarik) dan saldo per anggota. */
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
import { Strip, Cell, StackBar } from '../../lib/components/Strip.jsx';
import HBars from '../../lib/charts/HBars.jsx';
import { MEMBERS, MUTASI, SIMPANAN_JENIS, SIMPANAN_TIPE, KANAL } from '../../lib/data/koperasi.js';
import { REF_DATE, code } from '../../lib/data/dummy.js';
import { JENIS_TONE } from '../../lib/config/status.js';
import { useCrud, positive } from '../../lib/utils/useCrud.js';
import { formatDate, formatRupiah, formatRupiahShort } from '../../lib/utils/format.js';
import { i18n, t } from '../../lib/i18n/index.js';

let nextNo = MUTASI.length + 1;
const empty = () => ({ memberId: MEMBERS[0].id, jenis: 'wajib', tipe: 'setor', jumlah: '', kanal: 'tunai' });
const sum = (k) => MEMBERS.reduce((s, m) => s + m[k], 0);

export default function Simpanan() {
	const crud = useCrud({
		initial: MUTASI,
		empty,
		validate: (f) => ({ ...(positive(f.jumlah) && { jumlah: positive(f.jumlah) }) }),
		build: (f, id) => ({ ...(id ? {} : { id: code(nextNo++, 'MTS', 5), date: REF_DATE.toISOString(), petugas: 'Dewi Anggraini' }), memberId: f.memberId, member: MEMBERS.find((m) => m.id === f.memberId)?.name ?? '', jenis: f.jenis, tipe: f.tipe, jumlah: Number(f.jumlah), kanal: f.kanal })
	});
	const [tab, setTab] = useState('mutasi');
	const [jenis, setJenis] = useState('all');
	const rows = crud.rows.filter((r) => jenis === 'all' || r.jenis === jenis);

	const setor = crud.rows.filter((r) => r.tipe === 'setor').reduce((s, r) => s + r.jumlah, 0);
	const tarik = crud.rows.filter((r) => r.tipe === 'tarik').reduce((s, r) => s + r.jumlah, 0);
	const top = [...MEMBERS].sort((a, b) => b.saldo - a.saldo).slice(0, 4).map((m) => ({ label: m.name, value: m.saldo }));

	const columns = [
		{ key: 'id', label: t('simpanan.col.id'), sortable: true, hideBelow: 'md' },
		{ key: 'date', label: t('simpanan.col.date'), sortable: true },
		{ key: 'member', label: t('simpanan.col.member'), sortable: true, className: 'min-w-44' },
		{ key: 'jenis', label: t('simpanan.col.jenis'), sortable: true, hideBelow: 'sm' },
		{ key: 'tipe', label: t('simpanan.col.tipe'), hideBelow: 'lg' },
		{ key: 'kanal', label: t('simpanan.col.kanal'), hideBelow: 'lg' },
		{ key: 'jumlah', label: t('simpanan.col.jumlah'), sortable: true, align: 'right', className: 'whitespace-nowrap' }
	];
	function cell(row, col) {
		switch (col.key) {
			case 'id':
				return <span className="font-mono text-xs font-semibold text-fg">{row.id}</span>;
			case 'date':
				return <span className="text-muted">{formatDate(row.date, 'medium', i18n.intl)}</span>;
			case 'member':
				return (
					<>
						<span className="block font-medium text-fg">{row.member}</span>
						<span className="block text-xs text-muted">{row.memberId}</span>
					</>
				);
			case 'jenis':
				return <Badge tone={JENIS_TONE[row.jenis]}>{t(`jenis.${row.jenis}`)}</Badge>;
			case 'tipe':
				return (
					<Badge tone={row.tipe === 'setor' ? 'success' : 'warning'} dot>
						{t(`tipe.${row.tipe}`)}
					</Badge>
				);
			case 'kanal':
				return <span className="text-muted">{t(`kanal.${row.kanal}`)}</span>;
			case 'jumlah':
				return (
					<span className={`font-semibold tabular-nums ${row.tipe === 'tarik' ? 'text-[var(--bad)]' : 'text-fg'}`}>
						{row.tipe === 'tarik' ? '-' : '+'}
						{formatRupiah(row.jumlah)}
					</span>
				);
			default:
				return row[col.key];
		}
	}
	const saldoCols = [
		{ key: 'id', label: t('anggota.col.id'), sortable: true, hideBelow: 'sm' },
		{ key: 'name', label: t('anggota.col.name'), sortable: true },
		{ key: 'pokok', label: t('jenis.pokok'), sortable: true, align: 'right', hideBelow: 'lg' },
		{ key: 'wajib', label: t('jenis.wajib'), sortable: true, align: 'right', hideBelow: 'md' },
		{ key: 'sukarela', label: t('jenis.sukarela'), sortable: true, align: 'right', hideBelow: 'md' },
		{ key: 'saldo', label: t('simpanan.col.saldo'), sortable: true, align: 'right' }
	];
	const money = (v) => <span className="tabular-nums">{formatRupiah(v)}</span>;

	return (
		<>
			<title>{`${t('nav.simpanan')} · ${t('brand.name')}`}</title>
			<PageHeader
				actions={
					<Button data-testid="open-modal" onClick={crud.openNew}>
						<Plus className="size-4" aria-hidden="true" />
						{t('simpanan.add')}
					</Button>
				}
			/>
			<Strip>
				<Cell label={t('strip.byType')}>
					<p className="font-display text-2xl font-semibold text-fg tabular-nums">{formatRupiahShort(sum('saldo'), i18n.intl)}</p>
					<div className="mt-2">
						<StackBar
							ariaLabel={t('strip.byType')}
							data={[
								{ label: t('jenis.pokok'), value: sum('pokok'), color: 'var(--c1)' },
								{ label: t('jenis.wajib'), value: sum('wajib'), color: 'var(--c2)' },
								{ label: t('jenis.sukarela'), value: sum('sukarela'), color: 'var(--c3)' }
							]}
						/>
					</div>
				</Cell>
				<Cell label={t('strip.month')}>
					<div className="grid grid-cols-2 gap-3">
						<div>
							<p className="text-xs text-muted">{t('tipe.setor')}</p>
							<p className="font-display text-2xl font-semibold text-[var(--ok)] tabular-nums">{formatRupiahShort(setor, i18n.intl)}</p>
						</div>
						<div>
							<p className="text-xs text-muted">{t('tipe.tarik')}</p>
							<p className="font-display text-2xl font-semibold text-[var(--bad)] tabular-nums">{formatRupiahShort(tarik, i18n.intl)}</p>
						</div>
					</div>
					<div className="mt-2 flex h-2 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={t('strip.month')}>
						<span style={{ width: `${(setor / (setor + tarik || 1)) * 100}%`, background: 'var(--ok)' }}></span>
						<span className="flex-1" style={{ background: 'var(--bad)' }}></span>
					</div>
				</Cell>
				<Cell label={t('strip.top')}>
					<HBars data={top} format={(v) => formatRupiahShort(v, i18n.intl)} />
				</Cell>
			</Strip>

			<Card padded={false}>
				<div className="p-5">
					<div role="tablist" aria-label={t('nav.simpanan')} className="mb-4 inline-flex rounded-[10px] border border-line p-0.5">
						{['mutasi', 'saldo'].map((k) => (
							<button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`min-h-9 rounded-[8px] px-4 text-sm font-medium ${tab === k ? 'bg-gold text-gold-fg' : 'text-muted hover:text-fg'}`}>
								{t(`simpanan.tab.${k}`)}
							</button>
						))}
					</div>
					{tab === 'mutasi' ? (
						<DataTable
							rows={rows}
							columns={columns}
							searchKeys={['id', 'member', 'memberId']}
							searchPlaceholder={t('simpanan.search')}
							toolbar={<Select value={jenis} onChange={(e) => setJenis(e.target.value)} aria-label={t('simpanan.filterJenis')} className="w-44" options={[{ value: 'all', label: t('simpanan.allJenis') }, ...SIMPANAN_JENIS.map((j) => ({ value: j, label: t(`jenis.${j}`) }))]} />}
							cell={cell}
							actions={(row) => <RowActions onEdit={() => crud.openEdit(row, (r) => ({ memberId: r.memberId, jenis: r.jenis, tipe: r.tipe, jumlah: String(r.jumlah), kanal: r.kanal }))} onDelete={() => crud.askDelete(row, row.id)} />}
						/>
					) : (
						<DataTable
							rows={MEMBERS}
							columns={saldoCols}
							searchKeys={['id', 'name']}
							searchPlaceholder={t('simpanan.search')}
							cell={(row, col) => (['pokok', 'wajib', 'sukarela'].includes(col.key) ? money(row[col.key]) : col.key === 'saldo' ? <span className="font-semibold text-fg tabular-nums">{formatRupiah(row.saldo)}</span> : col.key === 'id' ? <span className="font-mono text-xs font-semibold">{row.id}</span> : row[col.key])}
						/>
					)}
				</div>
			</Card>

			<Modal
				open={crud.open}
				onClose={crud.close}
				title={crud.editingId ? t('simpanan.edit') : t('simpanan.add')}
				footer={
					<>
						<Button variant="outline" onClick={crud.close}>
							{t('action.cancel')}
						</Button>
						<Button type="submit" form="simpanan-form">
							{t('action.save')}
						</Button>
					</>
				}
			>
				<form id="simpanan-form" className="grid grid-cols-1 gap-4" onSubmit={crud.save} noValidate>
					<Select label={t('simpanan.col.member')} {...crud.field('memberId')} options={MEMBERS.map((m) => ({ value: m.id, label: `${m.name} (${m.id})` }))} />
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<Select label={t('simpanan.col.jenis')} {...crud.field('jenis')} options={SIMPANAN_JENIS.map((j) => ({ value: j, label: t(`jenis.${j}`) }))} />
						<Select label={t('simpanan.col.tipe')} {...crud.field('tipe')} options={SIMPANAN_TIPE.map((j) => ({ value: j, label: t(`tipe.${j}`) }))} />
					</div>
					<Input label={t('simpanan.col.jumlah')} type="number" min="0" step="10000" {...crud.field('jumlah')} error={crud.errors.jumlah} required />
					<Select label={t('simpanan.col.kanal')} {...crud.field('kanal')} options={KANAL.map((j) => ({ value: j, label: t(`kanal.${j}`) }))} />
				</form>
			</Modal>
			<ConfirmDelete item={crud.deleting?.label ?? null} onCancel={crud.cancelDelete} onConfirm={crud.confirmDelete} />
		</>
	);
}
