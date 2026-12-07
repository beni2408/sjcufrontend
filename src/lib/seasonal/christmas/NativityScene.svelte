<script lang="ts">
	import { onMount } from 'svelte';
	import { motionAllowed } from './stores';

	let root: HTMLElement = null!;
	let flying = $state(false);

	onMount(() => {
		const io = new IntersectionObserver(([e]) => {
			if (e.isIntersecting) {
				if (motionAllowed()) flying = true;
				io.disconnect();
			}
		}, { threshold: 0.35 });
		io.observe(root);
		return () => io.disconnect();
	});

	const camels = [120, 215, 310];
	const pines = [790, 830, 1110, 1150];
</script>

<!-- Nativity line art along the top of the footer (decorative) -->
<div bind:this={root} class="xmas-nativity" aria-hidden="true">
	<svg class="xmas-nativity__svg" viewBox="0 0 1200 150" preserveAspectRatio="xMidYMax meet">
		<!-- Moon -->
		<path class="xmas-nat-moon" d="M1068 24 A17 17 0 1 0 1068 58 A13 13 0 1 1 1068 24 Z" />

		<!-- Star of Bethlehem + beam -->
		<circle class="xmas-nat-glow" cx="600" cy="22" r="16" />
		<path class="xmas-nat-star" d="M600 6 L602 20 L614 22 L602 24 L600 40 L598 24 L586 22 L598 20 Z" />
		<path class="xmas-nat-beam" d="M600 42 V58" />

		<!-- Snowy ground -->
		<path class="xmas-nat-ground" d="M0 140 Q120 132 240 139 T480 137 T720 139 T960 136 T1200 139 V150 H0 Z" />

		<g class="xmas-nat-line">
			<!-- Stable -->
			<path d="M520 92 L600 52 L680 92" />
			<path d="M532 86 V140 M668 86 V140 M532 100 H668" />
			<!-- Manger + child -->
			<path d="M576 128 H624 M580 128 L586 140 M620 128 L614 140" />
			<ellipse cx="600" cy="124" rx="9" ry="4" />
			<!-- Mary (kneeling) -->
			<path d="M554 140 Q554 118 565 112 Q575 118 575 140" />
			<circle cx="565" cy="107" r="4.5" />
			<!-- Joseph with staff -->
			<path d="M632 140 L636 108 Q640 102 644 108 L648 140 M654 140 L656 90" />
			<circle cx="640" cy="98" r="4.5" />

			<!-- Three wise men on camels -->
			{#each camels as x}
				<g transform="translate({x} 80)">
					<path d="M8 60 L10 38 M16 60 L16 38 M40 60 L38 38 M48 60 L46 38" />
					<path d="M6 40 Q4 30 12 28 Q20 12 30 26 Q38 24 46 32 L52 22 Q54 14 60 15 L64 18 L58 20 Q56 30 50 40 Q30 46 6 40 Z" />
					<path d="M6 34 Q2 38 3 44" />
					<path d="M17 20 L22 4 L27 20" />
					<circle cx="22" cy="1" r="3" />
					<path class="xmas-nat-gold" d="M19 -3 L20 -7 L22 -4 L24 -7 L25 -3" />
					<rect class="xmas-nat-gold" x="27" y="10" width="5" height="5" />
				</g>
			{/each}

			<!-- Pines -->
			{#each pines as x, i}
				<path d="M{x} 140 L{x + 12} {i % 2 ? 116 : 106} L{x + 24} 140 Z" />
			{/each}
		</g>
	</svg>

	<!-- Santa's sleigh: crosses once when the footer comes into view -->
	<div class="xmas-sleigh" class:is-flying={flying}>
		<svg viewBox="0 0 120 36" width="110" height="33">
			<g class="xmas-sleigh__fill">
				<ellipse cx="90" cy="16" rx="9" ry="4" />
				<circle cx="100" cy="11" r="2.5" />
				<path d="M84 19 l-3 6 M95 19 l3 6 M100 9 l2 -5 m-1 2 l3 -1" class="xmas-sleigh__stroke" />
				<ellipse cx="66" cy="17" rx="8" ry="3.6" />
				<circle cx="75" cy="12" r="2.3" />
				<path d="M61 20 l-3 6 M71 20 l3 6 M75 10 l2 -5 m-1 2 l3 -1 M54 20 L58 18 M82 16 L74 16" class="xmas-sleigh__stroke" />
				<path d="M14 18 Q12 30 24 30 H44 Q50 30 52 22 L50 14 H40 L38 18 Z" />
				<path d="M10 34 H48 Q54 34 54 30" class="xmas-sleigh__stroke" />
				<circle cx="20" cy="13" r="5" />
				<path d="M26 18 Q27 12 34 12 L37 18 Z" />
				<circle cx="31" cy="9" r="3.4" />
				<path d="M28 6.5 L34 6.5 L37 1.5 Z" />
			</g>
		</svg>
	</div>
</div>
