import { useSyncExternalStore } from 'react';

/**
 * Store eksternal mini (pengganti rune $state Svelte). Dipakai theme, ui, toast, i18n.
 *   const counter = createStore(0);
 *   counter.set((n) => n + 1);
 *   const n = useStore(counter);               // di komponen: ikut render ulang saat berubah
 *   const dark = useStore(theme.store, (s) => s.dark); // selector HARUS mengembalikan nilai stabil (primitif / objek yang sama)
 * @template T
 * @param {T} initial
 */
export function createStore(initial) {
	let state = initial;
	const subs = new Set();
	return {
		/** @returns {T} */
		get: () => state,
		/** @param {T | ((prev: T) => T)} next */
		set(next) {
			const value = typeof next === 'function' ? /** @type {(prev: T) => T} */ (next)(state) : next;
			if (Object.is(value, state)) return;
			state = value;
			for (const fn of subs) fn();
		},
		/** @param {() => void} fn */
		subscribe(fn) {
			subs.add(fn);
			return () => subs.delete(fn);
		}
	};
}

/**
 * @template T, R
 * @param {{ get: () => T, subscribe: (fn: () => void) => () => void }} store
 * @param {(state: T) => R} [selector]
 * @returns {R}
 */
export function useStore(store, selector = (s) => /** @type {any} */ (s)) {
	return useSyncExternalStore(store.subscribe, () => selector(store.get()));
}
