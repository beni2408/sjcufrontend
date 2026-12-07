<script lang="ts">
	/* Deterministic star field so SSR and client markup match (no hydration flicker). */
	function starLayer(count: number, seed: number): string {
		let s = seed;
		const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
		const out: string[] = [];
		for (let i = 0; i < count; i++) {
			out.push(`${(rnd() * 100).toFixed(2)}vw ${(rnd() * 70).toFixed(2)}vh currentColor`);
		}
		return out.join(',');
	}
	const layers = [starLayer(46, 7), starLayer(28, 19), starLayer(12, 41)];

	const tier = 'M30 4 L46 32 H14 Z M30 18 L52 54 H8 Z M30 36 L58 80 H2 Z';
	const snow = 'M30 4 L35 13 Q30 15 25 13 Z M30 18 L37 30 Q33 33 30 30 Q27 33 23 30 Z M30 36 L38 49 Q34 52 30 49 Q26 52 22 49 Z';
	const starPath = 'M12 0 L13.6 10.4 L24 12 L13.6 13.6 L12 24 L10.4 13.6 L0 12 L10.4 10.4 Z';
	const depth = Array.from({ length: 7 }, (_, i) => i + 1); // extrusion slices
	const baubles = [
		{ left: '61%', len: 70, size: 30, cls: 'crimson', delay: 0 },
		{ left: '66%', len: 120, size: 22, cls: 'gold', delay: -1.2 },
		{ left: '70.5%', len: 52, size: 26, cls: 'pine', delay: -2.1 },
	];
</script>

<div class="xmas-hero-layer" aria-hidden="true">
	<!-- Twinkling stars (CSS only) -->
	<div class="xmas-stars" data-xmas-speed="0.25">
		{#each layers as shadow, i}
			<span class="xmas-stars__layer xmas-stars__layer--{i} xmas-anim" style="box-shadow: {shadow}"></span>
		{/each}
	</div>

	<!-- Hanging 3D baubles -->
	<div class="xmas-px-wrap" data-xmas-speed="0.18">
	{#each baubles as b}
		<div class="xmas-bauble xmas-bauble--{b.cls} xmas-anim" style="left: {b.left}; --len: {b.len}px; --size: {b.size}px; animation-delay: {b.delay}s">
			<span class="xmas-bauble__string"></span>
			<span class="xmas-bauble__cap"></span>
			<span class="xmas-bauble__ball"><span class="xmas-bauble__band xmas-anim"></span></span>
		</div>
	{/each}
	</div>

	<!-- Extruded, slowly rotating 3D Star of Bethlehem -->
	<div class="xmas-star3d" data-xmas-speed="0.4">
		<div class="xmas-star3d__inner xmas-anim">
			{#each depth as d}
				<svg class="xmas-star3d__slice" viewBox="0 0 24 24" style="transform: translateZ({-d * 1.5}px)">
					<path d={starPath} />
				</svg>
			{/each}
			<svg class="xmas-star3d__face" viewBox="0 0 24 24"><path d={starPath} /></svg>
		</div>
		<span class="xmas-star3d__glow"></span>
	</div>

	<!-- Brutalist sticker -->
	<div class="xmas-px-wrap" data-xmas-speed="0.28">
		<div class="xmas-sticker xmas-anim">
			<span>Jesus</span>
			<small>is the reason for the season</small>
		</div>
	</div>

	<!-- Pine trees, bottom corners -->
	<div class="xmas-trees xmas-trees--left" data-xmas-speed="-0.06">
		<svg class="xmas-tree xmas-tree--lg" viewBox="0 0 60 90"><rect x="27" y="78" width="6" height="12" class="xmas-tree__trunk" /><path d={tier} class="xmas-tree__body" /><path d={snow} class="xmas-tree__snow" /></svg>
		<svg class="xmas-tree xmas-tree--sm" viewBox="0 0 60 90"><rect x="27" y="78" width="6" height="12" class="xmas-tree__trunk" /><path d={tier} class="xmas-tree__body" /><path d={snow} class="xmas-tree__snow" /></svg>
	</div>
	<div class="xmas-trees xmas-trees--right" data-xmas-speed="-0.06">
		<svg class="xmas-tree xmas-tree--sm" viewBox="0 0 60 90"><rect x="27" y="78" width="6" height="12" class="xmas-tree__trunk" /><path d={tier} class="xmas-tree__body" /><path d={snow} class="xmas-tree__snow" /></svg>
		<svg class="xmas-tree xmas-tree--lg" viewBox="0 0 60 90"><rect x="27" y="78" width="6" height="12" class="xmas-tree__trunk" /><path d={tier} class="xmas-tree__body" /><path d={snow} class="xmas-tree__snow" /></svg>
	</div>
</div>
