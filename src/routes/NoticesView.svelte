<script lang="ts">
	import { onMount } from 'svelte';
	import { backOut } from 'svelte/easing';
	import { scale } from 'svelte/transition';
	import * as d3 from 'd3';

	import { dotColor, type Party } from './parties';

	type Notice = {
		id: number;
		congress: number;
		party: Party;
		majority: Party;
		order: number;
		senator: string;
		title: string;
		date: string;
	};

	type Dot = Notice & { key: number; stack: number };

	let { selected }: { selected: Party | null } = $props();

	const margin = { top: 0, right: 0, bottom: 50, left: 0 };
	const bandColor: Record<Party, string> = { Democratic: '#eef7fe', Republican: '#fcebea' };
	const popIn = { delay: 300, duration: 300, easing: backOut };
	const popOut = { duration: 200 };

	// Data loading
	let notices = $state.raw<Notice[]>([]);

	function parseNotice(row: d3.DSVRowString, id: number): Notice {
		return {
			id,
			congress: Number(row.congress),
			party: row.senator_party as Party,
			majority: row.senate_majority as Party,
			order: Number(row.y_stack_congress),
			senator: row.senator ?? '',
			title: row.title ?? '',
			date: row.notice_date ?? ''
		};
	}

	onMount(() => {
		d3.csv('/notices.csv', parseNotice)
			.then((rows) => (notices = rows))
			.catch((err) => console.error(err));
	});

	// Per-congress summaries
	const congresses = $derived([...new Set(notices.map((n) => n.congress))].sort(d3.ascending));
	const majorities = $derived(new Map(notices.map((n) => [n.congress, n.majority])));
	const countsByCongress = $derived(
		d3.rollup(
			notices,
			(group) => group.length,
			(n) => n.congress
		)
	);
	const maxStack = $derived(d3.max(countsByCongress.values()) ?? 1);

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
</script>

<div class="notices">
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
				<text class="axis-title" x={width / 2} y={baseline + 46}>Congressional Term</text>

				<!-- group by position and color by party-->
				{#each dots as dot (dot.key)}
					<g class="slot" style:transform="translate({centerX(dot.congress)}px, {y(dot.stack)}px)">
						<circle
							class="dot"
							r={radius}
							fill={dotColor[dot.party]}
							in:scale={popIn}
							out:scale={popOut}
						>
							<title>{dot.senator} ({dot.party}), {dot.date}: {dot.title}</title>
						</circle>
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
	}

	.plot {
		flex: 1;
		position: relative;
		min-height: 300px;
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
		fill: #333;
	}

	.axis-title {
		font-family: 'Grostek Bold';
		font-size: 16px;
	}

	.slot {
		transition: transform 0.5s cubic-bezier(0.45, 0, 0.25, 1);
	}

	.dot {
		transition: fill 0.35s ease;
	}
</style>
