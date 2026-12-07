<script lang="ts">
	import * as d3 from 'd3';

	import MajorityBands from './MajorityBands.svelte';
	import NoteworthyPoint from './NoteworthyPoint.svelte';
	import {
		paddedDateDomain,
		plotDate,
		timeBands,
		type NoteworthySession,
		type SessionInteraction
	} from './noteworthy';
	import { placeSwarm } from './swarm';
	import type { BandControl, Majorities } from './shared';

	let {
		sessions,
		category,
		categories,
		majorities,
		bandControl,
		interaction,
		axisTitle = true
	}: {
		sessions: NoteworthySession[];
		category: (session: NoteworthySession) => string;
		categories: readonly string[];
		majorities: Map<number, Majorities>;
		bandControl: BandControl;
		interaction: SessionInteraction;
		axisTitle?: boolean;
	} = $props();

	const margin = $derived({ top: 0, right: 12, bottom: axisTitle ? 50 : 4, left: 98 });
	const radius = 7;
	const spacing = radius * 2;

	let width = $state(0);
	let height = $state(0);

	const baseline = $derived(Math.max(height - margin.bottom, margin.top));
	const plotHeight = $derived(baseline - margin.top);

	const time = $derived(
		d3
			.scaleTime()
			.domain(paddedDateDomain(sessions))
			.range([margin.left, width - margin.right])
	);
	const ticks = $derived(time.ticks(d3.timeYear.every(20)!));
	const formatYear = d3.timeFormat('%Y');

	const present = $derived(categories.filter((c) => sessions.some((s) => category(s) === c)));
	const rowHeight = $derived(plotHeight / Math.max(1, present.length));
	const rowCenter = $derived((i: number) => margin.top + rowHeight * (i + 0.5));
	const points = $derived(
		present.flatMap((c, i) =>
			placeSwarm(
				sessions.filter((s) => category(s) === c),
				(s) => time(plotDate(s)),
				Math.max(0, rowHeight / 2 - radius - 2),
				spacing
			).map((p) => ({ ...p, y: rowCenter(i) + p.offset }))
		)
	);

	const bands = $derived(timeBands(majorities, bandControl, time));
</script>

<div class="plot" bind:clientWidth={width} bind:clientHeight={height}>
	{#if width && height && sessions.length}
		<svg class="chart" {width} {height} role="group" aria-label="Swarm plot of noteworthy sessions">
			<MajorityBands {...bands} top={margin.top} height={plotHeight} />

			{#each ticks as t (t.getTime())}
				<line class="grid" x1={time(t)} x2={time(t)} y1={margin.top} y2={baseline} />
				{#if axisTitle}
					<text class="tick" x={time(t)} y={baseline + 22} text-anchor="middle">
						{formatYear(t)}
					</text>
				{/if}
			{/each}
			<line class="grid" x1={margin.left} x2={width - margin.right} y1={baseline} y2={baseline} />
			{#each present as c, i (c)}
				{@const words = c.split(' ')}
				<!-- One word per line, centered on the row -->
				<text class="tick" y={rowCenter(i)} text-anchor="end">
					{#each words as word, line (line)}
						<tspan
							x={margin.left - 8}
							dy={line ? '1.15em' : `${0.35 - (words.length - 1) * 0.575}em`}
						>
							{word}
						</tspan>
					{/each}
				</text>
			{/each}
			{#if axisTitle}
				<text class="axis-title" x={(margin.left + width - margin.right) / 2} y={baseline + 46}>
					Year
				</text>
			{/if}

			{#each points as p (p.item.id)}
				<NoteworthyPoint session={p.item} x={p.x} y={p.y} size={125} {interaction} />
			{/each}
		</svg>
	{/if}
</div>

<style>
	.plot {
		flex: 1;
		position: relative;
		min-height: 12rem;
	}

	.chart {
		position: absolute;
		inset: 0;
	}

	.grid {
		stroke: #d0d0d0;
		stroke-width: 2;
	}

	.tick,
	.axis-title {
		font-family: 'Grostek Regular';
		font-size: 14px;
		fill: var(--color-heading);
	}

	.axis-title {
		text-anchor: middle;
		font-family: 'Grostek Bold';
		font-size: 16px;
	}
</style>
