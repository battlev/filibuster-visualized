<script lang="ts" generics="P extends { label: string; title?: string }">
	import type { Snippet } from 'svelte';

	let {
		panels,
		columns,
		children
	}: {
		panels: P[];
		columns: number;
		children: Snippet<[P, boolean]>;
	} = $props();

	const rows = $derived(Math.ceil(panels.length / columns));
</script>

<div
	class="grid"
	style:grid-template-columns="repeat({columns}, minmax(0, 1fr))"
	style:grid-template-rows="repeat({rows}, minmax(0, 1fr))"
>
	{#each panels as panel, i (panel.label)}
		<div class="panel">
			{#if panel.title}<h3>{panel.title}</h3>{/if}
			{@render children(panel, i >= panels.length - columns)}
		</div>
	{/each}
</div>

<style>
	.grid {
		flex: 1;
		display: grid;
		gap: 0.75rem 1rem;
		min-height: 0;
	}

	.panel {
		display: flex;
		flex-direction: column;
		min-width: 0;
		min-height: 0;
	}

	h3 {
		margin: 0 0 0.25rem;
		font-family: 'Grostek Bold';
		font-size: 0.95rem;
		color: var(--color-heading);
	}
</style>
