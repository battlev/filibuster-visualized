<script lang="ts">
	import * as d3 from 'd3';

	import MajorityBands from './MajorityBands.svelte';
	import type { Party } from './shared';
	import {
		congressTicks,
		congressYear,
		lastCongress,
		lineColor,
		outcomeLabel,
		type ClotureOutcome,
		type ClotureScale,
		type Vote
	} from './clotures';

	// one subplot
	let {
		votes,
		scale,
		maxCount,
		firstTerm,
		majorities,
		anchor,
		outcome,
		axisTitle = true
	}: {
		votes: Vote[];
		scale: ClotureScale;
		maxCount: number;
		firstTerm: number;
		majorities: Map<number, Party>;
		anchor: ClotureOutcome;
		outcome: ClotureOutcome | null;
		axisTitle?: boolean;
	} = $props();

	const isRatio = $derived(scale === 'ratio');
	const results = $derived(isRatio && anchor === 'invoked' ? (['invoked', 'failed'] as const) : (['failed', 'invoked'] as const));

	const margin = $derived({ top: 10, right: 14, bottom: axisTitle ? 50 : 28, left: 44 });
	const congresses = $derived(d3.range(firstTerm, lastCongress + 1));

	let width = $state(0);
	let height = $state(0);
	let hovered = $state<{ congress: number; x: number; y: number } | null>(null);

	const baseline = $derived(Math.max(height - margin.bottom, margin.top));

	const x = $derived(
		d3
			.scaleLinear()
			// Half a term of padding on each side so a Congress's band is centered on its point
			.domain([firstTerm - 0.5, lastCongress + 0.5])
			.range([margin.left, width - margin.right])
	);
	const y = $derived(
		d3
			.scaleLinear()
			.domain([0, isRatio ? 1 : maxCount])
			.nice()
			.range([baseline, margin.top])
	);
	const yTicks = $derived(isRatio ? [0, 0.25, 0.5, 0.75, 1] : y.ticks(4).filter(Number.isInteger));
	const tickLabel = $derived(isRatio ? d3.format('.0%') : d3.format('d'));
	const xTicks = $derived(congressTicks(firstTerm, lastCongress, x(1) - x(0)));

	const counts = $derived(
		d3.rollup(
			votes,
			(g) => g.length,
			(v) => v.congress,
			(v) => v.result
		)
	);
	const countOf = (c: number, r: ClotureOutcome) => counts.get(c)?.get(r) ?? 0;

	function share(congress: number, result: ClotureOutcome) {
		const n = d3.sum(counts.get(congress)?.values() ?? []);
		return n ? countOf(congress, result) / n : 0;
	}

	const activeResults = $derived(isRatio ? results : results.filter((r) => !outcome || r === outcome));

	const layers = $derived(
		d3
			.stack<number, string>()
			.keys(activeResults)
			.value((c, r) => (isRatio ? share(c, r as ClotureOutcome) : countOf(c, r as ClotureOutcome)))(
			congresses
		)
	);
	const barGap = $derived((x(1) - x(0)) * 0.15);

	const bisect = d3.bisector((c: number) => c).center;

	function onMove(event: PointerEvent) {
		const [px, py] = d3.pointer(event, event.currentTarget as Element);
		hovered = { congress: congresses[bisect(congresses, x.invert(px))], x: px, y: py };
	}
</script>

<div class="plot" bind:clientWidth={width} bind:clientHeight={height}>
	{#if width && height}
		<svg
			class="chart"
			{width}
			{height}
			role="img"
			aria-label="Stacked bar chart of legislative cloture votes by Congress, by outcome"
		>
			<MajorityBands
				{congresses}
				{majorities}
				left={(c) => x(c - 0.5)}
				width={x(1) - x(0)}
				top={margin.top}
				height={Math.max(0, baseline - margin.top)}
			/>

			{#each yTicks as t (t)}
				<line class="grid" x1={margin.left} x2={width - margin.right} y1={y(t)} y2={y(t)} />
				<text class="tick" x={margin.left - 6} y={y(t) + 5} text-anchor="end">{tickLabel(t)}</text>
			{/each}
			<line class="grid" x1={margin.left} x2={width - margin.right} y1={baseline} y2={baseline} />
			{#each xTicks as c (c)}
				<line class="grid" x1={x(c)} x2={x(c)} y1={baseline} y2={baseline + 6} />
				<text class="tick" x={x(c)} y={baseline + 22} text-anchor="middle">{c}</text>
			{/each}
			{#if axisTitle}
				<text class="axis-title" x={(margin.left + width - margin.right) / 2} y={baseline + 46}>
					Congressional Term
				</text>
			{/if}

			{#each layers as layer (layer.key)}
				<g fill={lineColor[layer.key as ClotureOutcome]}>
					{#each layer as d, i (congresses[i])}
						{#if d[1] > d[0]}
							<rect
								x={x(congresses[i] - 0.5) + barGap / 2}
								y={y(d[1])}
								width={Math.max(0, x(1) - x(0) - barGap)}
								height={y(d[0]) - y(d[1])}
							/>
						{/if}
					{/each}
				</g>
			{/each}

			{#if hovered}
				<line
					class="cursor"
					x1={x(hovered.congress)}
					x2={x(hovered.congress)}
					y1={margin.top}
					y2={baseline}
				/>
			{/if}

			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<rect
				class="hit"
				x={margin.left}
				y={margin.top}
				width={Math.max(0, width - margin.left - margin.right)}
				height={Math.max(0, baseline - margin.top)}
				onpointermove={onMove}
				onpointerleave={() => (hovered = null)}
			/>
		</svg>

		{#if hovered}
			{@const c = hovered.congress}
			<div
				class="popover-content tip"
				style:left="{Math.min(hovered.x + 15, Math.max(0, width - 220))}px"
				style:top="{Math.max(0, hovered.y - 10)}px"
			>
				<strong>Congress {c} ({congressYear(c)}–{congressYear(c) + 1})</strong>
				{#each activeResults as r (r)}
					<br />{outcomeLabel[r]}: {countOf(c, r)} ({d3.format('.0%')(share(c, r))})
				{/each}
			</div>
		{/if}
	{/if}
</div>

<style>
	.plot {
		flex: 1;
		position: relative;
		min-height: 0;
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

	.cursor {
		stroke: var(--color-dimmed);
		stroke-dasharray: 4 4;
	}

	.hit {
		fill: transparent;
	}

	.tip {
		position: absolute;
		width: max-content;
		pointer-events: none;
	}
</style>
