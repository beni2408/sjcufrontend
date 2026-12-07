<script lang="ts">
	/* Two crossing brutalist "tapes" with scripture titles of Christ, scrolling in opposite directions. */
	const a = ['JESUS CHRIST IS BORN', 'EMMANUEL · GOD WITH US', 'GLORY TO GOD IN THE HIGHEST', 'PEACE ON EARTH', 'THE WORD WAS MADE FLESH'];
	const b = ['WONDERFUL', 'COUNSELLOR', 'THE MIGHTY GOD', 'THE EVERLASTING FATHER', 'THE PRINCE OF PEACE'];
	const run = (items: string[]) => [...items, ...items, ...items];
</script>

<div class="xmas-tapes" aria-hidden="true">
	<div class="xmas-tape xmas-tape--a">
		<div class="xmas-tape__track xmas-anim">
			{#each [0, 1] as _}
				<span class="xmas-tape__run">{#each run(a) as t}<span>{t}</span><b>✦</b>{/each}</span>
			{/each}
		</div>
	</div>
	<div class="xmas-tape xmas-tape--b">
		<div class="xmas-tape__track xmas-tape__track--rev xmas-anim">
			{#each [0, 1] as _}
				<span class="xmas-tape__run">{#each run(b) as t}<span>{t}</span><b>✝</b>{/each}</span>
			{/each}
		</div>
	</div>
</div>
