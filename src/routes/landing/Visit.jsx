/** Lokasi, jam buka, peta SVG, dan form janji kunjungan di atas latar gumpalan (Lava). */
import { useState } from 'react';
import { MapPin, Phone, MessageCircle, CalendarCheck } from 'lucide-react';
import Lava from './Lava.jsx';
import Button from '../../lib/components/Button.jsx';
import Input from '../../lib/components/Input.jsx';
import Select from '../../lib/components/Select.jsx';
import Modal from '../../lib/components/Modal.jsx';
import { toast } from '../../lib/stores/toast.js';
import { t, tm } from '../../lib/i18n/index.js';

function MapSvg() {
	return (
		<svg viewBox="0 0 400 230" className="w-full rounded-[10px] border border-line bg-surface-2" role="img" aria-label={t('landing.visit.map.label')}>
			<path d="M0 205c60-20 90 10 150-6s90-38 140-20 80 6 110-6V230H0z" fill="var(--c3)" opacity="0.28" />
			<path d="M0 205c60-20 90 10 150-6s90-38 140-20 80 6 110-6" fill="none" stroke="var(--c3)" strokeWidth="2" opacity="0.7" />
			<g stroke="var(--line)" strokeWidth="10" strokeLinecap="round" fill="none">
				<path d="M20 70H380" />
				<path d="M120 20V170" />
				<path d="M280 20V170" />
				<path d="M20 130H260" />
			</g>
			<g stroke="var(--surface)" strokeWidth="6" strokeLinecap="round" fill="none">
				<path d="M20 70H380" />
				<path d="M120 20V170" />
				<path d="M280 20V170" />
				<path d="M20 130H260" />
			</g>
			<rect x="140" y="82" width="120" height="36" rx="6" fill="var(--c4)" opacity="0.35" />
			<text x="200" y="104" textAnchor="middle" fontSize="11" fill="var(--fg)">
				{t('landing.visit.map.market')}
			</text>
			<circle cx="330" cy="48" r="18" fill="var(--c3)" opacity="0.4" />
			<text x="330" y="20" textAnchor="middle" fontSize="11" fill="var(--fg)">
				{t('landing.visit.map.square')}
			</text>
			<text x="30" y="224" fontSize="11" fill="var(--fg)">
				{t('landing.visit.map.river')}
			</text>
			<g transform="translate(120 70)">
				<circle r="22" fill="var(--gold)" opacity="0.3" />
				<path d="M0 -22c-9 0-15 6-15 14 0 10 15 24 15 24s15-14 15-24c0-8-6-14-15-14z" fill="var(--gold)" stroke="var(--rail)" strokeWidth="2" />
				<circle cy="-8" r="5" fill="var(--rail)" />
			</g>
			<text x="140" y="148" fontSize="12" fontWeight="700" fill="var(--fg)">
				{t('landing.visit.map.pin')}
			</text>
			<text x="140" y="162" fontSize="10" fill="var(--muted)">
				{t('landing.visit.map.park')}
			</text>
		</svg>
	);
}

