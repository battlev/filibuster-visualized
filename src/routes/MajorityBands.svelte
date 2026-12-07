<script module lang="ts">
	import type { Party } from './shared';

	export const bandColor: Record<Party, string> = {
		Democratic: '#00aef32c',
		Republican: '#e81b2222'
	};
</script>

<script lang="ts">
	import * as d3 from 'd3';

	let {
		congresses,
		majorities,
		left,
		width,
		top,
		height,
		opacity
	}: {
		congresses: number[];
		majorities: Map<number, Party>;
		left: (congress: number) => number;
		width: number | ((congress: number) => number);
		top: number;
		height: number;
		/** Replaces the shades' own faint opacity, for thin bands */
		opacity?: number;
	} = $props();

	const shade = (party: Party) =>
		opacity === undefined ? bandColor[party] : `${d3.color(bandColor[party])!.copy({ opacity })}`;
</script>

{#each congresses as congress (congress)}
	{#if majorities.has(congress)}
		<rect
			class="band"
			x={left(congress)}
			y={top}
			width={typeof width === 'function' ? width(congress) : width}
			{height}
			fill={shade(majorities.get(congress)!)}
		/>
	{/if}
{/each}

<style>
	.band {
		transition: fill 0.35s ease;
	}
</style>
