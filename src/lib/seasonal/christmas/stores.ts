import { derived, readable, writable } from 'svelte/store';
import { browser } from '$app/environment';
import { computeChristmasActive } from './config';

/**
 * Single source of truth for "is the Christmas theme on?".
 * Recomputed on every first subscription so a long-running server never serves a stale date.
 */
export const isChristmas = readable<boolean>(computeChristmasActive(), (set) => {
	set(computeChristmasActive());
});

const SNOW_KEY = 'sjcu-snow';

/** ❄ header button cycles: on → blizzard → off. `off` also stops Christmas motion. */
export type SnowMode = 'on' | 'blizzard' | 'off';

function readSnowMode(): SnowMode {
	if (!browser) return 'on';
	try {
		const v = localStorage.getItem(SNOW_KEY);
		return v === 'off' || v === 'blizzard' ? v : 'on';
	} catch {
		return 'on';
	}
}

function applySnowMode(mode: SnowMode) {
	if (!browser) return;
	const root = document.documentElement;
	root.setAttribute('data-xmas-snow', mode);
	if (mode === 'off') root.setAttribute('data-xmas-motion', 'off');
	else root.removeAttribute('data-xmas-motion');
}

function createSnowModeStore() {
	let current = readSnowMode();
	const { subscribe, set } = writable<SnowMode>(current);
	return {
		subscribe,
		cycle() {
			current = current === 'on' ? 'blizzard' : current === 'blizzard' ? 'off' : 'on';
			try {
				localStorage.setItem(SNOW_KEY, current);
			} catch {
				/* storage blocked — keep in-memory value */
			}
			applySnowMode(current);
			set(current);
		},
		/** Re-apply the html attributes (e.g. after mount). */
		sync() {
			applySnowMode(current);
		},
	};
}

export const snowMode = createSnowModeStore();

/** Snow + Christmas motion on (any mode except off). */
export const snowEnabled = derived(snowMode, (m) => m !== 'off');

export function prefersReducedMotion(): boolean {
	return browser && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Motion allowed = user toggle on AND OS not asking for reduced motion. Browser-only. */
export function motionAllowed(): boolean {
	if (!browser) return false;
	return !prefersReducedMotion() && document.documentElement.getAttribute('data-xmas-motion') !== 'off';
}
