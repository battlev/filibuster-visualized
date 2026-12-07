<script module lang="ts">
	import type { Party } from './shared';

	export const bandColor: Record<Party, string> = {
		Democratic: '#00aef32c',
		Republican: '#e81b2222'
	};
</script>

<script lang="ts">
	let {
		congresses,
		majorities,
		left,
		width,
		top,
		height
	}: {
		congresses: number[];
		majorities: Map<number, Party>;
		left: (congress: number) => number;
		width: number;
		top: number;
		height: number;
	} = $props();
</script>

{#each congresses as congress (congress)}
	{#if majorities.has(congress)}
		<rect
			class="band"
			x={left(congress)}
			y={top}
			{width}
			{height}
			fill={bandColor[majorities.get(congress)!]}
		/>
	{/if}
{/each}

<style>
	.band {
		transition: fill 0.35s ease;
	}
</style>
