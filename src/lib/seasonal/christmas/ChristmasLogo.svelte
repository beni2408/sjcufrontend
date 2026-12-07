<script lang="ts">
	/** Drop-in replacement for the round SJCU logo <img>: same classes → same box, no layout shift. */
	let { cls = '', alt = 'SJCU Logo' } = $props<{ cls?: string; alt?: string }>();
</script>

<picture class="contents">
	<source srcset="/christmas/logo-christmas.webp" type="image/webp" />
	<img src="/christmas/logo-christmas.png" {alt} class={cls} width="512" height="512" decoding="async" />
</picture>
