import { useEffect, useState } from 'react';

/** Hook media query. Nilai awal dibaca langsung (SPA, tanpa SSR). @param {string} query */
export function useMedia(query) {
	const [match, setMatch] = useState(() => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false));
	useEffect(() => {
		const mq = window.matchMedia(query);
		const on = () => setMatch(mq.matches);
		on();
		mq.addEventListener('change', on);
		return () => mq.removeEventListener('change', on);
	}, [query]);
	return match;
}
