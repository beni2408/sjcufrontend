<svelte:head>
	<link rel="preload" as="image" href="/logo.png" />
	{#if showChristmas}
		<link rel="icon" type="image/png" href="/christmas/favicon-christmas.png" />
		<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
		<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap" />
	{/if}
</svelte:head>

<script lang="ts">
	import '../app.css';
	import '$lib/seasonal/christmas/christmas.css';
	import { page } from '$app/state';
	import { isChristmas } from '$lib/seasonal/christmas/stores';
	import ChristmasLayer from '$lib/seasonal/christmas/ChristmasLayer.svelte';
	import { onMount } from 'svelte';
	import { beforeNavigate, afterNavigate } from '$app/navigation';
	import { themeStore } from '$lib/stores/theme.js';
	import ToastContainer from '$lib/components/ui/ToastContainer.svelte';
	import ChatBot from '$lib/components/ui/ChatBot.svelte';
	import LoadingScreen from '$lib/components/ui/LoadingScreen.svelte';

	let { children } = $props();

	let navigating = $state(false);
	let hideTimer: ReturnType<typeof setTimeout>;
	let safetyTimer: ReturnType<typeof setTimeout>;

	onMount(() => {
		themeStore.init();
	});

	// Seasonal theme: public site + admin panel (admin gets a lighter layer)
	const showChristmas = $derived($isChristmas);
	const isAdminRoute = $derived(page.url.pathname.startsWith('/admin'));
	$effect(() => {
		const root = document.documentElement;
		if (showChristmas) root.setAttribute('data-season', 'christmas');
		else root.removeAttribute('data-season');
	});

	beforeNavigate(({ type, to }) => {
		clearTimeout(hideTimer);
		clearTimeout(safetyTimer);
		navigating = true;
		safetyTimer = setTimeout(() => { navigating = false; }, 8000);
		// Reset scroll immediately so SvelteKit's smooth-scroll animation has nothing to animate
		if (type !== 'popstate' && to && !to.url.hash) {
			window.scrollTo({ top: 0, behavior: 'instant' });
		}
	});

	afterNavigate(() => {
		clearTimeout(safetyTimer);
		window.scrollTo({ top: 0, behavior: 'instant' });
		hideTimer = setTimeout(() => { navigating = false; }, 700);
	});
</script>

{#if navigating}
	<LoadingScreen />
{/if}

{@render children()}
<ToastContainer />
<ChatBot />
{#if showChristmas}
	{#key isAdminRoute}
		<ChristmasLayer admin={isAdminRoute} />
	{/key}
{/if}
