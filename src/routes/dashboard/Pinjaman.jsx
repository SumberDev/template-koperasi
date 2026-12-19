/** Pinjaman & angsuran: pengajuan, plafon, tenor, jasa, jadwal, tunggakan. */
import { useState } from 'react';
import { Plus, CalendarDays, Check, X } from 'lucide-react';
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
import HBars from '../../lib/charts/HBars.jsx';
import { MEMBERS, LOANS, LOAN_STATUSES, LOAN_PURPOSES, TENORS, angsuran, jadwal } from '../../lib/data/koperasi.js';
import { REF_DATE, code } from '../../lib/data/dummy.js';
import { STATUS_TONE } from '../../lib/config/status.js';
import { useCrud, positive } from '../../lib/utils/useCrud.js';
import { toast } from '../../lib/stores/toast.js';
import { formatDate, formatRupiah, formatRupiahShort } from '../../lib/utils/format.js';
import { i18n, t } from '../../lib/i18n/index.js';

let nextNo = LOANS.length + 1;
const eligible = MEMBERS.filter((m) => m.status === 'active');
const empty = () => ({ memberId: eligible[0].id, purpose: 'modal_dagang', plafon: '', tenor: '12', bunga: '1.2' });

export default function Pinjaman() {
	const crud = useCrud({
		initial: LOANS,
		empty,
		validate: (f) => ({ ...(positive(f.plafon) && { plafon: positive(f.plafon) }), ...(!(Number(f.bunga) > 0 && Number(f.bunga) < 5) && { bunga: t('validation.positive') }) }),
		build: (f, id) => {
			const plafon = Number(f.plafon);
			const tenor = Number(f.tenor);
			const bunga = Number(f.bunga);
			return { ...(id ? {} : { id: code(nextNo++, 'PJM', 4), date: REF_DATE.toISOString(), status: 'pending', paidTimes: 0, tunggakan: 0, tunggakanBulan: 0 }), memberId: f.memberId, member: MEMBERS.find((m) => m.id === f.memberId)?.name ?? '', purpose: f.purpose, plafon, tenor, bunga, angsuran: angsuran(plafon, tenor, bunga) };
		}
	});
	const [status, setStatus] = useState('all');
	const [sched, setSched] = useState(/** @type {any} */ (null));
	const rows = crud.rows.filter((r) => status === 'all' || r.status === status);

	const cnt = (s) => crud.rows.filter((r) => r.status === s).length;
	const funnel = [
		{ label: t('status.pending'), value: cnt('pending') },
		{ label: t('status.active'), value: cnt('active') },
		{ label: t('status.late'), value: cnt('late') },
		{ label: t('status.paid'), value: cnt('paid') }
	];
	const arrears = crud.rows.reduce((s, r) => s + (r.tunggakan || 0), 0);
	const byPurpose = LOAN_PURPOSES.map((p) => ({ label: t(`purpose.${p}`), value: crud.rows.filter((r) => r.purpose === p && r.status !== 'rejected').reduce((s, r) => s + r.plafon, 0) })).sort((a, b) => b.value - a.value).slice(0, 4);
	const estimate = Number(crud.form.plafon) > 0 ? angsuran(Number(crud.form.plafon), Number(crud.form.tenor), Number(crud.form.bunga) || 0) : 0;

	function decide(row, status) {
		crud.setRows((list) => list.map((r) => (r.id === row.id ? { ...r, status } : r)));
		toast.success(t(status === 'active' ? 'toast.approved' : 'toast.rejected'));
	}

	const columns = [
		{ key: 'id', label: t('pinjaman.col.id'), sortable: true, hideBelow: 'md' },
		{ key: 'member', label: t('pinjaman.col.member'), sortable: true, className: 'min-w-44' },
		{ key: 'plafon', label: t('pinjaman.col.plafon'), sortable: true, align: 'right', className: 'whitespace-nowrap' },
		{ key: 'tenor', label: t('pinjaman.col.tenor'), sortable: true, align: 'right', hideBelow: 'lg', className: 'whitespace-nowrap' },
		{ key: 'angsuran', label: t('pinjaman.col.angsuran'), sortable: true, align: 'right', hideBelow: 'md', className: 'whitespace-nowrap' },
		{ key: 'progress', label: t('pinjaman.col.progress'), hideBelow: 'lg' },
		{ key: 'status', label: t('pinjaman.col.status'), sortable: true }
	];
	function cell(row, col) {
		switch (col.key) {
			case 'id':
				return <span className="font-mono text-xs font-semibold text-fg">{row.id}</span>;
			case 'member':
				return (
					<>
						<span className="block font-medium text-fg">{row.member}</span>
						<span className="block text-xs text-muted">{t(`purpose.${row.purpose}`)}</span>
					</>
				);
			case 'plafon':
				return <span className="font-semibold text-fg tabular-nums">{formatRupiah(row.plafon)}</span>;
			case 'tenor':
				return (
					<span className="text-muted tabular-nums">
						{row.tenor} {t('pinjaman.monthsShort')} · {row.bunga}%
					</span>
				);
			case 'angsuran':
				return <span className="text-fg tabular-nums">{formatRupiah(row.angsuran)}</span>;
			case 'progress':
				return (
					<span className="flex items-center gap-2">
						<span className="h-1.5 w-20 overflow-hidden rounded-full bg-surface-2">
							<span className="block h-full rounded-full" style={{ width: `${(row.paidTimes / row.tenor) * 100}%`, background: row.status === 'late' ? 'var(--c2)' : 'var(--c1)' }}></span>
						</span>
						<span className="text-xs text-muted tabular-nums">
							{row.paidTimes}/{row.tenor}
						</span>
					</span>
				);
			case 'status':
				return (
					<Badge tone={STATUS_TONE[row.status]} dot>
						{t(`status.${row.status}`)}
					</Badge>
				);
			default:
				return row[col.key];
		}
	}
	const rowsOfSched = sched ? jadwal(sched) : [];

	return (
		<>
			<title>{`${t('nav.pinjaman')} · ${t('brand.name')}`}</title>
			<PageHeader
				actions={
					<Button data-testid="open-modal" onClick={crud.openNew}>
						<Plus className="size-4" aria-hidden="true" />
						{t('pinjaman.add')}
					</Button>
				}
			/>
			<Strip>
				<Cell label={t('strip.pipeline')}>
					<HBars data={funnel} format={(v) => String(v)} />
				</Cell>
				<Cell label={t('strip.arrears')}>
					<p className="font-display text-3xl font-semibold text-[var(--bad)] tabular-nums">{formatRupiah(arrears)}</p>
					<p className="mt-1 text-xs text-muted tabular-nums">
						{cnt('late')} {t('strip.cases')}
					</p>
				</Cell>
				<Cell label={t('strip.purposeMix')}>
					<HBars data={byPurpose} format={(v) => formatRupiahShort(v, i18n.intl)} />
				</Cell>
			</Strip>
			<Card padded={false}>
				<div className="p-5">
					<DataTable
						rows={rows}
						columns={columns}
						searchKeys={['id', 'member', 'memberId']}
						searchPlaceholder={t('pinjaman.search')}
						toolbar={<Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label={t('pinjaman.filterStatus')} className="w-44" options={[{ value: 'all', label: t('pinjaman.allStatus') }, ...LOAN_STATUSES.map((s) => ({ value: s, label: t(`status.${s}`) }))]} />}
						cell={cell}
						actions={(row) => (
							<RowActions
								extra={
									row.status === 'pending' ? (
										<>
											<Button variant="ghost" size="icon" className="size-9 text-[var(--ok)]" aria-label={t('pinjaman.approve')} title={t('pinjaman.approve')} onClick={() => decide(row, 'active')}>
												<Check className="size-4" aria-hidden="true" />
											</Button>
											<Button variant="ghost" size="icon" className="size-9" aria-label={t('pinjaman.reject')} title={t('pinjaman.reject')} onClick={() => decide(row, 'rejected')}>
												<X className="size-4" aria-hidden="true" />
											</Button>
										</>
									) : (
										<Button variant="ghost" size="icon" className="size-9" aria-label={t('pinjaman.schedule')} title={t('pinjaman.schedule')} onClick={() => setSched(row)}>
											<CalendarDays className="size-4" aria-hidden="true" />
										</Button>
									)
								}
								onEdit={() => crud.openEdit(row, (r) => ({ memberId: r.memberId, purpose: r.purpose, plafon: String(r.plafon), tenor: String(r.tenor), bunga: String(r.bunga) }))}
								onDelete={() => crud.askDelete(row, row.id)}
							/>
						)}
					/>
				</div>
			</Card>

			<Modal
				open={crud.open}
				onClose={crud.close}
				title={crud.editingId ? t('pinjaman.edit') : t('pinjaman.add')}
				footer={
					<>
						<Button variant="outline" onClick={crud.close}>
							{t('action.cancel')}
						</Button>
						<Button type="submit" form="pinjaman-form">
							{t('action.save')}
						</Button>
					</>
				}
			>
				<form id="pinjaman-form" className="grid grid-cols-1 gap-4" onSubmit={crud.save} noValidate>
					<Select label={t('pinjaman.col.member')} {...crud.field('memberId')} options={eligible.map((m) => ({ value: m.id, label: `${m.name} (${m.id})` }))} />
					<Select label={t('pinjaman.purpose')} {...crud.field('purpose')} options={LOAN_PURPOSES.map((p) => ({ value: p, label: t(`purpose.${p}`) }))} />
					<Input label={t('pinjaman.col.plafon')} type="number" min="0" step="500000" {...crud.field('plafon')} error={crud.errors.plafon} required />
					<div className="grid grid-cols-2 gap-4">
						<Select label={t('pinjaman.col.tenor')} {...crud.field('tenor')} options={TENORS.map((n) => ({ value: String(n), label: `${n} ${t('pinjaman.monthsShort')}` }))} />
						<Input label={t('pinjaman.rate')} type="number" min="0" step="0.05" {...crud.field('bunga')} error={crud.errors.bunga} />
					</div>
					<p className="flex items-baseline justify-between gap-3 rounded-[10px] bg-primary-soft px-4 py-3 text-sm text-primary-soft-fg">
						<span>{t('pinjaman.estimate')}</span>
						<span className="font-display text-xl font-semibold tabular-nums">{formatRupiah(estimate)}</span>
					</p>
				</form>
			</Modal>

			<Modal open={!!sched} onClose={() => setSched(null)} title={`${t('pinjaman.schedule')} ${sched?.id ?? ''}`} size="lg" footer={<Button onClick={() => setSched(null)}>{t('action.close')}</Button>}>
				<div className="relative overflow-x-auto">
					<table className="w-full min-w-[26rem] text-sm">
						<thead>
							<tr className="border-b border-line text-left text-xs text-muted">
								<th className="py-2 pr-3 font-medium">{t('pinjaman.sched.no')}</th>
								<th className="py-2 pr-3 font-medium">{t('pinjaman.sched.due')}</th>
								<th className="py-2 pr-3 text-right font-medium">{t('pinjaman.sched.total')}</th>
								<th className="py-2 text-right font-medium">{t('pinjaman.col.status')}</th>
							</tr>
						</thead>
						<tbody>
							{rowsOfSched.map((r) => (
								<tr key={r.no} className="border-b border-line last:border-0">
									<td className="py-2 pr-3 tabular-nums">{r.no}</td>
									<td className="py-2 pr-3 text-muted">{formatDate(r.due, 'medium', i18n.intl)}</td>
									<td className="py-2 pr-3 text-right tabular-nums">{formatRupiah(r.total)}</td>
									<td className="py-2 text-right">
										<Badge tone={r.state === 'paid' ? 'success' : r.state === 'late' ? 'danger' : 'neutral'}>{t(r.state === 'paid' ? 'status.paid' : r.state === 'late' ? 'status.late' : 'status.due')}</Badge>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</Modal>
			<ConfirmDelete item={crud.deleting?.label ?? null} onCancel={crud.cancelDelete} onConfirm={crud.confirmDelete} />
		</>
	);
}
