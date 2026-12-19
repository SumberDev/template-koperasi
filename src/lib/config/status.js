/** Peta status -> warna Badge. Label diambil dari i18n `status.<kode>`. */
/** @type {Record<string, 'neutral'|'primary'|'accent'|'success'|'warning'|'danger'|'info'>} */
export const STATUS_TONE = {
	active: 'success',
	paused: 'warning',
	left: 'neutral',
	pending: 'warning',
	late: 'danger',
	paid: 'success',
	rejected: 'neutral',
	due: 'neutral',
	done: 'success',
	now: 'primary',
	next: 'neutral',
	alert: 'warning'
};
export const JENIS_TONE = { pokok: 'primary', wajib: 'accent', sukarela: 'neutral' };
