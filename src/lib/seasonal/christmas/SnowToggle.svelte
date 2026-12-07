<script lang="ts">
	import { snowMode } from './stores';
	let { small = false } = $props<{ small?: boolean }>();

	const next = { on: 'blizzard', blizzard: 'off', off: 'on' } as const;
	const label = { on: 'Snow', blizzard: 'Blizzard', off: 'Snow off' } as const;
</script>

<button
	type="button"
	class="xmas-snow-toggle"
	class:is-small={small}
	class:is-off={$snowMode === 'off'}
	class:is-blizzard={$snowMode === 'blizzard'}
	onclick={() => snowMode.cycle()}
	aria-label="{label[$snowMode]} — switch to {label[next[$snowMode]].toLowerCase()}"
	title="{label[$snowMode]} (click for {label[next[$snowMode]].toLowerCase()})"
>
	<span aria-hidden="true">{$snowMode === 'blizzard' ? '❆' : '❄'}</span>
</button>
