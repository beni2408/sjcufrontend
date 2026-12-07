/**
 * Christmas recolour engine (runtime, flag-gated).
 *
 * The original design hard-codes ~400 purple literals inside component <style> blocks,
 * app.css and inline styles. Rather than editing every component, while the Christmas
 * theme is active we:
 *   1. read every same-origin stylesheet, and for each rule that contains a purple colour
 *      emit a copy with Christmas red/green colours, scoped under
 *      :where(html[data-season="christmas"]) — zero extra specificity, appended last, so it
 *      beats the original but loses to the hand-written rules in christmas.css;
 *   2. rewrite purple colours in inline style / SVG fill / stroke attributes.
 * Nothing runs when the flag is off, so the original design is untouched.
 */

type RGB = [number, number, number];

/* purple → Christmas. Deep purples → red, light/lavender purples → green, indigo → ink. */
const RGB_MAP: Record<string, RGB> = {
	'124,58,237': [200, 16, 46],    // #7c3aed primary
	'109,40,217': [170, 14, 40],    // #6d28d9
	'91,33,182': [150, 12, 34],     // #5b21b6
	'76,29,149': [120, 10, 28],     // #4c1d95
	'147,51,234': [214, 40, 60],    // #9333ea
	'126,34,206': [190, 20, 45],    // #7e22ce
	'139,92,246': [31, 138, 76],    // #8b5cf6 → pine
	'168,85,247': [38, 150, 84],    // #a855f7
	'157,78,221': [29, 107, 63],    // #9d4edd
	'167,139,250': [120, 205, 150], // #a78bfa → light pine
	'192,132,252': [130, 210, 160], // #c084fc
	'196,181,253': [185, 232, 200], // #c4b5fd
	'30,27,75': [17, 22, 19],       // #1e1b4b indigo → ink
	'232,216,255': [228, 243, 233], // #e8d8ff lavender → mint
	'214,190,252': [205, 225, 212], // #d6befc
	'237,228,253': [236, 242, 238],
	'243,237,255': [240, 244, 241],
	'253,248,255': [250, 252, 250],
	// near-black indigo panels (chat, overlays) → neutral night
	'5,2,20': [6, 9, 7],
	'13,13,35': [13, 17, 15],
	'8,6,24': [8, 12, 10],
	'9,7,26': [9, 13, 11],
	'3,1,20': [4, 7, 5],
	'20,16,50': [18, 24, 20],
	'15,10,40': [14, 19, 16],
	'15,12,35': [14, 19, 16],
	'10,10,26': [10, 14, 12],
	'10,8,28': [10, 14, 12],
	'10,5,30': [10, 13, 11],
	'248,244,255': [248, 250, 248],
	'245,243,255': [245, 248, 246],
};

const toHex = ([r, g, b]: RGB) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
const HEX_MAP: Record<string, string> = {};
for (const [k, v] of Object.entries(RGB_MAP)) {
	const [r, g, b] = k.split(',').map(Number);
	HEX_MAP[toHex([r, g, b])] = toHex(v);
}

const HEX_RE = new RegExp(`(${Object.keys(HEX_MAP).join('|')})\\b`, 'gi');
const RGB_RE = /rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*([,/][^)]*)?\)/gi;
const RGB_SPACE_RE = /rgba?\(\s*(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})\s*(\/[^)]*)?\)/gi;

export function hasPurple(text: string): boolean {
	if (!text) return false;
	HEX_RE.lastIndex = 0;
	if (HEX_RE.test(text)) return true;
	for (const re of [RGB_RE, RGB_SPACE_RE]) {
		re.lastIndex = 0;
		let m: RegExpExecArray | null;
		while ((m = re.exec(text))) if (RGB_MAP[`${+m[1]},${+m[2]},${+m[3]}`]) return true;
	}
	return false;
}

export function recolor(text: string): string {
	return text
		.replace(HEX_RE, (h) => HEX_MAP[h.toLowerCase()] ?? h)
		.replace(RGB_RE, (all, r, g, b, rest = '') => {
			const to = RGB_MAP[`${+r},${+g},${+b}`];
			if (!to) return all;
			const fn = all.slice(0, all.indexOf('(')).toLowerCase();
			return `${fn}(${to[0]}, ${to[1]}, ${to[2]}${rest})`;
		})
		.replace(RGB_SPACE_RE, (all, r, g, b, rest = '') => {
			const to = RGB_MAP[`${+r},${+g},${+b}`];
			if (!to) return all;
			const fn = all.slice(0, all.indexOf('(')).toLowerCase();
			return `${fn}(${to[0]} ${to[1]} ${to[2]}${rest ? ' ' + rest.trim() : ''})`;
		});
}

