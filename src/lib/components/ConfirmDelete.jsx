import Modal from './Modal.jsx';
import Button from './Button.jsx';
import { t } from '../i18n/index.js';

/** @param {{ item: string | null, onCancel: () => void, onConfirm: () => void }} props */
export default function ConfirmDelete({ item, onCancel, onConfirm }) {
	return (
		<Modal
			open={item != null}
			onClose={onCancel}
			title={t('confirm.deleteTitle')}
			size="sm"
			footer={
				<>
					<Button variant="outline" onClick={onCancel}>
						{t('action.cancel')}
					</Button>
					<Button variant="danger" onClick={onConfirm}>
						{t('action.delete')}
					</Button>
				</>
			}
		>
			<p className="text-sm text-muted">{t('confirm.deleteText', { item: item ?? '' })}</p>
		</Modal>
	);
}
