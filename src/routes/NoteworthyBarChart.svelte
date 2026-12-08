<script lang="ts">
	import * as d3 from 'd3';

	import NoteworthyRect from './NoteworthyRect.svelte';
	import type { NoteworthySession, SessionInteraction } from './noteworthy';

	let {
		sessions,
		interaction
	}: {
		sessions: NoteworthySession[];
		interaction: SessionInteraction;
	} = $props();

	const margin = { top: 26, right: 12, bottom: 10, left: 52 };

	let width = $state(0);
	let height = $state(0);

	const baseline = $derived(Math.max(height - margin.bottom, margin.top));

	const x = $derived(
		d3
			.scaleBand<number>()
			.domain(sessions.map((s) => s.id))
			.range([margin.left, width - margin.right])
			.padding(0.15)
	);
	const y = $derived(
		d3
			.scaleLinear()
			.domain([0, d3.max(sessions, (s) => s.speechHours!)!])
			.nice()
			.range([baseline, margin.top])
	);

	// skips year labels when bars are too narrow for each to have one
	const labelEvery = $derived(Math.max(1, Math.ceil(34 / x.step())));
	
	// the last bar is always labeled, so skip any label crowding it
	const isLabeled = (i: number) => {
		const fromLast = sessions.length - 1 - i;
		return fromLast === 0 || (i % labelEvery === 0 && fromLast >= labelEvery);
	};
</script>

<div class="plot" bind:clientWidth={width} bind:clientHeight={height}>
	{#if width && height && sessions.length}
		<svg class="chart" {width} {height} role="group" aria-label="Bar chart of speech lengths">
			{#each y.ticks(5) as t (t)}
				<line class="grid" x1={margin.left} x2={width - margin.right} y1={y(t)} y2={y(t)} />
				<text class="tick" x={margin.left - 8} y={y(t)} dy="0.35em" text-anchor="end">{t}</text>
			{/each}
			<text class="axis-title" transform="translate(14, {(margin.top + baseline) / 2}) rotate(-90)">
				Speech Length (Hours)
			</text>

			{#each sessions as s, i (s.id)}
				<NoteworthyRect
					session={s}
					x={x(s.id)!}
					y={y(s.speechHours!)}
					width={x.bandwidth()}
					height={baseline - y(s.speechHours!)}
					{interaction}
				/>
				{#if isLabeled(i)}
					<text
						class="tick year"
						x={x(s.id)! + x.bandwidth() / 2}
						y={y(s.speechHours!) - 6}
						text-anchor="middle"
					>
						{s.year}
					</text>
				{/if}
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
		font-size: 12px;
		fill: var(--color-heading);
	}

	.year {
		font-size: 15px;
	}

	.axis-title {
		text-anchor: middle;
		font-family: 'Grostek Bold';
		font-size: 16px;
	}
</style>
