<script lang="ts">
	import { onMount } from 'svelte';
	import { daysUntilChristmas } from './config';

	let days = $state(daysUntilChristmas());
	onMount(() => { days = daysUntilChristmas(); });
</script>

<div class="xmas-countdown" role="note">
	<span class="xmas-countdown__star" aria-hidden="true">✦</span>
	{#if days === 0}
		<span>Merry Christmas! ✦ Emmanuel, God with us</span>
	{:else}
		<span>Christmas in <strong>{days}</strong> {days === 1 ? 'day' : 'days'}</span>
	{/if}
</div>