export default function Visit() {
	const hours = tm('landing.visit.hours');
	const purposes = tm('landing.visit.form.purposes');
	const days = tm('landing.visit.form.days');
	const times = tm('landing.visit.form.times');
	const [form, setForm] = useState({ name: '', phone: '', purpose: '', day: '', time: '' });
	const [errors, setErrors] = useState(/** @type {Record<string, string>} */ ({}));
	const [done, setDone] = useState(/** @type {null | { name: string, day: string, time: string }} */ (null));
	const [wa, setWa] = useState(false);
	const field = (k) => ({ value: form[k], onChange: (e) => setForm((f) => ({ ...f, [k]: e.target.value })) });
	const opt = (list) => [{ value: '', label: '...' }, ...list.map((x) => ({ value: x, label: x }))];

	function submit(e) {
		e.preventDefault();
		const next = {};
		if (form.name.trim().length < 3) next.name = t('validation.required');
		if (!/^08\d{2}[-\s]?\d{3,4}[-\s]?\d{3,4}$/.test(form.phone.trim())) next.phone = t('validation.phone');
		if (!form.purpose) next.purpose = t('validation.pickOne');
		if (!form.day) next.day = t('validation.pickOne');
		if (!form.time) next.time = t('validation.pickOne');
		setErrors(next);
		if (Object.keys(next).length) return;
		setDone({ name: form.name.trim(), day: form.day, time: form.time });
		toast.success(t('landing.visit.form.toast'));
		setForm({ name: '', phone: '', purpose: '', day: '', time: '' });
	}

	return (
		<section id="lokasi" className="mx-auto max-w-[96rem] scroll-mt-16 px-2 py-14 sm:px-6 sm:py-20">
			<div className="relative overflow-hidden rounded-[10px] border border-primary/30 bg-surface-2 px-3 py-8 sm:px-8 sm:py-12">
				<Lava />
				<div className="relative">
					<h2 className="max-w-3xl font-display text-4xl leading-[1.05] font-semibold text-fg sm:text-5xl">{t('landing.visit.title')}</h2>
					<div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
						<div className="rounded-[10px] border border-line bg-surface/90 p-5 shadow-[var(--shadow-card)] backdrop-blur-sm sm:p-7">
							<div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
								<div>
									<h3 className="font-display text-2xl font-semibold text-fg">{t('landing.visit.hoursTitle')}</h3>
									<dl className="mt-3 grid grid-cols-1 gap-3">
										{hours.map((h) => (
											<div key={h.d} className="border-b border-dotted border-line pb-2">
												<dt className="text-sm text-muted">{h.d}</dt>
												<dd className="font-semibold text-fg tabular-nums">{h.h}</dd>
											</div>
										))}
									</dl>
								</div>
								<div className="flex flex-col gap-4">
									<p className="flex items-start gap-3 text-fg">
										<MapPin className="mt-1 size-5 shrink-0 text-primary" aria-hidden="true" />
										<span>{t('landing.visit.address')}</span>
									</p>
									<p className="flex items-start gap-3 text-fg tabular-nums">
										<Phone className="mt-1 size-5 shrink-0 text-primary" aria-hidden="true" />
										<span>{t('landing.visit.phone')}</span>
									</p>
									<Button variant="outline" onClick={() => setWa(true)} className="self-start">
										<MessageCircle className="size-4" aria-hidden="true" />
										{t('landing.visit.wa')}
									</Button>
								</div>
							</div>
							<div className="mt-6">
								<MapSvg />
							</div>
						</div>

						<form onSubmit={submit} noValidate className="rounded-[10px] border border-line bg-surface/90 p-5 shadow-[var(--shadow-card)] backdrop-blur-sm sm:p-7" aria-label={t('landing.visit.form.title')}>
							<h3 className="font-display text-2xl font-semibold text-fg">{t('landing.visit.form.title')}</h3>
							<div className="mt-4 grid grid-cols-1 gap-4">
								<Input label={t('landing.visit.form.name')} autoComplete="name" {...field('name')} error={errors.name} required />
								<Input label={t('landing.visit.form.phone')} inputMode="tel" autoComplete="tel" placeholder="0812-3456-7890" {...field('phone')} error={errors.phone} required />
								<Select label={t('landing.visit.form.purpose')} options={opt(purposes)} {...field('purpose')} error={errors.purpose} />
								<div className="grid grid-cols-2 gap-3">
									<Select label={t('landing.visit.form.day')} options={opt(days)} {...field('day')} error={errors.day} />
									<Select label={t('landing.visit.form.time')} options={opt(times)} {...field('time')} error={errors.time} />
								</div>
								<Button type="submit" size="lg" block>
									<CalendarCheck className="size-5" aria-hidden="true" />
									{t('landing.visit.form.submit')}
								</Button>
							</div>
						</form>
					</div>
				</div>
			</div>

			<Modal open={!!done} onClose={() => setDone(null)} title={t('landing.visit.form.doneTitle')} size="sm" footer={<Button onClick={() => setDone(null)}>{t('action.close')}</Button>}>
				{done && <p className="text-sm text-muted">{t('landing.visit.form.doneText', { name: done.name, day: done.day, time: done.time })}</p>}
			</Modal>
			<Modal open={wa} onClose={() => setWa(false)} title={t('landing.visit.waTitle')} size="sm" footer={<Button onClick={() => setWa(false)}>{t('action.close')}</Button>}>
				<p className="text-sm text-muted">{t('landing.visit.waText')}</p>
			</Modal>
		</section>
	);
}
