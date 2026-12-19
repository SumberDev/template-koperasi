/**
 * Data dummy Koperasi Lumbung Arta (deterministik, seeded). Semua dibuat di level modul.
 * Tanggal acuan: Selasa, 1 Desember 2026 (REF_DATE).
 */
import { createRng, code, REF_DATE } from './dummy.js';

export const WILAYAH = ['Klojen', 'Lowokwaru', 'Blimbing', 'Sukun', 'Kedungkandang'];
export const PEKERJAAN = ['pedagang', 'guru', 'pengrajin', 'petani', 'karyawan', 'ibu_rumah_tangga'];
export const MEMBER_STATUSES = ['active', 'paused', 'left'];
export const SIMPANAN_JENIS = ['pokok', 'wajib', 'sukarela'];
export const SIMPANAN_TIPE = ['setor', 'tarik'];
export const KANAL = ['tunai', 'transfer', 'autodebet'];
export const LOAN_STATUSES = ['pending', 'active', 'late', 'paid', 'rejected'];
export const LOAN_PURPOSES = ['modal_dagang', 'renovasi_kios', 'biaya_sekolah', 'alat_usaha', 'bibit_pupuk', 'kebutuhan_mendesak'];
export const TENORS = [6, 12, 18, 24, 36];

const FIRST = ['Sri', 'Slamet', 'Wahyu', 'Siti', 'Agus', 'Endang', 'Budi', 'Lilik', 'Yuni', 'Joko', 'Tri', 'Nanik', 'Hariyanto', 'Ani', 'Mulyadi', 'Dwi', 'Rohmah', 'Supriyadi', 'Eko', 'Fitri', 'Imam', 'Kasiati', 'Bambang', 'Rukmini', 'Samsul', 'Wiwik', 'Gunawan', 'Titin', 'Anwar', 'Lestari'];
const LAST = ['Handayani', 'Widodo', 'Santoso', 'Rahayu', 'Prasetyo', 'Susanti', 'Hidayat', 'Wulandari', 'Utomo', 'Fauzi', 'Purwanto', 'Kusumawati', 'Mahendra', 'Aminah', 'Saputro', 'Yulianti', 'Setiawan', 'Nuraini', 'Hakim', 'Maryati'];
const STREETS = ['Jl. Kawi', 'Jl. Bromo', 'Jl. Semeru', 'Jl. Ijen', 'Jl. Sukun', 'Jl. Gajayana', 'Jl. Tlogomas', 'Jl. Danau Toba', 'Jl. Kolonel Sugiono', 'Jl. Ki Ageng Gribig'];
const STAFF = ['Dewi Anggraini', 'Rizal Pramudya', 'Nur Aini'];

const rng = createRng(2009);
const day = 86400000;

function pastISO(daysBack, jitter = 0) {
	return new Date(REF_DATE.getTime() - (daysBack + rng.float(0, jitter)) * day).toISOString();
}

const usedNames = new Set();
function uniqueName() {
	for (;;) {
		const n = `${rng.pick(FIRST)} ${rng.pick(LAST)}`;
		if (!usedNames.has(n)) {
			usedNames.add(n);
			return n;
		}
	}
}

/** Anggota: 52 baris. */
export const MEMBERS = Array.from({ length: 52 }, (_, i) => {
	const joined = pastISO(Math.round(Math.pow((51 - i) / 51, 1.6) * 3000) + rng.int(2, 14));
	const months = Math.max(1, Math.floor((REF_DATE.getTime() - new Date(joined).getTime()) / (30 * day)));
	const status = rng.weighted(MEMBER_STATUSES, [42, 5, 5]);
	const wajib = Math.min(months, 96) * 50000;
	const sukarela = rng.money(0, 4500000, 50000);
	return {
		id: code(i + 1, 'LA', 4),
		name: uniqueName(),
		phone: `08${rng.pick(['12', '13', '52', '57', '81', '95'])}-${rng.digits(4)}-${rng.digits(4)}`,
		address: `${rng.pick(STREETS)} No. ${rng.int(1, 120)}`,
		wilayah: rng.pick(WILAYAH),
		job: rng.weighted(PEKERJAAN, [5, 3, 2, 1, 2, 2]),
		joinedAt: joined,
		status,
		pokok: 100000,
		wajib,
		sukarela,
		saldo: 100000 + wajib + sukarela
	};
});

