import { useState } from 'react';
import { Mail, MailCheck, ArrowLeft } from 'lucide-react';
import Button from '../../lib/components/Button.jsx';
import Input from '../../lib/components/Input.jsx';
import AppLink from '../../lib/components/AppLink.jsx';
import { t } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';

export default function ForgotPassword() {
	const [email, setEmail] = useState('');
	const [sent, setSent] = useState(false);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');

	/** @param {import('react').FormEvent} e */
	async function submit(e) {
		e.preventDefault();
		const err = /^\S+@\S+\.\S+$/.test(email) ? '' : t('validation.email');
		setError(err);
		if (err) return;
		setLoading(true);
		await new Promise((r) => setTimeout(r, 600));
		setLoading(false);
		setSent(true);
	}

	return (
		<>
			<title>{`${t('auth.forgot.title')} · ${t('brand.name')}`}</title>
			{sent ? (
				<div className="text-center">
					<span className="mx-auto grid size-14 place-items-center rounded-[10px] bg-primary-soft text-primary-soft-fg">
						<MailCheck className="size-7" aria-hidden="true" />
					</span>
					<h1 className="mt-6 font-display text-3xl font-semibold text-fg">{t('auth.forgot.sentTitle')}</h1>
					<p className="mt-2 text-sm text-muted">{t('auth.forgot.sentText', { email })}</p>
					<Button href={link('/login')} variant="outline" block className="mt-8">
						{t('auth.forgot.back')}
					</Button>
				</div>
			) : (
				<>
					<h1 className="font-display text-3xl font-semibold text-fg">{t('auth.forgot.title')}</h1>
					<p className="mt-2 text-sm text-muted">{t('auth.forgot.subtitle')}</p>
					<form className="mt-6 grid grid-cols-1 gap-4" onSubmit={submit} noValidate>
						<Input label={t('form.email')} type="email" icon={Mail} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required error={error} />
						<Button type="submit" size="lg" block loading={loading}>
							{t('auth.forgot.submit')}
						</Button>
					</form>
					<AppLink href={link('/login')} className="mt-8 inline-flex min-h-8 items-center justify-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
						<ArrowLeft className="size-4" aria-hidden="true" />
						{t('auth.forgot.back')}
					</AppLink>
				</>
			)}
		</>
	);
}
