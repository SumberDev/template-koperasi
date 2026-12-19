/** Tombol ID/EN. data-testid="lang-toggle" WAJIB dipertahankan (dipakai QA). */
import { Languages } from 'lucide-react';
import { i18n, t } from '../i18n/index.js';

/** @param {{ className?: string }} props */
export default function LangToggle({ className = '' }) {
	return (
		<button
			type="button"
			data-testid="lang-toggle"
			className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-[10px] px-2.5 text-sm font-semibold text-muted transition hover:bg-surface-2 hover:text-fg ${className}`}
			aria-label={t('lang.switch')}
			title={t('lang.switch')}
			onClick={() => i18n.toggle()}
		>
			<Languages className="size-[18px]" aria-hidden="true" />
			<span>{t('lang.short')}</span>
		</button>
	);
}
