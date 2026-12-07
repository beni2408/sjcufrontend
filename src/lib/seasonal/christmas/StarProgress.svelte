<script lang="ts">
	import { onMount } from 'svelte';

	let progress = $state(0);

	onMount(() => {
		let ticking = false;
		const update = () => {
			const el = document.documentElement;
			const max = el.scrollHeight - el.clientHeight;
			progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
			ticking = false;
		};
		const onScroll = () => {
			if (!ticking) { ticking = true; requestAnimationFrame(update); }
		};
		update();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll);
		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
		};
	});
</script>

<!-- "Follow the Star" — decorative scroll progress, hidden < 768px -->
<div class="xmas-star-track" aria-hidden="true">
	<span class="xmas-star-track__line"></span>
	<span class="xmas-star-track__trail" style="height: {progress * 100}%"></span>
	<span class="xmas-star-track__star" class:is-home={progress > 0.985} style="top: {progress * 100}%">
		<svg viewBox="0 0 24 32" width="18" height="24">
			<path d="M12 0 L13.6 10.4 L22 12 L13.6 13.6 L12 32 L10.4 13.6 L2 12 L10.4 10.4 Z" />
		</svg>
	</span>
</div>
