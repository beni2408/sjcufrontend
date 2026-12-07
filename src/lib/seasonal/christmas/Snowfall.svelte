<script lang="ts">
	/*
	 * Snow engine (canvas, pointer-events:none).
	 * - 3 depth layers: far dust, mid flakes, near rotating 6-arm crystals; scroll parallax per layer
	 * - wind gusts, cursor repel + cursor flake trail
	 * - snow heaps ("kuviyal") sit on every card from the start, grow as flakes settle, lip over the
	 *   corners with icicles; a ground drift builds at the bottom; the mouse can sweep heaps away
	 * - reduced motion: no falling snow, heaps stay as static decoration
	 * - blizzard mode: denser, faster, constant driving wind
	 */
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from './stores';

	let { lite = false, blizzard = false } = $props<{ lite?: boolean; blizzard?: boolean }>();

	let canvas: HTMLCanvasElement = null!;

	type Flake = {
		x: number; y: number; py: number; r: number; vy: number;
		phase: number; sway: number; a: number; layer: 0 | 1 | 2; rot: number; vr: number;
	};
	type Puff = { x: number; y: number; vx: number; vy: number; life: number; decay: number; r: number; g: number };
	type Surface = { x: number; y: number; w: number; max: number; bins: Float32Array; ice: Float32Array | null };

	const BIN = 6;
	const SMALL = '.btn-primary, .btn-outline, .tag-shimmer';
	const BAND = '.xmas-verse, footer';
	const PUBLIC_SURFACES =
		'.glass-card, .glass-card-hover, .card-ripple, .event-card, .audition-card, .film-card, .upcoming-active-card, .member-card, .partner-card, .testimonial-card, .xmas-diorama, .xmas-cube-card, ' +
		BAND + ', ' + SMALL;
	const ADMIN_SURFACES = '.admin-card, .stat-card';
	const PARALLAX = [0.08, 0.22, 0.55];   // share of scroll delta each layer moves with
	const WIND_GAIN = [0.45, 0.75, 1.25];

	onMount(() => {
		const still = prefersReducedMotion();   // static heaps only
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		let w = 0, h = 0, dpr = 1, baseCap = 160;
		const flakes: Flake[] = [];
		const puffs: Puff[] = [];
		let raf = 0, running = false, t = 0;
		let boost = 0, scrollWind = 0;
		let gust = 0, gustTarget = 0, nextGust = 240 + Math.random() * 480;
		let lastY = window.scrollY;
		let isLight = document.documentElement.getAttribute('data-theme') === 'light';

		const piles = new WeakMap<Element, Float32Array>();
		const icicles = new WeakMap<Element, Float32Array>();
		let candidates: Element[] = [];
		let surfaces: Surface[] = [];
		let ground = new Float32Array(0);
		let groundMax = 22;
		const pileMax = lite ? 12 : 40;
		let mx = -999, my = -999, mouseMoved = false, trailTick = 0;

		const pickLayer = (): 0 | 1 | 2 => {
			const r = Math.random();
			return r < 0.45 ? 0 : r < 0.86 ? 1 : 2;
		};
		const makeFlake = (randomY: boolean): Flake => {
			const layer = pickLayer();
			const y = randomY ? Math.random() * h : -14 - Math.random() * 40;
			const base = {
				x: Math.random() * w, y, py: y, layer,
				phase: Math.random() * Math.PI * 2,
				sway: 0.004 + Math.random() * 0.01,
				rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.02,
			};
			if (layer === 0) return { ...base, r: 0.6 + Math.random() * 0.6, vy: 0.22 + Math.random() * 0.25, a: 0.3 + Math.random() * 0.25 };
			if (layer === 1) return { ...base, r: 1.2 + Math.random() * 1.4, vy: 0.5 + Math.random() * 0.45, a: 0.55 + Math.random() * 0.35 };
			return { ...base, r: 4.5 + Math.random() * 4.5, vy: 0.95 + Math.random() * 0.6, a: 0.7 + Math.random() * 0.25 };
		};

		const capFor = () => Math.round(baseCap * (blizzard ? (lite ? 1.6 : 2.1) : 1));

		function resize() {
			dpr = Math.min(window.devicePixelRatio || 1, 2);
			w = window.innerWidth;
			h = window.innerHeight;
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
			canvas.style.width = `${w}px`;
			canvas.style.height = `${h}px`;
			ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
			baseCap = lite ? (w < 768 ? 30 : 70) : (w < 768 ? 80 : 230);
			groundMax = w < 768 ? 14 : 24;
			const g = new Float32Array(Math.ceil(w / BIN) + 1);
			g.set(ground.subarray(0, Math.min(ground.length, g.length)));
			ground = g;
		}

		function syncCount() {
			const cap = capFor();
			if (flakes.length > cap) flakes.length = cap;
			while (flakes.length < cap) flakes.push(makeFlake(flakes.length < cap * 0.6));
		}

		function collect() {
			candidates = Array.from(document.querySelectorAll(lite ? ADMIN_SURFACES : PUBLIC_SURFACES));
		}

		function maxFor(el: Element, width: number): number {
			if (el.matches(SMALL)) return 7;
			if (el.matches(BAND)) return w < 768 ? 10 : 16;
			const m = Math.max(16, Math.min(pileMax, width * 0.1));
			return w < 768 ? m * 0.75 : m;
		}

		/* A natural heap ("kuviyal"): thin blanket, one big drift + a few lumps, ripples, soft-capped */
		function seedHeap(bins: Float32Array, max: number) {
			const n = bins.length;
			const blanket = max * (0.1 + Math.random() * 0.08);
			const mounds = [
				{ c: n * (0.25 + Math.random() * 0.5), hgt: max * (0.65 + Math.random() * 0.3), sd: n * (0.1 + Math.random() * 0.08) },
				...Array.from({ length: 2 + Math.floor(Math.random() * 3) }, () => ({
					c: n * (0.06 + Math.random() * 0.88),
					hgt: max * (0.25 + Math.random() * 0.35),
					sd: n * (0.035 + Math.random() * 0.06),
				})),
			];
			const f1 = 0.35 + Math.random() * 0.3, f2 = 0.9 + Math.random() * 0.6, ph = Math.random() * 6;
			for (let i = 0; i < n; i++) {
				let v = blanket + Math.sin(i * f1 + ph) * 0.9 + Math.sin(i * f2) * 0.5;
				for (const m of mounds) v += m.hgt * Math.exp(-((i - m.c) ** 2) / (2 * m.sd * m.sd));
				const edge = Math.min(1, Math.min(i, n - 1 - i) / Math.max(1, n * 0.06));
				bins[i] = Math.max(1, max * 0.92 * Math.tanh((v * (0.45 + 0.55 * edge)) / (max * 0.92)));
			}
		}

		function measure() {
			surfaces = [];
			for (const el of candidates) {
				const r = el.getBoundingClientRect();
				if (r.width < 60 || r.height < 24 || r.bottom < 0 || r.top > h + 30 || r.top < -30) continue;
				const n = Math.ceil(r.width / BIN) + 1;
				const max = maxFor(el, r.width);
				let bins = piles.get(el);
				if (!bins || bins.length !== n) {
					const nb = new Float32Array(n);
					if (bins) nb.set(bins.subarray(0, Math.min(bins.length, n)));
					else seedHeap(nb, max);
					bins = nb;
					piles.set(el, bins);
				}
				let ice: Float32Array | null = null;
				if (r.width >= 120 && !el.matches(SMALL)) {
					ice = icicles.get(el) ?? null;
					if (!ice) {
						ice = Float32Array.from({ length: 6 }, () => 3 + Math.random() * (lite ? 5 : 9));
						icicles.set(el, ice);
					}
				}
				surfaces.push({ x: r.left, y: r.top, w: r.width, max, bins, ice });
			}
		}

		function deposit(bins: Float32Array, i: number, amt: number, max: number) {
			for (let k = -2; k <= 2; k++) {
				const j = i + k;
				if (j < 0 || j >= bins.length) continue;
				const fall = k === 0 ? 1 : Math.abs(k) === 1 ? 0.55 : 0.2;
				bins[j] = Math.min(max, bins[j] + amt * fall);
			}
			for (let j = Math.max(1, i - 3); j < Math.min(bins.length - 1, i + 4); j++) {
				const dl = bins[j] - bins[j - 1], dr = bins[j] - bins[j + 1];
				if (dl > 2.4) { bins[j] -= dl * 0.25; bins[j - 1] += dl * 0.25; }
				if (dr > 2.4) { bins[j] -= dr * 0.25; bins[j + 1] += dr * 0.25; }
			}
		}

		function puff(x: number, y: number, vx: number, vy: number, gravity = 0.08, decay = 0.025, r = 0.8 + Math.random() * 1.4) {
			if (puffs.length < 220) puffs.push({ x, y, vx, vy, life: 1, decay, r, g: gravity });
		}

		function sweep(bins: Float32Array, x0: number, top: number, max: number) {
			if (mx < x0 - 12 || my < top - max - 14 || my > top + 10) return;
			const c = Math.round((mx - x0) / BIN);
			for (let k = -3; k <= 3; k++) {
				const j = c + k;
				if (j < 0 || j >= bins.length || bins[j] < 0.6) continue;
				bins[j] -= bins[j] * 0.7;
				if (Math.random() < 0.6) puff(x0 + j * BIN, top - bins[j] - 2, (Math.random() - 0.5) * 2.4, -1 - Math.random() * 1.8);
			}
		}

		function heapPath(x0: number, x1: number, base: number, bins: Float32Array, lip: boolean) {
			const n = bins.length;
			const px = (i: number) => Math.min(x0 + i * BIN, x1);
			const py = (i: number) => base - bins[i];
			ctx!.beginPath();
			if (lip) {
				ctx!.moveTo(x0 - 3, base + 4);
				ctx!.quadraticCurveTo(x0 - 5, py(0) + 1, x0, py(0));
			} else {
				ctx!.moveTo(x0, base);
				ctx!.lineTo(x0, py(0));
			}
			for (let i = 1; i < n - 1; i++) {
				const mxp = (px(i) + px(i + 1)) / 2, myp = (py(i) + py(i + 1)) / 2;
				ctx!.quadraticCurveTo(px(i), py(i), mxp, myp);
			}
			ctx!.lineTo(x1, py(n - 1));
			if (lip) {
				ctx!.quadraticCurveTo(x1 + 5, py(n - 1) + 1, x1 + 3, base + 4);
				ctx!.quadraticCurveTo((x0 + x1) / 2, base + 1, x0 - 3, base + 4);
			} else {
				ctx!.lineTo(x1, base);
			}
			ctx!.closePath();
		}

		function drawPile(x0: number, base: number, bins: Float32Array, width?: number, ice?: Float32Array | null) {
			let peak = 0, peakI = 0;
			for (let i = 0; i < bins.length; i++) if (bins[i] > peak) { peak = bins[i]; peakI = i; }
			if (peak < 0.4) return;
			const x1 = width !== undefined ? x0 + width : x0 + (bins.length - 1) * BIN;
			const lip = width !== undefined;

			// icicles hanging from the heap's lips (drawn first, heap covers their roots)
			if (ice && peak > 3) {
				ctx!.fillStyle = '#e6f0ff';
				ctx!.strokeStyle = '#111111';
				ctx!.lineWidth = 1.2;
				for (let k = 0; k < ice.length; k++) {
					const left = k < 3;
					const ix = left ? x0 + 2 + k * 7 : x1 - 2 - (k - 3) * 7;
					const len = ice[k] * Math.min(1, peak / 10);
					ctx!.beginPath();
					ctx!.moveTo(ix - 2.5, base + 2);
					ctx!.lineTo(ix, base + 2 + len);
					ctx!.lineTo(ix + 2.5, base + 2);
					ctx!.closePath();
					ctx!.fill();
					ctx!.stroke();
				}
			}

			const grad = ctx!.createLinearGradient(0, base - peak, 0, base + 3);
			grad.addColorStop(0, '#ffffff');
			grad.addColorStop(0.55, '#f6f9ff');
			grad.addColorStop(1, isLight ? '#d6e2f5' : '#c3d2ea');
			ctx!.fillStyle = grad;
			ctx!.strokeStyle = '#111111';
			ctx!.lineWidth = lip ? 1.8 : 1.5;
			heapPath(x0, x1, base, bins, lip);
			ctx!.fill();
			ctx!.stroke();

			// occasional glint on settled snow
			if (!still && peak > 3 && Math.random() < 0.05) {
				const gx = x0 + peakI * BIN + (Math.random() - 0.5) * 30;
				const gi = Math.max(0, Math.min(bins.length - 1, Math.round((gx - x0) / BIN)));
				const gy = base - bins[gi] + 3;
				ctx!.save();
				ctx!.strokeStyle = isLight ? '#c8102e' : '#e0283f';
				ctx!.lineWidth = 1;
				ctx!.beginPath();
				ctx!.moveTo(gx - 3, gy); ctx!.lineTo(gx + 3, gy);
				ctx!.moveTo(gx, gy - 3); ctx!.lineTo(gx, gy + 3);
				ctx!.stroke();
				ctx!.restore();
			}
		}

		function drawCrystal(f: Flake) {
			const r = f.r;
			ctx!.save();
			ctx!.translate(f.x, f.y);
			ctx!.rotate(f.rot);
			ctx!.beginPath();
			for (let k = 0; k < 6; k++) {
				const a = (Math.PI / 3) * k;
				const cx = Math.cos(a), cy = Math.sin(a);
				ctx!.moveTo(0, 0);
				ctx!.lineTo(cx * r, cy * r);
				// side branches
				const bx = cx * r * 0.55, by = cy * r * 0.55;
				const b = r * 0.32;
				ctx!.moveTo(bx, by); ctx!.lineTo(bx + Math.cos(a + 0.8) * b, by + Math.sin(a + 0.8) * b);
				ctx!.moveTo(bx, by); ctx!.lineTo(bx + Math.cos(a - 0.8) * b, by + Math.sin(a - 0.8) * b);
			}
			ctx!.stroke();
			ctx!.restore();
		}

		function frame() {
			t++;
			ctx!.clearRect(0, 0, w, h);
			syncCount();
			boost *= 0.965;
			scrollWind *= 0.97;

			// gusts (blizzard = constant driving wind)
			if (blizzard) {
				gustTarget = 1.8 + Math.sin(t * 0.004) * 0.9;
			} else if (--nextGust <= 0) {
				gustTarget = gustTarget === 0 ? (Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 0.9) : 0;
				nextGust = gustTarget === 0 ? 360 + Math.random() * 600 : 120 + Math.random() * 90;
			}
			gust += (gustTarget - gust) * 0.015;

			measure();
			const speed = (1 + boost * 1.6) * (blizzard ? 1.7 : 1);
			const flakeColor = isLight ? '#7c8aa6' : '#ffffff';
			const crystalColor = isLight ? '#4a5a7a' : '#ffffff';
			ctx!.fillStyle = flakeColor;
			ctx!.strokeStyle = crystalColor;
			ctx!.lineWidth = 1.2;
			ctx!.lineCap = 'round';

			for (let i = 0; i < (still ? 0 : flakes.length); i++) {
				const f = flakes[i];
				f.py = f.y;
				f.phase += f.sway;
				f.rot += f.vr * (1 + Math.abs(gust));
				f.y += f.vy * speed;
				f.x += Math.sin(f.phase) * 0.35 * (f.layer + 1) * 0.6 + (gust + scrollWind * boost) * WIND_GAIN[f.layer] * 1.3;

				// cursor repel (mid + near layers)
				if (f.layer > 0 && mx > -100) {
					const dx = f.x - mx, dy = f.y - my;
					const d2 = dx * dx + dy * dy;
					if (d2 < 8100 && d2 > 1) {
						const d = Math.sqrt(d2), push = (1 - d / 90) * 2.6;
						f.x += (dx / d) * push;
						f.y += (dy / d) * push * 0.6;
					}
				}

				if (f.x > w + 12) f.x = -12; else if (f.x < -12) f.x = w + 12;

				// far + mid flakes settle; near crystals are "in front of the glass"
				let landed = false;
				if (f.layer < 2) {
					for (const s of surfaces) {
						if (f.x < s.x || f.x > s.x + s.w) continue;
						const bi = Math.round((f.x - s.x) / BIN);
						const top = s.y - (s.bins[bi] ?? 0);
						if (f.py < top && f.y >= top && Math.random() < (f.layer === 1 ? 0.85 : 0.35)) {
							deposit(s.bins, bi, f.r * (blizzard ? 2.2 : 1.5), s.max);
							landed = true;
							break;
						}
					}
					if (!landed && !lite) {
						const gi = Math.round(f.x / BIN);
						if (f.y >= h - (ground[gi] ?? 0)) { deposit(ground, gi, f.r * (blizzard ? 1.3 : 0.8), groundMax); landed = true; }
					}
				}
				if (landed || f.y > h + 14 || f.y < -80) { Object.assign(f, makeFlake(false)); continue; }

				ctx!.globalAlpha = f.a * (isLight ? 0.85 : 0.92);
				if (f.layer === 2) {
					drawCrystal(f);
				} else {
					ctx!.beginPath();
					ctx!.arc(f.x, f.y, f.r, 0, Math.PI * 2);
					ctx!.fill();
				}
			}

			// settled piles
			ctx!.globalAlpha = 1;
			ctx!.lineJoin = 'round';
			for (const s of surfaces) {
				if (mouseMoved && !still) sweep(s.bins, s.x, s.y, s.max);
				drawPile(s.x, s.y + 1, s.bins, s.w, s.ice);
			}
			if (!lite && !still) {
				if (mouseMoved) sweep(ground, 0, h, groundMax);
				drawPile(0, h + 2, ground);
			}

			// cursor trail
			if (mouseMoved && !lite && !still && ++trailTick % 2 === 0) {
				puff(mx + (Math.random() - 0.5) * 10, my + (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 0.6, 0.2 + Math.random() * 0.5, 0.01, 0.018, 0.7 + Math.random() * 1.2);
			}
			mouseMoved = false;

			// puffs (swept snow, trail)
			ctx!.fillStyle = flakeColor;
			for (let i = puffs.length - 1; i >= 0; i--) {
				const p = puffs[i];
				p.x += p.vx + gust * 0.3; p.y += p.vy; p.vy += p.g; p.life -= p.decay;
				if (p.life <= 0) { puffs.splice(i, 1); continue; }
				ctx!.globalAlpha = p.life;
				ctx!.beginPath();
				ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2);
				ctx!.fill();
			}
			ctx!.globalAlpha = 1;
			raf = requestAnimationFrame(frame);
		}

		const start = () => { if (!running) { running = true; raf = requestAnimationFrame(frame); } };
		const stop = () => { running = false; cancelAnimationFrame(raf); };

		const onScroll = () => {
			const y = window.scrollY;
			const dy = y - lastY;
			lastY = y;
			// depth parallax: nearer layers slide further with the page
			for (const f of flakes) f.y -= dy * PARALLAX[f.layer];
			if (dy > 0) {
				boost = Math.min(1, boost + dy / 700);
				scrollWind = Math.max(-1, Math.min(1, scrollWind + dy / 400));
			} else if (dy < 0) {
				scrollWind = Math.max(-1, Math.min(1, scrollWind + dy / 900));
			}
		};
		const onPointer = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse') return;
			mx = e.clientX; my = e.clientY; mouseMoved = true;
		};
		const onLeave = () => { mx = -999; my = -999; };
		const onVisibility = () => (document.hidden ? stop() : start());
		const themeObs = new MutationObserver(() => {
			isLight = document.documentElement.getAttribute('data-theme') === 'light';
		});

		resize();
		syncCount();
		collect();
		const collectTimer = setInterval(collect, 1200);
		start();
		window.addEventListener('resize', resize);
		window.addEventListener('scroll', onScroll, { passive: true });
		document.addEventListener('pointermove', onPointer, { passive: true });
		document.documentElement.addEventListener('pointerleave', onLeave);
		document.addEventListener('visibilitychange', onVisibility);
		themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

		return () => {
			stop();
			clearInterval(collectTimer);
			window.removeEventListener('resize', resize);
			window.removeEventListener('scroll', onScroll);
			document.removeEventListener('pointermove', onPointer);
			document.documentElement.removeEventListener('pointerleave', onLeave);
			document.removeEventListener('visibilitychange', onVisibility);
			themeObs.disconnect();
		};
	});
</script>

<canvas bind:this={canvas} class="xmas-snow-canvas" aria-hidden="true"></canvas>
