<!-- Twinkling string of fairy lights under the header (red · green · white) -->
<div class="xmas-lights" aria-hidden="true">
	{#each Array.from({ length: 36 }) as _, i}
		<span class="xmas-bulb xmas-anim xmas-bulb--{i % 3}" style="animation-delay: {(i * 0.37) % 2.4}s"></span>
	{/each}
</div>
