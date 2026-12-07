<script lang="ts">
	import { onMount } from 'svelte';
	import ChristmasAlbum from './ChristmasAlbum.svelte';

	let root: HTMLElement = null!;
	let inView = $state(false);
	let albumOpen = $state(false);

	onMount(() => {
		const io = new IntersectionObserver(([e]) => {
			if (e.isIntersecting) { inView = true; io.disconnect(); }
		}, { threshold: 0.2 });
		io.observe(root);
		return () => io.disconnect();
	});

	/* Opens the "Christmas with SJCU" album; the href stays as a no-JS fallback. */
	function openAlbum(e: MouseEvent) {
		e.preventDefault();
		albumOpen = true;
	}
</script>

<section bind:this={root} id="christmas-productions" class="xmas-film" class:is-in={inView} aria-label="Christmas productions">
	<div class="max-w-5xl mx-auto px-6" data-xmas-speed="0.06">
		<a href="/#productions" onclick={openAlbum} class="xmas-film__link group" aria-haspopup="dialog">
			<span class="xmas-film__eyebrow">✦ This Christmas ✦</span>
			<span class="sr-only">Check our <span class="purple-gradient-text">Christmas Productions</span></span>
			<span class="xmas-film__frame">
				<picture>
					<source media="(max-width: 767px)" srcset="/christmas/filmroll-text.webp" type="image/webp" />
					<source media="(max-width: 767px)" srcset="/christmas/filmroll-text.png" />
					<source srcset="/christmas/filmroll-full.webp" type="image/webp" />
					<img
						src="/christmas/filmroll-full.png"
						alt="St. John's Carol Union Christmas productions film roll"
						width="1600"
						height="896"
						loading="lazy"
						decoding="async"
						class="xmas-film__img xmas-anim"
					/>
				</picture>
			</span>
			<span class="xmas-film__cta"><span aria-hidden="true">▶</span> Open the album · Christmas with SJCU</span>
		</a>
	</div>
</section>

{#if albumOpen}
	<ChristmasAlbum onClose={() => (albumOpen = false)} />
{/if}
