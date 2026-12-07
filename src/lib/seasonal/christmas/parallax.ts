/**
 * Christmas parallax (flag-gated, decorative only).
 * - Adds pine boughs with baubles, holly, bells, stars and snowflakes at the edges of every
 *   public section, plus a snow-drift edge at each section's bottom.
 * - Moves anything marked [data-xmas-speed] with the CSS `translate` property (so it composes
 *   with existing transform animations) at its own speed while scrolling.
 * All injected nodes are aria-hidden, pointer-events:none, and removed on cleanup.
 */

const INK = '#111111';
const RED = '#c8102e';
const GREEN = '#1d7a45';
const LEAF = '#2a9a5a';

function bough(): string {
	// needles along a gently curving stem, outlined in ink
	let needles = '';
	for (let x = 0; x <= 226; x += 7) {
		const y = 18 + Math.sin(x / 70) * 8 + x * 0.04;
		const l = 11 + ((x * 13) % 7);
		needles += `M${x} ${y.toFixed(1)} l${l * 0.75} ${-l} M${x} ${y.toFixed(1)} l${l * 0.75} ${l} `;
	}
	const bauble = (x: number, len: number, r: number, fill: string) => {
		const y = 18 + Math.sin(x / 70) * 8 + x * 0.04;
		const by = y + len;
		return `<path d="M${x} ${y.toFixed(1)} V${(by - r - 4).toFixed(1)}" stroke="${INK}" stroke-width="1.5"/>
			<rect x="${x - 4}" y="${(by - r - 5).toFixed(1)}" width="8" height="6" fill="#e9e4d8" stroke="${INK}" stroke-width="1.5"/>
			<circle cx="${x}" cy="${by.toFixed(1)}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="2"/>
			<path d="M${x - r * 0.5} ${(by - r * 0.35).toFixed(1)} q${r * 0.25} ${-r * 0.35} ${r * 0.6} ${-r * 0.4}" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`;
	};
	return `<svg viewBox="-10 -10 260 150" width="260" height="150">
		<path d="${needles}" stroke="${INK}" stroke-width="5.5" stroke-linecap="round" fill="none"/>
		<path d="${needles}" stroke="${GREEN}" stroke-width="3.2" stroke-linecap="round" fill="none"/>
		<path d="M-10 18 Q 120 34 236 26" stroke="#5b3a24" stroke-width="4" fill="none" stroke-linecap="round"/>
		${bauble(64, 44, 13, RED)}${bauble(132, 74, 10, '#ffffff')}${bauble(196, 36, 12, GREEN)}
	</svg>`;
}

const HOLLY = `<svg viewBox="0 0 130 90" width="130" height="90">
	<path d="M64 52 Q50 40 52 26 Q44 30 36 22 Q36 32 26 34 Q32 40 24 48 Q36 48 38 58 Q44 50 52 56 Q54 50 64 52 Z" fill="${LEAF}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
	<path d="M66 52 Q80 42 80 28 Q86 34 96 28 Q94 38 104 42 Q96 46 102 56 Q90 54 86 64 Q82 56 74 60 Q72 54 66 52 Z" fill="${GREEN}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
	<path d="M64 52 L44 36 M66 52 L88 40" stroke="${INK}" stroke-width="1.4"/>
	<circle cx="58" cy="58" r="7" fill="${RED}" stroke="${INK}" stroke-width="2"/>
	<circle cx="70" cy="60" r="7" fill="${RED}" stroke="${INK}" stroke-width="2"/>
	<circle cx="64" cy="49" r="7" fill="${RED}" stroke="${INK}" stroke-width="2"/>
	<circle cx="61" cy="47" r="2" fill="#fff"/>
</svg>`;

const BELLS = `<svg viewBox="0 0 110 100" width="110" height="100">
	<path d="M55 6 V22" stroke="${INK}" stroke-width="2"/>
	<path d="M30 70 Q30 40 46 34 Q50 26 56 30 Q60 26 64 34 Q66 38 62 40 Q48 44 46 74 Z" fill="#e9e4d8" stroke="${INK}" stroke-width="2.2" transform="rotate(-14 46 52)"/>
	<path d="M80 70 Q80 40 64 34 Q60 26 54 30 Q50 26 46 34 Q44 38 48 40 Q62 44 64 74 Z" fill="#e9e4d8" stroke="${INK}" stroke-width="2.2" transform="rotate(14 64 52)"/>
	<path d="M40 24 Q55 34 70 24 Q62 18 55 24 Q48 18 40 24 Z" fill="${RED}" stroke="${INK}" stroke-width="2"/>
	<path d="M55 24 L46 40 M55 24 L64 40" stroke="${RED}" stroke-width="4" stroke-linecap="round"/>
</svg>`;

