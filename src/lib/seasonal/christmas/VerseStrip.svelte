<script lang="ts">
	import { onMount } from 'svelte';
	import { verses } from './verses';

	let index = $state(0);
	let paused = $state(false);
	const v = $derived(verses[index]);

	onMount(() => {
		const id = setInterval(() => { if (!paused && !document.hidden) index = (index + 1) % verses.length; }, 8000);
		return () => clearInterval(id);
	});
</script>

{#if verses.length}
	<div
		class="xmas-verse"
		role="region"
		aria-label="Christmas scripture"
		onmouseenter={() => (paused = true)}
		onmouseleave={() => (paused = false)}
	>
		{#key index}
			<p class="xmas-verse__text xmas-anim">
				<span class="xmas-verse__star" aria-hidden="true">✦</span>
				<span>“{v.en}”</span>
				<cite class="xmas-verse__ref">— {v.ref} (KJV)</cite>
				{#if v.ta}<span class="xmas-verse__ta" lang="ta">{v.ta}</span>{/if}
			</p>
		{/key}
		<span class="xmas-icicles xmas-icicles--verse" aria-hidden="true"></span>
		{#each [12, 34, 66, 88] as left, i}
			<span class="xmas-drip xmas-drip--verse xmas-anim" aria-hidden="true" style="left: {left}%; animation-delay: {i * 1.9 + 0.6}s"></span>
		{/each}
	</div>
{/if}
