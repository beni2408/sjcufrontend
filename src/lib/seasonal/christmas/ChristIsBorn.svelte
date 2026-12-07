<script lang="ts">
	/* "Christ is born" — scroll/mouse-driven 3D nativity diorama + rotating cube of the names of Christ (Isaiah 9:6, Matthew 1:23). */
	import { onMount } from 'svelte';
	import { motionAllowed } from './stores';

	let section: HTMLElement = null!;
	let stage: HTMLElement = null!;
	let burst: HTMLElement = null!;
	let shaking = $state(false);

	/* Snow-globe flakes at three depths (deterministic → SSR-safe) */
	let seed = 11;
	const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
	const snowLayers = [-50, 20, 70].map((z, li) => ({
		z,
		flakes: Array.from({ length: 14 }, () => ({
			left: (rnd() * 100).toFixed(1),
			size: (2 + li * 1.6 + rnd() * 2).toFixed(1),
			dur: (7 + rnd() * 6 - li * 1.5).toFixed(2),
			delay: (-rnd() * 12).toFixed(2),
		})),
	}));

	/* Shake the globe: wobble + a swirl of snow */
	function shake() {
		if (shaking || !motionAllowed()) return;
		shaking = true;
		setTimeout(() => (shaking = false), 900);
		const W = burst.clientWidth, H = burst.clientHeight;
		for (let i = 0; i < 34; i++) {
			const f = document.createElement('span');
			f.className = 'xd-burst-flake';
			const size = 2 + Math.random() * 5;
			f.style.width = f.style.height = `${size}px`;
			f.style.left = `${W / 2 + (Math.random() - 0.5) * W * 0.6}px`;
			f.style.top = `${H * 0.85}px`;
			burst.appendChild(f);
			const up = -H * (0.4 + Math.random() * 0.5);
			const side = (Math.random() - 0.5) * W * 0.9;
			f.animate(
				[
					{ transform: 'translate(0, 0)', opacity: 0 },
					{ transform: `translate(${side * 0.6}px, ${up}px)`, opacity: 1, offset: 0.3 },
					{ transform: `translate(${side}px, ${up * 0.2}px)`, opacity: 1, offset: 0.75 },
					{ transform: `translate(${side * 1.1}px, ${H * 0.1}px)`, opacity: 0 },
				],
				{ duration: 2600 + Math.random() * 1600, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)', fill: 'forwards' },
			).onfinish = () => f.remove();
		}
	}
	function onKey(e: KeyboardEvent) {
		if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); shake(); }
	}

	const names = ['WONDERFUL', 'COUNSELLOR', 'THE MIGHTY GOD', 'EVERLASTING FATHER', 'PRINCE OF PEACE', 'EMMANUEL'];
	const ref = ['Isaiah 9:6', 'Isaiah 9:6', 'Isaiah 9:6', 'Isaiah 9:6', 'Isaiah 9:6', 'Matthew 1:23'];

	onMount(() => {
		if (!motionAllowed()) return;
		let ry = 0, tRy = 0, rx = 0, tRx = 0, spread = 1, tSpread = 1, raf = 0, visible = false;

		const onScroll = () => {
			const r = section.getBoundingClientRect();
			const vh = window.innerHeight;
			const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height))); // 0 → 1 through viewport
			tRx = (0.5 - p) * 26;
			tSpread = 0.55 + (1 - Math.abs(p - 0.5) * 2) * 0.75;
		};
		const onMove = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse') return;
			const r = stage.getBoundingClientRect();
			tRy = ((e.clientX - (r.left + r.width / 2)) / window.innerWidth) * 26;
		};
		const loop = () => {
			rx += (tRx - rx) * 0.08;
			ry += (tRy - ry) * 0.08;
			spread += (tSpread - spread) * 0.08;
			stage.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
			stage.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
			stage.style.setProperty('--spread', spread.toFixed(3));
			if (visible) raf = requestAnimationFrame(loop);
		};
		const io = new IntersectionObserver(([e]) => {
			visible = e.isIntersecting;
			cancelAnimationFrame(raf);
			if (visible) { onScroll(); raf = requestAnimationFrame(loop); }
		});
		io.observe(section);
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('pointermove', onMove, { passive: true });
		return () => {
			io.disconnect();
			cancelAnimationFrame(raf);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('pointermove', onMove);
		};
	});
</script>

