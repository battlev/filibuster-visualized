<script lang="ts">
	import * as d3 from 'd3';

	import MajorityBands from './MajorityBands.svelte';
	import NoteworthyRect from './NoteworthyRect.svelte';
	import { partyBands, type NoteworthySession, type SessionInteraction } from './noteworthy';
	import { congressOfYear, type BandControl, type Majorities } from './shared';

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

	const margin = { top: 20, right: 12, bottom: 44, left: 12 };
	const stripeHeight = 320;
	const majorityHeight = 10;

	// between sessions that share a Congress
	const gap = 10;
	const baseline = margin.top + stripeHeight;

	let width = $state(0);

	const congressOf = (s: NoteworthySession) => s.congress ?? congressOfYear(s.year);

	// oe column for every congress
	const congresses = $derived.by(() => {
		const [first, last] = d3.extent(sessions, congressOf) as [number, number];
		return d3.range(first, last + 1);
	});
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
</script>

<div class="plot" bind:clientWidth={width}>
	{#if width && sessions.length}
		<svg
			{width}
			height={baseline + margin.bottom}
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
				left={(c) => x(c)!}
				width={x.bandwidth()}
				top={margin.top - majorityHeight - 4}
				height={majorityHeight}
				opacity={0.45}
			/>

			{#each congresses.filter((c) => c % (width < 600 ? 10 : 5) === 0) as c (c)}
				<text class="tick" x={x(c)! + x.bandwidth() / 2} y={baseline + 18} text-anchor="middle">
					{c}
				</text>
			{/each}
			<text class="axis-title" x={width / 2} y={baseline + 40}>Congressional Term</text>
		</svg>
	{/if}
</div>

<style>
	.plot {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		min-width: 0;
	}

	svg {
		display: block;
		flex: none;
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
