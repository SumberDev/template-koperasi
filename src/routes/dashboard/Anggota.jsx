/** Anggota: daftar, cari, filter, urut, tambah/ubah di modal. */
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
import { Strip, Cell, MiniBars } from '../../lib/components/Strip.jsx';
import DonutChart from '../../lib/charts/DonutChart.jsx';
import HBars from '../../lib/charts/HBars.jsx';
import { MEMBERS, WILAYAH, PEKERJAAN, MEMBER_STATUSES } from '../../lib/data/koperasi.js';
import { REF_DATE, code } from '../../lib/data/dummy.js';
import { STATUS_TONE } from '../../lib/config/status.js';
import { useCrud, required, phoneOk } from '../../lib/utils/useCrud.js';
import { formatDate, formatRupiah, monthShort } from '../../lib/utils/format.js';
import { useState } from 'react';
import { i18n, t } from '../../lib/i18n/index.js';

let nextNo = MEMBERS.length + 1;
const empty = () => ({ name: '', phone: '', address: '', wilayah: WILAYAH[0], job: PEKERJAAN[0], status: 'active' });

export default function Anggota() {
	const crud = useCrud({
		initial: MEMBERS,
		empty,
		validate: (f) => ({ ...(required(f.name) && { name: required(f.name) }), ...(phoneOk(f.phone) && { phone: phoneOk(f.phone) }), ...(required(f.address) && { address: required(f.address) }) }),
		build: (f, id) => ({ ...(id ? {} : { id: code(nextNo++, 'LA', 4), joinedAt: REF_DATE.toISOString(), pokok: 100000, wajib: 0, sukarela: 0, saldo: 100000 }), ...f })
	});
	const [status, setStatus] = useState('all');
	const [wilayah, setWilayah] = useState('all');
	const rows = crud.rows.filter((m) => (status === 'all' || m.status === status) && (wilayah === 'all' || m.wilayah === wilayah));

	const count = (key, val) => crud.rows.filter((m) => m[key] === val).length;
	const statusColor = { active: 'var(--c3)', paused: 'var(--c1)', left: 'var(--c4)' };
	const statusData = MEMBER_STATUSES.map((s) => ({ label: t(`status.${s}`), value: count('status', s), color: statusColor[s] }));
	const months = Array.from({ length: 6 }, (_, k) => {
		const idx = (11 - 5 + k + 12) % 12;
		const value = crud.rows.filter((m) => new Date(m.joinedAt).getMonth() === idx && REF_DATE.getTime() - new Date(m.joinedAt).getTime() < 190 * 86400000).length;
		return { label: monthShort(idx, i18n.intl), value };
	});
	const jobs = PEKERJAAN.map((j) => ({ label: t(`job.${j}`), value: count('job', j) })).sort((a, b) => b.value - a.value).slice(0, 4);

	const columns = [
		{ key: 'id', label: t('anggota.col.id'), sortable: true },
		{ key: 'name', label: t('anggota.col.name'), sortable: true, className: 'min-w-44' },
		{ key: 'wilayah', label: t('anggota.col.wilayah'), sortable: true, hideBelow: 'md' },
		{ key: 'job', label: t('anggota.col.job'), hideBelow: 'lg', className: 'whitespace-nowrap' },
		{ key: 'joinedAt', label: t('anggota.col.joined'), sortable: true, hideBelow: 'lg' },
		{ key: 'status', label: t('anggota.col.status'), sortable: true },
		{ key: 'saldo', label: t('anggota.col.saldo'), sortable: true, align: 'right', hideBelow: 'sm', className: 'whitespace-nowrap' }
	];
	function cell(row, col) {
		switch (col.key) {
			case 'id':
				return <span className="font-mono text-xs font-semibold text-fg">{row.id}</span>;
			case 'name':
				return (
					<>
						<span className="block font-medium text-fg">{row.name}</span>
						<span className="block text-xs text-muted tabular-nums">{row.phone}</span>
					</>
				);
			case 'job':
				return <span className="text-muted">{t(`job.${row.job}`)}</span>;
			case 'joinedAt':
				return <span className="text-muted">{formatDate(row.joinedAt, 'medium', i18n.intl)}</span>;
			case 'status':
				return (
					<Badge tone={STATUS_TONE[row.status]} dot>
						{t(`status.${row.status}`)}
					</Badge>
				);
			case 'saldo':
				return <span className="font-semibold text-fg tabular-nums">{formatRupiah(row.saldo)}</span>;
			default:
				return row[col.key];
		}
	}

	return (
		<>
			<title>{`${t('nav.anggota')} · ${t('brand.name')}`}</title>
			<PageHeader
				actions={
					<Button data-testid="open-modal" onClick={crud.openNew}>
						<Plus className="size-4" aria-hidden="true" />
						{t('anggota.add')}
					</Button>
				}
			/>
			<Strip>
				<Cell label={t('strip.status')}>
					<DonutChart data={statusData} centerValue={String(crud.rows.length)} centerLabel={t('strip.members')} ariaLabel={t('strip.status')} className="!flex-row !gap-5 [&>div:first-child]:size-28" />
				</Cell>
				<Cell label={t('strip.joined')}>
					<MiniBars data={months} ariaLabel={t('strip.joined')} />
				</Cell>
				<Cell label={t('strip.jobs')}>
					<HBars data={jobs} format={(v) => String(v)} />
				</Cell>
			</Strip>
			<Card padded={false}>
				<div className="p-5">
					<DataTable
						rows={rows}
						columns={columns}
						searchKeys={['id', 'name', 'phone', 'wilayah']}
						searchPlaceholder={t('anggota.search')}
						toolbar={
							<>
								<Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label={t('anggota.filterStatus')} className="w-40" options={[{ value: 'all', label: t('anggota.allStatus') }, ...MEMBER_STATUSES.map((s) => ({ value: s, label: t(`status.${s}`) }))]} />
								<Select value={wilayah} onChange={(e) => setWilayah(e.target.value)} aria-label={t('anggota.filterWilayah')} className="w-44" options={[{ value: 'all', label: t('anggota.allWilayah') }, ...WILAYAH.map((w) => ({ value: w, label: w }))]} />
							</>
						}
						cell={cell}
						actions={(row) => <RowActions onEdit={() => crud.openEdit(row, (r) => ({ name: r.name, phone: r.phone, address: r.address, wilayah: r.wilayah, job: r.job, status: r.status }))} onDelete={() => crud.askDelete(row, row.name)} />}
					/>
				</div>
			</Card>

			<Modal
				open={crud.open}
				onClose={crud.close}
				title={crud.editingId ? t('anggota.edit') : t('anggota.add')}
				footer={
					<>
						<Button variant="outline" onClick={crud.close}>
							{t('action.cancel')}
						</Button>
						<Button type="submit" form="anggota-form">
							{t('action.save')}
						</Button>
					</>
				}
			>
				<form id="anggota-form" className="grid grid-cols-1 gap-4" onSubmit={crud.save} noValidate>
					<Input label={t('anggota.col.name')} {...crud.field('name')} error={crud.errors.name} required />
					<Input label={t('form.phone')} inputMode="tel" placeholder="0812-3456-7890" {...crud.field('phone')} error={crud.errors.phone} required />
					<Input label={t('form.address')} {...crud.field('address')} error={crud.errors.address} required />
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<Select label={t('anggota.col.wilayah')} {...crud.field('wilayah')} options={WILAYAH.map((w) => ({ value: w, label: w }))} />
						<Select label={t('anggota.col.job')} {...crud.field('job')} options={PEKERJAAN.map((j) => ({ value: j, label: t(`job.${j}`) }))} />
					</div>
					<Select label={t('anggota.col.status')} {...crud.field('status')} options={MEMBER_STATUSES.map((s) => ({ value: s, label: t(`status.${s}`) }))} />
				</form>
			</Modal>
			<ConfirmDelete item={crud.deleting?.label ?? null} onCancel={crud.cancelDelete} onConfirm={crud.confirmDelete} />
		</>
	);
}