/** Mutasi simpanan: 64 baris. */
export const MUTASI = Array.from({ length: 64 }, (_, i) => {
	const m = rng.pick(MEMBERS.filter((x) => x.status !== 'left'));
	const jenis = rng.weighted(SIMPANAN_JENIS, [1, 6, 4]);
	const tipe = jenis === 'sukarela' ? rng.weighted(SIMPANAN_TIPE, [7, 3]) : 'setor';
	const jumlah = jenis === 'pokok' ? 100000 : jenis === 'wajib' ? 50000 : rng.money(50000, 3500000, 50000);
	return {
		id: code(64 - i, 'MTS', 5),
		memberId: m.id,
		member: m.name,
		jenis,
		tipe,
		jumlah,
		kanal: rng.weighted(KANAL, [6, 3, 3]),
		petugas: rng.pick(STAFF),
		date: new Date(REF_DATE.getTime() - i * rng.float(0.15, 0.7) * day).toISOString()
	};
});

/** Angsuran bulanan model bunga flat. */
export function angsuran(plafon, tenor, bungaPersenPerBulan) {
	const pokok = plafon / tenor;
	const bunga = (plafon * bungaPersenPerBulan) / 100;
	return Math.round((pokok + bunga) / 500) * 500;
}

/** Pinjaman: 34 baris. */
export const LOANS = Array.from({ length: 34 }, (_, i) => {
	const m = rng.pick(MEMBERS.filter((x) => x.status === 'active'));
	const tenor = rng.pick(TENORS);
	const plafon = rng.money(2000000, 45000000, 500000);
	const bunga = rng.pick([1, 1.1, 1.2, 1.25, 1.5]);
	const status = rng.weighted(LOAN_STATUSES, [4, 16, 5, 7, 2]);
	const perBulan = angsuran(plafon, tenor, bunga);
	const startDays = rng.int(20, 520);
	const elapsed = Math.min(tenor, Math.floor(startDays / 30));
	let paidTimes = status === 'paid' ? tenor : status === 'pending' || status === 'rejected' ? 0 : Math.max(1, Math.min(tenor - 1, elapsed));
	let late = 0;
	if (status === 'late') {
		late = rng.int(1, 3);
		paidTimes = Math.max(0, Math.min(tenor - 1, elapsed - late));
	}
	return {
		id: code(34 - i, 'PJM', 4),
		memberId: m.id,
		member: m.name,
		purpose: rng.pick(LOAN_PURPOSES),
		plafon,
		tenor,
		bunga,
		angsuran: perBulan,
		paidTimes: status === 'pending' || status === 'rejected' ? 0 : paidTimes,
		tunggakan: late * perBulan,
		tunggakanBulan: late,
		status,
		date: new Date(REF_DATE.getTime() - (status === 'pending' ? rng.int(0, 6) : startDays) * day).toISOString()
	};
});

/** Jadwal angsuran satu pinjaman. */
export function jadwal(loan) {
	const start = new Date(loan.date);
	return Array.from({ length: loan.tenor }, (_, k) => {
		const due = new Date(start.getTime());
		due.setMonth(due.getMonth() + k + 1);
		const pokok = Math.round(loan.plafon / loan.tenor / 500) * 500;
		const bunga = loan.angsuran - pokok;
		const paid = k < loan.paidTimes;
		const overdue = !paid && loan.status === 'late' && k < loan.paidTimes + loan.tunggakanBulan;
		return { no: k + 1, due: due.toISOString(), pokok, bunga, total: loan.angsuran, state: paid ? 'paid' : overdue ? 'late' : 'due' };
	});
}

/** SHU: pembagi dasar. */
export const SHU_DEFAULT = { pool: 186000000, cadangan: 30, jasaSimpanan: 35, jasaPinjaman: 25, lain: 10 };

/** Komponen SHU per anggota aktif (indeks partisipasi). */
export const SHU_BASE = MEMBERS.filter((m) => m.status !== 'left').map((m) => {
	const bungaDibayar = LOANS.filter((l) => l.memberId === m.id && l.status !== 'pending' && l.status !== 'rejected').reduce((s, l) => s + Math.round(l.paidTimes * (l.angsuran - l.plafon / l.tenor)), 0);
	return { id: m.id, name: m.name, wilayah: m.wilayah, simpanan: m.saldo, bunga: Math.round(bungaDibayar / 100) * 100 };
});

