/**
 * Daftar rute aplikasi (React Router, mode deklaratif).
 *
 * PENTING:
 * - Tulis setiap rute dengan path ABSOLUT literal, mis. path="/dashboard/stok". vite.config.js membaca
 *   atribut path="/..." di file ini untuk membuat build/<rute>/index.html (dipakai QA & server statis).
 * - Landing dimuat langsung (eager) supaya cepat tampil; halaman lain lazy (chunk terpisah) supaya JS awal kecil.
 * - <App> berlangganan bahasa aktif: ganti bahasa = seluruh pohon dirender ulang, jadi t() di mana pun ikut berganti.
 */
import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route } from 'react-router';
import Landing from './routes/Landing.jsx';
import AuthLayout from './routes/auth/AuthLayout.jsx';
import AppShell from './lib/layout/AppShell.jsx';
import Toaster from './lib/components/Toaster.jsx';
import { i18n, t, useI18n } from './lib/i18n/index.js';

const Login = lazy(() => import('./routes/auth/Login.jsx'));
const Register = lazy(() => import('./routes/auth/Register.jsx'));
const ForgotPassword = lazy(() => import('./routes/auth/ForgotPassword.jsx'));
const Dashboard = lazy(() => import('./routes/dashboard/Dashboard.jsx'));
const Anggota = lazy(() => import('./routes/dashboard/Anggota.jsx'));
const Simpanan = lazy(() => import('./routes/dashboard/Simpanan.jsx'));
const Pinjaman = lazy(() => import('./routes/dashboard/Pinjaman.jsx'));
const Shu = lazy(() => import('./routes/dashboard/Shu.jsx'));
const Kas = lazy(() => import('./routes/dashboard/Kas.jsx'));
const NotFound = lazy(() => import('./routes/NotFound.jsx'));

export default function App() {
	useI18n();

	// Render pertama selesai: buka tirai data-i18n-pending (lihat static/theme-init.js & app.css).
	useEffect(() => {
		i18n.ready();
	}, []);

	return (
		<>
			<meta name="description" content={t('meta.description')} />
			<Suspense fallback={null}>
				<Routes>
					<Route path="/" element={<Landing />} />
					<Route element={<AuthLayout />}>
						<Route path="/login" element={<Login />} />
						<Route path="/register" element={<Register />} />
						<Route path="/forgot-password" element={<ForgotPassword />} />
					</Route>
					<Route path="/dashboard" element={<AppShell />}>
						<Route index element={<Dashboard />} />
						<Route path="/dashboard/anggota" element={<Anggota />} />
						<Route path="/dashboard/simpanan" element={<Simpanan />} />
						<Route path="/dashboard/pinjaman" element={<Pinjaman />} />
						<Route path="/dashboard/shu" element={<Shu />} />
						<Route path="/dashboard/kas" element={<Kas />} />
					</Route>
					<Route path="*" element={<NotFound />} />
				</Routes>
			</Suspense>
			<Toaster />
		</>
	);
}