const SCOPE = ':where(html[data-season="christmas"])';

function scopeSelector(sel: string): string {
	return sel
		.split(',')
		.map((raw) => {
			const s = raw.trim();
			if (!s) return s;
			if (s.startsWith(':root')) return SCOPE + s.slice(5);
			if (s.startsWith('html')) return SCOPE + s.slice(4);
			if (s.startsWith('[data-theme') || s.startsWith('[data-season')) return SCOPE + s;
			return `${SCOPE} ${s}`;
		})
		.join(', ');
}

function rulesFrom(list: CSSRuleList, out: string[]) {
	for (const rule of Array.from(list)) {
		if (rule instanceof CSSStyleRule) {
			const text = rule.style.cssText;
			if (!hasPurple(text)) continue;
			const decls: string[] = [];
			for (let i = 0; i < rule.style.length; i++) {
				const prop = rule.style.item(i);
				const val = rule.style.getPropertyValue(prop);
				if (!hasPurple(val)) continue;
				const imp = rule.style.getPropertyPriority(prop) ? ' !important' : '';
				decls.push(`${prop}: ${recolor(val)}${imp};`);
			}
			if (decls.length) out.push(`${scopeSelector(rule.selectorText)} { ${decls.join(' ')} }`);
		} else if (rule instanceof CSSMediaRule) {
			const inner: string[] = [];
			rulesFrom(rule.cssRules, inner);
			if (inner.length) out.push(`@media ${rule.conditionText} { ${inner.join('\n')} }`);
		} else if (typeof CSSSupportsRule !== 'undefined' && rule instanceof CSSSupportsRule) {
			const inner: string[] = [];
			rulesFrom(rule.cssRules, inner);
			if (inner.length) out.push(`@supports ${rule.conditionText} { ${inner.join('\n')} }`);
		} else if (typeof CSSLayerBlockRule !== 'undefined' && rule instanceof CSSLayerBlockRule) {
			rulesFrom(rule.cssRules, out);
		}
	}
}

const ATTRS = ['style', 'fill', 'stroke', 'stop-color'];

function recolorElement(el: Element) {
	for (const a of ATTRS) {
		const v = el.getAttribute(a);
		if (v && hasPurple(v)) el.setAttribute(a, recolor(v));
	}
}

/** Installs the recolour layer. Returns a cleanup function. */
export function installRecolor(): () => void {
	const styleEl = document.createElement('style');
	styleEl.id = 'xmas-recolor';
	let timer = 0;

	const rebuild = () => {
		const out: string[] = [];
		for (const sheet of Array.from(document.styleSheets)) {
			if (sheet.ownerNode === styleEl) continue;
			let list: CSSRuleList;
			try {
				list = sheet.cssRules;
			} catch {
				continue; // cross-origin (e.g. Google Fonts)
			}
			rulesFrom(list, out);
		}
		styleEl.textContent = out.join('\n');
		document.head.appendChild(styleEl); // always last
	};
	const schedule = () => {
		clearTimeout(timer);
		timer = window.setTimeout(rebuild, 60);
	};

	rebuild();
	document.querySelectorAll(ATTRS.map((a) => `[${a}]`).join(',')).forEach(recolorElement);

	// new stylesheets (route chunks / HMR) → rebuild; new or restyled nodes → recolour inline
	const headObs = new MutationObserver((muts) => {
		for (const m of muts) {
			for (const n of Array.from(m.addedNodes)) {
				if (n === styleEl) continue;
				if (n instanceof HTMLLinkElement) n.addEventListener('load', schedule, { once: true });
				if (n instanceof HTMLStyleElement || n instanceof HTMLLinkElement) schedule();
			}
		}
	});
	headObs.observe(document.head, { childList: true });

	const bodyObs = new MutationObserver((muts) => {
		for (const m of muts) {
			if (m.type === 'attributes') {
				recolorElement(m.target as Element);
			} else {
				for (const n of Array.from(m.addedNodes)) {
					if (!(n instanceof Element)) continue;
					recolorElement(n);
					n.querySelectorAll(ATTRS.map((a) => `[${a}]`).join(',')).forEach(recolorElement);
				}
			}
		}
	});
	bodyObs.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ATTRS });

	return () => {
		clearTimeout(timer);
		headObs.disconnect();
		bodyObs.disconnect();
		styleEl.remove();
	};
}
