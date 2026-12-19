import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { toRoute } from './paths.js';

/**
 * Navigasi programatik dengan href hasil link(), pengganti goto() SvelteKit.
 *   const goto = useGoto();
 *   goto(link('/dashboard'));
 */
export function useGoto() {
	const navigate = useNavigate();
	return useCallback(
		/** @param {string} href @param {{ replace?: boolean }} [opts] */
		(href, opts) => {
			const to = toRoute(href);
			if (to == null) window.location.assign(href);
			else navigate(to, opts);
		},
		[navigate]
	);
}
