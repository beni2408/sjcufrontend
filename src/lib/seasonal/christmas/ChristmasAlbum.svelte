<script lang="ts">
	/*
	 * "Christmas with SJCU" — album modal listing only Christmas-category productions.
	 * Read-only: uses the existing public productionsApi.getAll() (hidden productions are
	 * already excluded by the API). Plays a chosen song in an embedded YouTube player.
	 */
	import { onMount, tick } from 'svelte';
	import { productionsApi } from '$lib/services/api.js';
	import type { Production } from '$lib/types/index.js';

	let { onClose } = $props<{ onClose: () => void }>();

	let songs = $state<Production[]>([]);
	let loading = $state(true);
	let failed = $state(false);
	let current = $state<Production | null>(null);
	let closeBtn: HTMLButtonElement = null!;
	let dialog: HTMLElement = null!;
	let player = $state<HTMLElement | null>(null);

	const isChristmas = (p: Production) => /christmas/i.test(p.category ?? '');

	function ytId(url: string) {
		const m = url?.match(/(?:youtu\.be\/|youtube\.com(?:\/embed\/|\/v\/|\/watch\?v=|\/shorts\/))([^&\s?]+)/);
		return m?.[1] || '';
	}
	const thumb = (p: Production) => p.thumbnail || (ytId(p.youtubeLink) ? `https://img.youtube.com/vi/${ytId(p.youtubeLink)}/hqdefault.jpg` : '');
	const year = (p: Production) => (p.releaseDate ? new Date(p.releaseDate).getFullYear() : '');
	const years = $derived.by(() => {
		const ys = songs.map((s) => Number(year(s))).filter(Boolean);
		if (!ys.length) return '';
		const a = Math.min(...ys), b = Math.max(...ys);
		return a === b ? `${a}` : `${a}–${b}`;
	});

	async function load() {
		loading = true;
		failed = false;
		try {
			const res = await productionsApi.getAll();
			const all: Production[] = res.data?.data?.productions ?? [];
			songs = all.filter(isChristmas);
		} catch {
			failed = true;
		} finally {
			loading = false;
		}
	}

	async function play(p: Production) {
		current = p;
		await tick();
		player?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
	}

	function onKey(e: KeyboardEvent) {
		if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
		if (e.key !== 'Tab') return;
		const f = dialog.querySelectorAll<HTMLElement>('button, a[href], iframe, [tabindex]:not([tabindex="-1"])');
		if (!f.length) return;
		const first = f[0], last = f[f.length - 1];
		if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
		else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
	}

	onMount(() => {
		const prevFocus = document.activeElement as HTMLElement | null;
		const prevOverflow = document.documentElement.style.overflow;
		document.documentElement.style.overflow = 'hidden';
		closeBtn?.focus();
		load();
		return () => {
			document.documentElement.style.overflow = prevOverflow;
			prevFocus?.focus?.();
		};
	});

	function portal(node: HTMLElement) {
		document.body.appendChild(node);
		return { destroy() { node.remove(); } };
	}
</script>

<div use:portal class="xmas-album" data-lenis-prevent role="presentation" onclick={(e) => { if (e.target === e.currentTarget) onClose(); }} onkeydown={onKey}>
	<div bind:this={dialog} class="xmas-album__panel" role="dialog" aria-modal="true" aria-labelledby="xmas-album-title">
		<button bind:this={closeBtn} type="button" class="xmas-album__close" onclick={onClose} aria-label="Close album">✕</button>

		<header class="xmas-album__head">
			<div class="xmas-album__art" aria-hidden="true">
				<span class="xmas-album__vinyl xmas-anim"><span></span></span>
				<picture>
					<source srcset="/christmas/logo-christmas.webp" type="image/webp" />
					<img src="/christmas/logo-christmas.png" alt="" width="512" height="512" />
				</picture>
			</div>
			<div class="xmas-album__meta">
				<span class="xmas-label">✦ Album</span>
				<h2 id="xmas-album-title" class="xmas-album__title font-display">Christmas with SJCU</h2>
				<p class="xmas-album__sub">
					St. John's Carol Union
					{#if !loading && songs.length}· {songs.length} {songs.length === 1 ? 'song' : 'songs'}{#if years} · {years}{/if}{/if}
				</p>
				{#if songs.length}
					<button type="button" class="xmas-album__play" onclick={() => play(songs[0])}>▶ Play all</button>
				{/if}
			</div>
		</header>

		<div class="xmas-album__body">
			{#if current && ytId(current.youtubeLink)}
				<div bind:this={player} class="xmas-album__player">
					{#key current._id}
						<iframe
							src="https://www.youtube-nocookie.com/embed/{ytId(current.youtubeLink)}?autoplay=1&rel=0"
							title={current.title}
							allow="autoplay; encrypted-media; picture-in-picture"
							allowfullscreen
						></iframe>
					{/key}
				</div>
			{/if}

			{#if loading}
				<ol class="xmas-album__list" aria-busy="true">
					{#each Array.from({ length: 4 }) as _}
						<li class="xmas-album__row is-skeleton"><span></span><span></span><span></span></li>
					{/each}
				</ol>
			{:else if failed}
				<div class="xmas-album__empty">
					<p>Couldn't load the songs right now.</p>
					<button type="button" class="xmas-album__play" onclick={load}>Try again</button>
				</div>
			{:else if !songs.length}
				<div class="xmas-album__empty"><p>No Christmas songs have been added yet.</p></div>
			{:else}
				<ol class="xmas-album__list">
					{#each songs as song, i (song._id)}
						<li class="xmas-album__row" class:is-current={current?._id === song._id}>
							<button type="button" class="xmas-album__track" onclick={() => play(song)} aria-label="Play {song.title}">
								<span class="xmas-album__no">
									{#if current?._id === song._id}
										<span class="xmas-album__eq xmas-anim" aria-hidden="true"><i></i><i></i><i></i></span>
									{:else}
										{String(i + 1).padStart(2, '0')}
									{/if}
								</span>
								{#if thumb(song)}
									<img class="xmas-album__thumb" src={thumb(song)} alt="" loading="lazy" width="96" height="54" />
								{:else}
									<span class="xmas-album__thumb" aria-hidden="true"></span>
								{/if}
								<span class="xmas-album__name">
									<strong>{song.title}</strong>
									{#if year(song)}<small>{year(song)}</small>{/if}
								</span>
							</button>
							{#if song.youtubeLink}
								<a class="xmas-album__yt" href={song.youtubeLink} target="_blank" rel="noopener noreferrer" aria-label="Watch {song.title} on YouTube">YouTube ↗</a>
							{/if}
						</li>
					{/each}
				</ol>
			{/if}
		</div>
	</div>
</div>
