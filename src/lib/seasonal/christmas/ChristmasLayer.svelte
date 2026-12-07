<script lang="ts">
	/* Global Christmas layer. Mounted once from the root layout behind the flag. `admin` = lighter version for the admin panel. */
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import Snowfall from './Snowfall.svelte';
	import StarProgress from './StarProgress.svelte';
	import { snowEnabled, snowMode, motionAllowed } from './stores';
	import { installRecolor } from './recolor';
	import { installParallax } from './parallax';

	let { admin = false } = $props<{ admin?: boolean }>();

	let headingObserver: IntersectionObserver | null = null;

	/* Section headings rise in with a 3D flip; section tags "stamp" in */
	function scanHeadings() {
		if (admin || !motionAllowed()) return;
		headingObserver ??= new IntersectionObserver((entries) => {
			for (const e of entries) {
				if (e.isIntersecting) {
					e.target.classList.add('xmas-flip-in');
					headingObserver?.unobserve(e.target);
				}
			}
		}, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
		document.querySelectorAll<HTMLElement>('.section-title:not([data-xmas-flip]), .section-tag:not([data-xmas-flip])').forEach((el) => {
			el.dataset.xmasFlip = '';
			el.classList.add('xmas-flip');
			headingObserver!.observe(el);
		});
	}

	afterNavigate(() => {
		requestAnimationFrame(() => scanHeadings());
	});

	onMount(() => {
		snowMode.sync();
		const removeRecolor = installRecolor();
		if (admin) return removeRecolor;
		const removeParallax = installParallax();

		/* Subtle 3D tilt on testimonial cards (production + team cards already tilt). Delegated so async-loaded cards work. */
		let current: HTMLElement | null = null;
		const reset = () => {
			if (current) { current.style.transform = ''; current.style.transition = ''; current = null; }
		};
		const onMove = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse' || !motionAllowed()) return reset();
			const card = (e.target as Element | null)?.closest?.<HTMLElement>('.testimonial-card') ?? null;
			if (card !== current) reset();
			if (!card) return;
			current = card;
			const r = card.getBoundingClientRect();
			const x = (e.clientX - r.left) / r.width - 0.5;
			const y = (e.clientY - r.top) / r.height - 0.5;
			card.style.transition = 'transform 0.12s ease-out';
			card.style.transform = `perspective(800px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translate(-2px, -2px)`;
		};

		/* Gold star burst where you click (decorative, never blocks the click) */
		const glyphs = ['✦', '❄', '✦', '❅'];
		const onDown = (e: PointerEvent) => {
			if (!motionAllowed() || e.button !== 0) return;
			for (let i = 0; i < 7; i++) {
				const s = document.createElement('span');
				s.className = 'xmas-spark';
				s.setAttribute('aria-hidden', 'true');
				s.textContent = glyphs[i % glyphs.length];
				s.style.left = `${e.clientX}px`;
				s.style.top = `${e.clientY}px`;
				document.body.appendChild(s);
				const ang = (Math.PI * 2 * i) / 7 + Math.random() * 0.5;
				const dist = 26 + Math.random() * 30;
				s.animate(
					[
						{ transform: 'translate(-50%, -50%) scale(0.4) rotate(0deg)', opacity: 1 },
						{ transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(1) rotate(${Math.random() * 180}deg)`, opacity: 0 },
					],
					{ duration: 650 + Math.random() * 250, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'forwards' },
				).onfinish = () => s.remove();
			}
		};

		/* Double-click: throw a snowball — it splats, slides down and melts (purely decorative) */
		const splatPath = 'M30 6 Q38 0 42 9 Q52 6 51 17 Q60 22 53 30 Q60 39 50 43 Q50 54 39 51 Q33 60 26 52 Q15 58 13 47 Q2 45 7 35 Q0 26 9 21 Q7 9 19 10 Q22 2 30 6 Z';
		const onDbl = (e: MouseEvent) => {
			if (!motionAllowed()) return;
			const el = document.createElement('div');
			el.className = 'xmas-splat';
			el.setAttribute('aria-hidden', 'true');
			el.style.left = `${e.clientX}px`;
			el.style.top = `${e.clientY}px`;
			const rot = Math.round(Math.random() * 360);
			el.innerHTML = `<svg viewBox="0 0 60 60" width="64" height="64" style="transform: rotate(${rot}deg)"><path d="${splatPath}" /><circle cx="54" cy="10" r="3" /><circle cx="6" cy="52" r="2.5" /><circle cx="57" cy="50" r="2" /></svg>`;
			document.body.appendChild(el);
			const anim = el.animate(
				[
					{ transform: 'translate(-50%, -50%) scale(0.2)', opacity: 1, offset: 0 },
					{ transform: 'translate(-50%, -50%) scale(1.15)', opacity: 1, offset: 0.06 },
					{ transform: 'translate(-50%, -50%) scale(1)', opacity: 1, offset: 0.12 },
					{ transform: 'translate(-50%, -50%) scale(1)', opacity: 1, offset: 0.45 },
					{ transform: 'translate(-50%, calc(-50% + 46px)) scale(0.85, 1.15)', opacity: 0 },
				],
				{ duration: 3200, easing: 'ease-in', fill: 'forwards' },
			);
			anim.onfinish = () => el.remove();
		};

		document.addEventListener('pointermove', onMove, { passive: true });
		document.addEventListener('pointerleave', reset);
		document.addEventListener('pointerdown', onDown, { passive: true });
		document.addEventListener('dblclick', onDbl);

		return () => {
			document.removeEventListener('pointermove', onMove);
			document.removeEventListener('pointerleave', reset);
			document.removeEventListener('pointerdown', onDown);
			document.removeEventListener('dblclick', onDbl);
			removeRecolor();
			removeParallax();
			reset();
			headingObserver?.disconnect();
			document.querySelectorAll<HTMLElement>('[data-xmas-flip]').forEach((el) => {
				el.classList.remove('xmas-flip', 'xmas-flip-in');
				delete el.dataset.xmasFlip;
			});
		};
	});
</script>

{#if $snowEnabled}
	{#key admin}
		<Snowfall lite={admin} blizzard={$snowMode === 'blizzard'} />
	{/key}
{/if}
<!-- Frost creeping in from the screen edges during a blizzard -->
<div class="xmas-frost" class:is-on={$snowMode === 'blizzard'} aria-hidden="true"></div>
{#if !admin}
	<StarProgress />
{/if}
