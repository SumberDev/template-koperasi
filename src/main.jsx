import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './app.css';
import App from './App.jsx';
import { theme } from './lib/stores/theme.js';
import { ui } from './lib/stores/ui.js';
import { i18n } from './lib/i18n/index.js';
import { basePath } from './lib/utils/paths.js';

// Pulihkan pilihan pengguna SEBELUM render pertama (static/theme-init.js sudah memasang kelas di <html>).
theme.init();
ui.init();
i18n.init();

createRoot(document.getElementById('app')).render(
	<StrictMode>
		<BrowserRouter basename={basePath || '/'}>
			<App />
		</BrowserRouter>
	</StrictMode>
);