const STAR = (fill: string) => `<svg viewBox="0 0 24 24" width="34" height="34">
	<path d="M12 0 L13.6 10.4 L24 12 L13.6 13.6 L12 24 L10.4 13.6 L0 12 L10.4 10.4 Z" fill="${fill}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>
</svg>`;

const FLAKE = `<svg viewBox="-12 -12 24 24" width="30" height="30">
	<g stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none">
		${[0, 60, 120].map((a) => `<path transform="rotate(${a})" d="M0 -11 V11 M-3 -8 L0 -5 L3 -8 M-3 8 L0 5 L3 8"/>`).join('')}
	</g>
</svg>`;

const DRIFT = `<svg viewBox="0 0 1200 28" preserveAspectRatio="none" width="100%" height="28">
	<path d="M0 28 V14 Q40 4 90 12 T190 10 T300 14 T420 8 T540 13 T660 9 T780 14 T900 8 T1020 13 T1120 9 T1200 12 V28 Z" fill="#ffffff"/>
	<path d="M0 14 Q40 4 90 12 T190 10 T300 14 T420 8 T540 13 T660 9 T780 14 T900 8 T1020 13 T1120 9 T1200 12" stroke="${INK}" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>
</svg>`;

type Item = { html: string; cls: string; speed: number };

function itemsFor(i: number): Item[] {
	const left = i % 2 === 0;
	const side = left ? 'l' : 'r';
	const other = left ? 'r' : 'l';
	const extra: Item = i % 3 === 1
		? { html: BELLS, cls: `xmas-px-bells xmas-px-${other}-top`, speed: 0.16 }
		: { html: STAR(i % 2 ? RED : '#ffffff'), cls: `xmas-px-float xmas-px-${other}-mid`, speed: 0.32 };
	return [
		{ html: bough(), cls: `xmas-px-bough xmas-px-${side}-top`, speed: 0.12 },
		{ html: HOLLY, cls: `xmas-px-holly xmas-px-${other}-bottom`, speed: -0.1 },
		{ html: FLAKE, cls: `xmas-px-float xmas-px-flake xmas-px-${side}-mid`, speed: 0.38 },
		extra,
	];
}

export function installParallax(): () => void {
	const injected: Element[] = [];
	let tracked: HTMLElement[] = [];
	let raf = 0;
	const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	function decorate() {
		const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section')).filter(
			(s) => !s.hasAttribute('data-xmas-decor') && s.id !== 'hero' && !s.classList.contains('xmas-film'),
		);
		sections.forEach((sec, i) => {
			sec.dataset.xmasDecor = '';
			const layer = document.createElement('div');
			layer.className = 'xmas-px-layer';
			layer.setAttribute('aria-hidden', 'true');
			for (const it of itemsFor(i)) {
				const el = document.createElement('div');
				el.className = `xmas-px ${it.cls}`;
				el.dataset.xmasSpeed = String(it.speed);
				el.innerHTML = it.html;
				layer.appendChild(el);
			}
			sec.appendChild(layer);
			injected.push(layer);
		});
		// snow-drift edge at the bottom of every section (incl. hero)
		document.querySelectorAll<HTMLElement>('main > section:not([data-xmas-drift])').forEach((sec) => {
			sec.dataset.xmasDrift = '';
			const d = document.createElement('div');
			d.className = 'xmas-drift';
			d.setAttribute('aria-hidden', 'true');
			d.innerHTML = DRIFT;
			sec.appendChild(d);
			injected.push(d);
		});
		tracked = Array.from(document.querySelectorAll<HTMLElement>('[data-xmas-speed]'));
	}

	function update() {
		raf = 0;
		if (reduce || document.documentElement.getAttribute('data-xmas-motion') === 'off') {
			for (const el of tracked) el.style.translate = '';
			return;
		}
		const vh = window.innerHeight;
		for (const el of tracked) {
			const host = (el.closest('section') ?? el.parentElement) as HTMLElement | null;
			if (!host) continue;
			const r = host.getBoundingClientRect();
			if (r.bottom < -200 || r.top > vh + 200) continue;
			const delta = r.top + r.height / 2 - vh / 2;
			const speed = Number(el.dataset.xmasSpeed) || 0;
			el.style.translate = `0 ${(-delta * speed).toFixed(1)}px`;
		}
	}
	const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };

	decorate();
	update();
	const rescan = window.setInterval(() => { decorate(); onScroll(); }, 1500);
	window.addEventListener('scroll', onScroll, { passive: true });
	window.addEventListener('resize', onScroll);

	return () => {
		clearInterval(rescan);
		cancelAnimationFrame(raf);
		window.removeEventListener('scroll', onScroll);
		window.removeEventListener('resize', onScroll);
		for (const el of tracked) el.style.translate = '';
		for (const n of injected) n.remove();
		document.querySelectorAll<HTMLElement>('[data-xmas-decor], [data-xmas-drift]').forEach((s) => {
			delete s.dataset.xmasDecor;
			delete s.dataset.xmasDrift;
		});
	};
}
