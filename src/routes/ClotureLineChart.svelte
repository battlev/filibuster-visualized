<script lang="ts">
	import * as d3 from 'd3';

	import MajorityBands from './MajorityBands.svelte';
	import {
		clotureLines,
		congressTicks,
		lastCongress,
		lineColor,
		lineDash,
		lineValue,
		lineWidth,
		type ClotureType,
		type CongressRow
	} from './clotures';
	import type { Party } from './shared';

	let {
		rows,
		majorities,
		visible
	}: {
		rows: CongressRow[];
		majorities: Map<number, Party>;
		visible: ClotureType[];
	} = $props();

	const margin = { top: 20, right: 30, bottom: 55, left: 55 };

	let width = $state(0);
	let height = $state(0);
	let hovered = $state<CongressRow | null>(null);

	const baseline = $derived(Math.max(height - margin.bottom, margin.top));

	const x = $derived(
		d3
			.scaleLinear()
			// Half a term of padding on each side so a Congress's band is centered on its point
			.domain([d3.min(rows, (d) => d.congress)! - 0.5, d3.max(rows, (d) => d.congress)! + 0.5])
			.range([margin.left, width - margin.right])
	);
	// Covers every line so toggling one never rescales the axis
	const maxCount = $derived(
		d3.max(rows, (d) => Math.max(...clotureLines.map((l) => lineValue[l.value](d)))) ?? 0
	);
	const y = $derived(
		d3
			.scaleLinear()
			.domain([0, maxCount * 1.1])
			.nice()
			.range([baseline, margin.top])
	);

	const yTicks = $derived(y.ticks(6));
	const xTicks = $derived(
		rows.length ? congressTicks(d3.min(rows, (d) => d.congress)!, lastCongress, x(1) - x(0)) : []
	);

	const paths = $derived(
		visible.map((line) => ({
			line,
			d: d3
				.line<CongressRow>()
				.x((d) => x(d.congress))
				.y((d) => y(lineValue[line](d)))(rows)
		}))
	);

	const bisect = d3.bisector((d: CongressRow) => d.congress).center;

	function onMove(event: PointerEvent) {
		const [px] = d3.pointer(event, event.currentTarget as Element);
		hovered = rows[bisect(rows, x.invert(px))] ?? null;
	}
</script>

<div class="plot" bind:clientWidth={width} bind:clientHeight={height}>
	{#if width && height && rows.length}
		<svg
			class="chart"
			{width}
			{height}
			role="img"
			aria-label="Line chart of Senate cloture motions, invoked cloture votes and failed cloture votes by Congress"
		>
			<MajorityBands
				congresses={rows.map((d) => d.congress)}
				{majorities}
				left={(c) => x(c - 0.5)}
				width={x(1) - x(0)}
				top={margin.top}
				height={Math.max(0, baseline - margin.top)}
			/>

			{#each yTicks as t (t)}
				<line class="grid" x1={margin.left} x2={width - margin.right} y1={y(t)} y2={y(t)} />
				<text class="tick" x={margin.left - 8} y={y(t) + 5} text-anchor="end">{t}</text>
			{/each}

			<line class="grid" x1={margin.left} x2={width - margin.right} y1={baseline} y2={baseline} />
			{#each xTicks as t (t)}
				<line class="grid" x1={x(t)} x2={x(t)} y1={baseline} y2={baseline + 6} />
				<text class="tick" x={x(t)} y={baseline + 22} text-anchor="middle">{t}</text>
			{/each}
			<text class="axis-title" x={(margin.left + width - margin.right) / 2} y={baseline + 46}>
				Congressional Term
			</text>
			<text
				class="axis-title"
				transform="rotate(-90)"
				x={-(margin.top + baseline) / 2}
				y={16}
			>
				Number
			</text>

			{#each paths as p (p.line)}
				<path
					class="series"
					d={p.d}
					stroke={lineColor[p.line]}
					stroke-width={lineWidth}
					stroke-dasharray={lineDash[p.line]}
				/>
			{/each}

			{#if hovered}
				<line
					class="hover-line"
					x1={x(hovered.congress)}
					x2={x(hovered.congress)}
					y1={margin.top}
					y2={baseline}
				/>
				{#each visible as line (line)}
					<circle
						cx={x(hovered.congress)}
						cy={y(lineValue[line](hovered))}
						r="5"
						fill={lineColor[line]}
					/>
				{/each}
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
			<div
				class="popover-content tip"
				style:left="{Math.min(x(hovered.congress) + 12, width - 260)}px"
				style:top="{margin.top}px"
			>
				<strong>Congress {hovered.congress} ({hovered.startYear}–{hovered.endYear})</strong><br />
				Motions filed: {hovered.motionsFiled}<br />
				Cloture invoked: {hovered.clotureInvoked}<br />
				Failed cloture votes: {hovered.failedVotes}
			</div>
		{/if}
	{/if}
</div>

<style>
	.plot {
		flex: 1;
		position: relative;
		min-height: 28rem;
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

	.series {
		fill: none;
	}

	.hover-line {
		stroke: var(--color-dimmed);
		stroke-dasharray: 4 4;
	}

	.hit {
		fill: transparent;
		cursor: crosshair;
	}

	.tip {
		position: absolute;
		width: max-content;
		pointer-events: none;
	}
</style>
