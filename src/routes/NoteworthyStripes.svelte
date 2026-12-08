<script lang="ts">
	import * as d3 from 'd3';

	import MajorityBands from './MajorityBands.svelte';
	import NoteworthyRect from './NoteworthyRect.svelte';
	import { partyBands, type NoteworthySession, type SessionInteraction } from './noteworthy';
	import {
		axisTicks,
		congressOfYear,
		lastCongress,
		type BandControl,
		type Majorities
	} from './shared';

	let {
		sessions,
		majorities,
		bandControl,
		interaction
	}: {
		sessions: NoteworthySession[];
		majorities: Map<number, Majorities>;
		bandControl: BandControl;
		interaction: SessionInteraction;
	} = $props();

	const margin = { top: 4, right: 12, bottom: 58, left: 12 };
	const majorityHeight = 10;

	// between sessions that share a Congress
	const gap = 10;

	let width = $state(0);
	let height = $state(0);

	const stripeHeight = $derived(Math.max(0, height - margin.top - margin.bottom));
	const baseline = $derived(margin.top + stripeHeight);

	const congressOf = (s: NoteworthySession) => s.congress ?? congressOfYear(s.year);

	// one column for every congress
	const congresses = $derived(d3.range(d3.min(sessions, congressOf)!, lastCongress + 1));
	const x = $derived(
		d3
			.scaleBand<number>()
			.domain(congresses)
			.range([margin.left, width - margin.right])
			.paddingInner(0.15)
	);

	const stripes = $derived(
		d3.groups(sessions, congressOf).flatMap(([congress, inCongress]) => {
			const height = (stripeHeight - gap * (inCongress.length - 1)) / inCongress.length;
			return inCongress.toReversed().map((session, i) => ({
				session,
				x: x(congress)!,
				y: margin.top + i * (height + gap),
				height
			}));
		})
	);

	const bands = $derived(partyBands(majorities, bandControl));

	const ticks = $derived(axisTicks(congresses[0], lastCongress, x.step(), 26, [2, 5, 10, 20]));
</script>

<div class="plot" bind:clientWidth={width} bind:clientHeight={height}>
	{#if width && height && sessions.length}
		<svg
			{width}
			{height}
			role="group"
			aria-label="Stripe chart of noteworthy filibusters and protest speeches by Congress"
		>
			{#each stripes as s (s.session.id)}
				<NoteworthyRect
					session={s.session}
					x={s.x}
					y={s.y}
					width={x.bandwidth()}
					height={s.height}
					{interaction}
				/>
			{/each}

			<MajorityBands
				{congresses}
				majorities={bands}
				left={(c) => x(c)! - (x.step() - x.bandwidth()) / 2}
				width={x.step()}
				top={baseline + 4}
				height={majorityHeight}
				opacity={0.45}
			/>

			{#each ticks as c (c)}
				<text class="tick" x={x(c)! + x.bandwidth() / 2} y={baseline + 32} text-anchor="middle">
					{c}
				</text>
			{/each}
			<text class="axis-title" x={width / 2} y={baseline + 54}>Congressional Term</text>
		</svg>
	{/if}
</div>

<style>
	.plot {
		flex: 1;
		position: relative;
		min-width: 0;
		min-height: 28rem;
	}

	svg {
		position: absolute;
		inset: 0;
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