<section bind:this={section} id="christ-is-born" class="xmas-born" aria-labelledby="xmas-born-title">
	<div class="xmas-born__grid max-w-7xl mx-auto px-6">
		<div class="xmas-born__copy">
			<span class="xmas-label">Luke 2:11 · KJV</span>
			<h2 id="xmas-born-title" class="xmas-born__title font-display">
				Unto you is born a <mark>Saviour</mark>, which is Christ the Lord.
			</h2>
			<p class="xmas-born__sub">“For unto you is born this day in the city of David a Saviour, which is Christ the Lord.”</p>

			<div class="xmas-cube-card">
				<div class="xmas-cube-scene" aria-hidden="true">
					<div class="xmas-cube xmas-anim">
						{#each names as n, i}
							<div class="xmas-cube__face xmas-cube__face--{i}"><span>{n}</span><small>{ref[i]}</small></div>
						{/each}
					</div>
				</div>
				<p class="xmas-cube-card__text">
					<span class="xmas-label xmas-label--plain">His name shall be called</span>
					<span class="sr-only">Wonderful, Counsellor, The mighty God, The everlasting Father, The Prince of Peace (Isaiah 9:6); Emmanuel, God with us (Matthew 1:23).</span>
				</p>
			</div>
		</div>

		<div
			class="xmas-diorama"
			class:is-shaking={shaking}
			role="button"
			tabindex="0"
			aria-label="Nativity snow globe — press to shake the snow"
			onclick={shake}
			onkeydown={onKey}
		>
			<span class="xmas-diorama__hint" aria-hidden="true">❄ Tap to shake</span>
			<div bind:this={stage} class="xmas-diorama__stage" aria-hidden="true">
				<!-- L0: night sky + star -->
				<svg class="xmas-plane" style="--z:-70" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
					<rect width="400" height="300" class="xd-sky" />
					{#each [[40, 40], [90, 80], [150, 30], [260, 50], [330, 90], [370, 30], [60, 130], [300, 140], [210, 100]] as [x, y]}
						<rect x={x} y={y} width="3" height="3" class="xd-dot xmas-anim" />
					{/each}
					<g class="xd-star-g xmas-anim">
						<path class="xd-star" d="M200 20 L206 52 L238 58 L206 64 L200 110 L194 64 L162 58 L194 52 Z" />
					</g>
					<path class="xd-beam" d="M200 110 L170 300 L230 300 Z" />
				</svg>
				<!-- L1: hills + Bethlehem -->
				<svg class="xmas-plane" style="--z:-35" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet">
					<path class="xd-hill" d="M0 230 Q80 190 160 215 T320 205 T400 215 V300 H0 Z" />
					<path class="xd-town" d="M24 214 V190 H44 V182 H58 V214 Z M64 214 V196 Q74 184 84 196 V214 Z M300 210 V186 H318 V176 H334 V210 Z M340 210 V194 Q350 182 360 194 V210 Z" />
				</svg>
				<!-- L2: stable -->
				<svg class="xmas-plane" style="--z:0" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet">
					<path class="xd-stable" d="M120 268 V170 L200 118 L280 170 V268 Z" />
					<path class="xd-roof" d="M104 176 L200 110 L296 176" />
					<rect x="150" y="186" width="100" height="82" class="xd-door" />
				</svg>
				<!-- L3: holy family -->
				<svg class="xmas-plane" style="--z:40" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet">
					<circle cx="200" cy="246" r="24" class="xd-halo xmas-anim" />
					<path class="xd-manger" d="M176 252 H224 L216 270 H184 Z M182 270 L176 282 M218 270 L224 282" />
					<ellipse cx="200" cy="248" rx="13" ry="6" class="xd-child" />
					<path class="xd-figure" d="M146 282 Q146 238 162 230 Q178 238 178 282 Z" />
					<circle cx="162" cy="222" r="9" class="xd-figure" />
					<path class="xd-figure" d="M226 282 L232 226 Q240 216 248 226 L254 282 Z" />
					<circle cx="240" cy="210" r="9" class="xd-figure" />
					<path class="xd-staff" d="M262 282 L266 196 Q266 188 272 190" />
				</svg>
				<!-- Falling snow inside the globe, at three depths -->
				{#each snowLayers as layer}
					<div class="xmas-plane xd-snowlayer" style="--z:{layer.z}">
						{#each layer.flakes as f}
							<span class="xd-flake xmas-anim" style="left:{f.left}%; width:{f.size}px; height:{f.size}px; animation-duration:{f.dur}s; animation-delay:{f.delay}s"></span>
						{/each}
					</div>
				{/each}
				<div bind:this={burst} class="xmas-plane xd-snowlayer" style="--z:90"></div>
				<!-- L4: snowy foreground -->
				<svg class="xmas-plane" style="--z:80" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet">
					<path class="xd-snow" d="M0 282 Q60 270 120 280 T240 278 T400 276 V300 H0 Z" />
					<path class="xd-tree" d="M30 282 L46 236 L62 282 Z M346 280 L360 244 L374 280 Z" />
				</svg>
			</div>
		</div>
	</div>
</section>
