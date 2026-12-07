import { env } from '$env/dynamic/public';

export type SeasonMode = 'christmas' | 'auto' | 'off';

/** Reads PUBLIC_SEASONAL_THEME. Missing/unknown values behave as `auto`. */
export function getSeasonMode(): SeasonMode {
	const v = (env.PUBLIC_SEASONAL_THEME ?? 'auto').trim().toLowerCase();
	return v === 'christmas' || v === 'off' ? v : 'auto';
}

/** Dec 1 → Jan 6 (Epiphany), in the given date's local time. */
export function inChristmasWindow(d: Date = new Date()): boolean {
	const m = d.getMonth();
	return m === 11 || (m === 0 && d.getDate() <= 6);
}

export function computeChristmasActive(d: Date = new Date()): boolean {
	const mode = getSeasonMode();
	if (mode === 'christmas') return true;
	if (mode === 'off') return false;
	return inChristmasWindow(d);
}

/** Whole days until the next Dec 25; 0 = Christmas Day (or the Christmastide that follows, until Jan 6). */
export function daysUntilChristmas(now: Date = new Date()): number {
	const m = now.getMonth();
	const day = now.getDate();
	if ((m === 11 && day >= 25) || (m === 0 && day <= 6)) return 0;
	const today = new Date(now.getFullYear(), m, day);
	const target = new Date(now.getFullYear(), 11, 25);
	return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}
