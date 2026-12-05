<script lang="ts">
	import { backOut } from 'svelte/easing';
	import { scale } from 'svelte/transition';
	import * as d3 from 'd3';

	import { bandColor, dotColor, type Notice, type Party } from './notices';

	type Dot = Notice & { key: number; stack: number };

	let {
		notices,
		congresses,
		majorities,
		maxStack,
		title,
		axisTitle = true,
		selected,
		hovered = null,
		onHover
	}: {
		notices: Notice[];
		congresses: number[];
		majorities: Map<number, Party>;
		maxStack: number;
		title?: string;
		axisTitle?: boolean;
		selected: Party | null;
		hovered?: Notice | null;
		onHover: (notice: Notice | null) => void;
	} = $props();

	const margin = $derived({ top: 0, right: 0, bottom: axisTitle ? 50 : 28, left: 0 });
	const popIn = { delay: 300, duration: 300, easing: backOut };
	const popOut = { duration: 200 };

	// Chart dimensions and scales
	let width = $state(0);
	let height = $state(0);

	const baseline = $derived(Math.max(height - margin.bottom, margin.top));
	const plotHeight = $derived(baseline - margin.top);

	const x = $derived(
		d3
			.scaleBand<number>()
			.domain(congresses)
			.range([margin.left, width - margin.right])
	);
	const y = $derived(
		d3
			.scaleLinear()
			.domain([0.5, maxStack + 0.5])
			.range([baseline, margin.top])
	);
	const radius = $derived(
		Math.max(1, Math.min(9, (plotHeight / maxStack) * 0.4, x.bandwidth() * 0.35))
	);

	function centerX(congress: number) {
		return (x(congress) ?? 0) + x.bandwidth() / 2;
	}

	// Filtering and stacking: kept key moves and recolors circle, new key pops in new one
	let previousDots: Dot[] = [];
	let previousSelected: Party | null = null;
	let nextKey = 0;

	function stackDots(party: Party | null, swapping: boolean): Dot[] {
		const keysById = new Map(previousDots.map((d) => [d.id, d.key]));
		const keysBySlot = new Map(previousDots.map((d) => [`${d.congress}-${d.stack}`, d.key]));
		const visible = notices.filter((n) => !party || n.party === party);

		return d3
			.groups(visible, (n) => n.congress)
			.flatMap(([congress, group]) =>
				d3
					.sort(group, (n) => n.order)
					.map((notice, i) => {
						const stack = i + 1;
						const reusedKey =
							keysById.get(notice.id) ??
							(swapping ? keysBySlot.get(`${congress}-${stack}`) : undefined);

						return { ...notice, stack, key: reusedKey ?? nextKey++ };
					})
			);
	}

	// Restacking on selection change
	const dots = $derived.by(() => {
		const swapping =
			previousSelected !== null && selected !== null && previousSelected !== selected;
		previousDots = stackDots(selected, swapping);
		previousSelected = selected;
		return previousDots;
	});

	const hoveredKey = $derived(
		hovered ? (dots.find((d) => d.id === hovered!.id)?.key ?? null) : null
	);
</script>

<div class="notices">
	{#if title}<h3>{title}</h3>{/if}
	<div class="plot" bind:clientWidth={width} bind:clientHeight={height}>
		{#if width && height}
			<svg
				class="chart"
				{width}
				{height}
				role="img"
				aria-label="Dot plot of notices by congressional term"
			>
				<!-- majority-colored band per congress -->
				{#each congresses as congress (congress)}
					<rect
						class="band"
						x={x(congress)}
						y={margin.top}
						width={x.bandwidth()}
						height={plotHeight}
						fill={bandColor[majorities.get(congress)!]}
					/>
					<line
						class="grid"
						x1={centerX(congress)}
						x2={centerX(congress)}
						y1={margin.top}
						y2={baseline + 6}
					/>
					<text class="tick" x={centerX(congress)} y={baseline + 22}>{congress}</text>
				{/each}

				<!-- x-axis -->
				<line class="grid" x1={margin.left} x2={width - margin.right} y1={baseline} y2={baseline} />
				{#if axisTitle}
					<text class="axis-title" x={width / 2} y={baseline + 46}>Congressional Term</text>
				{/if}

				<!-- group by position and color by party-->
				{#each dots as dot (dot.key)}
					<g class="slot" style:transform="translate({centerX(dot.congress)}px, {y(dot.stack)}px)">
						<circle
							class="dot"
							r={radius}
							fill={hoveredKey !== null && hoveredKey !== dot.key ? '#d4d4d4' : dotColor[dot.party]}
							onmouseenter={() => onHover(dot)}
							onmouseleave={() => onHover(null)}
							in:scale={popIn}
							out:scale={popOut}
						/>
					</g>
				{/each}
			</svg>
		{/if}
	</div>
</div>

<style>
	.notices {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-width: 0;
		background: transparent;
		padding: 0;
		min-height: 0;
	}

	h3 {
		margin: 0 0 0.25rem;
		font-family: 'Grostek Bold';
		font-size: 0.95rem;
		color: var(--color-heading);
	}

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
		text-anchor: middle;
		font-family: 'Grostek Regular';
		font-size: 14px;
		fill: var(--color-heading);
	}

	.axis-title {
		font-family: 'Grostek Bold';
		font-size: 16px;
	}

	.slot {
		transition: transform 0.5s cubic-bezier(0.45, 0, 0.25, 1);
	}

	.dot {
		transition: fill 0.2s ease;
	}

	.band {
		transition: fill 0.35s ease;
	}
</style>