/** Hitung SHU per anggota dari parameter pembagian. */
export function hitungShu(params) {
	const totalSimpanan = SHU_BASE.reduce((s, r) => s + r.simpanan, 0) || 1;
	const totalBunga = SHU_BASE.reduce((s, r) => s + r.bunga, 0) || 1;
	const poolSimpanan = (params.pool * params.jasaSimpanan) / 100;
	const poolPinjaman = (params.pool * params.jasaPinjaman) / 100;
	return SHU_BASE.map((r) => {
		const jasaSimpanan = Math.round(((r.simpanan / totalSimpanan) * poolSimpanan) / 100) * 100;
		const jasaPinjaman = Math.round(((r.bunga / totalBunga) * poolPinjaman) / 100) * 100;
		return { ...r, jasaSimpanan, jasaPinjaman, total: jasaSimpanan + jasaPinjaman };
	});
}

export const AKUN = ['kas_loket', 'simpanan', 'pinjaman', 'jasa_pinjaman', 'biaya_operasional', 'biaya_gaji', 'bazar'];

const kasRng = createRng(1212);
const kasTemplates = [
	['Setoran simpanan wajib harian', 'simpanan', 'in', 2500000, 9000000],
	['Setoran simpanan sukarela', 'simpanan', 'in', 500000, 6000000],
	['Angsuran pinjaman masuk', 'jasa_pinjaman', 'in', 1800000, 12000000],
	['Pencairan pinjaman anggota', 'pinjaman', 'out', 3000000, 30000000],
	['Penarikan simpanan sukarela', 'simpanan', 'out', 300000, 4000000],
	['Listrik dan air kantor', 'biaya_operasional', 'out', 450000, 900000],
	['Gaji staf loket', 'biaya_gaji', 'out', 3200000, 4800000],
	['Bagi hasil bazar anggota', 'bazar', 'in', 250000, 1400000],
	['Alat tulis dan buku tabungan', 'biaya_operasional', 'out', 150000, 700000]
];
const kasRaw = Array.from({ length: 44 }, (_, i) => {
	const tpl = kasRng.weighted(kasTemplates, [8, 6, 8, 5, 3, 1, 1, 2, 2]);
	return {
		id: code(i + 1, 'JRN', 4),
		date: new Date(REF_DATE.getTime() - (44 - i) * 0.62 * day).toISOString(),
		uraian: tpl[0],
		akun: tpl[1],
		arah: tpl[2],
		jumlah: kasRng.money(tpl[3], tpl[4], 50000)
	};
});
let running = 214500000;
/** Jurnal kas: 44 baris, terbaru di atas, dengan saldo berjalan. */
export const KAS = kasRaw
	.map((r) => {
		running += r.arah === 'in' ? r.jumlah : -r.jumlah;
		return { ...r, saldo: running };
	})
	.reverse();

/** Seri 7 hari terakhir: setoran vs penarikan (Rp juta). Label hari = kunci i18n `days.*`. */
export const WEEK = [
	{ day: 'wed', date: 25, setor: 14.2, tarik: 4.1 },
	{ day: 'thu', date: 26, setor: 17.8, tarik: 6.3 },
	{ day: 'fri', date: 27, setor: 21.4, tarik: 5.2 },
	{ day: 'sat', date: 28, setor: 9.6, tarik: 2.4 },
	{ day: 'sun', date: 29, setor: 0, tarik: 0 },
	{ day: 'mon', date: 30, setor: 18.9, tarik: 7.5 },
	{ day: 'tue', date: 1, setor: 12.3, tarik: 3.8 }
];

/** Heatmap jam sibuk loket: 5 hari x 8 jam (08 sampai 15). */
export const HEAT = (() => {
	const r = createRng(77);
	const base = [
		[3, 9, 12, 7, 4, 6, 8, 3],
		[2, 7, 10, 8, 5, 7, 9, 2],
		[3, 8, 11, 9, 5, 8, 10, 3],
		[4, 10, 13, 8, 6, 9, 9, 4],
		[5, 12, 16, 11, 7, 12, 14, 5]
	];
	return base.map((row) => row.map((v) => Math.max(0, v + r.int(-1, 2))));
})();

/** Sparkline KPI (14 titik). */
export const SPARKS = {
	saldoKas: [188, 192, 191, 197, 201, 199, 204, 207, 205, 209, 211, 210, 213, 214.5],
	simpanan: [3.62, 3.64, 3.66, 3.69, 3.7, 3.73, 3.75, 3.77, 3.8, 3.81, 3.84, 3.86, 3.88, 3.9],
	pinjaman: [2.41, 2.43, 2.42, 2.46, 2.48, 2.47, 2.5, 2.52, 2.51, 2.55, 2.57, 2.56, 2.59, 2.61],
	tunggakan: [4.1, 4.3, 4.2, 4.5, 4.4, 4.6, 4.3, 4.2, 4.0, 3.9, 3.8, 3.9, 3.7, 3.6]
};
