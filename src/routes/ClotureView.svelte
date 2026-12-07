<script lang="ts">
	import { onMount } from 'svelte';
	import * as d3 from 'd3';
	import { asset } from '$app/paths';

	import ClotureLineChart from './ClotureLineChart.svelte';
	import CloturePolicyChart from './CloturePolicyChart.svelte';
	import SubplotGrid from './SubplotGrid.svelte';
	import { countAreas, maxPerCongress, slotItems } from './subplots';
	import { bandMajorities, parseMajority, type BandControl } from './shared';
	import type { Slot } from './policyAreas';
	import {
		clotureLines,
		firstCongress,
		outcomeOfResult,
		type ClotureOutcome,
		type ClotureGroupBy,
		type ClotureType,
		type ClotureScale,
		type CongressRow,
		type Vote
	} from './clotures';

	let {
		groupBy,
		selectedLines,
		scale,
		bandControl,
		anchor,
		outcome,
		slots,
		onAreas
	}: {
		groupBy: ClotureGroupBy;
		selectedLines: ClotureType[];
		scale: ClotureScale;
		bandControl: BandControl;
		anchor: ClotureOutcome;
		outcome: ClotureOutcome | null;
		slots: Slot[];
		onAreas?: (areaCounts: Map<string, number>) => void;
	} = $props();

	let rows = $state.raw<CongressRow[]>([]);
	let votes = $state.raw<Vote[]>([]);
	let failed = $state(false);

	onMount(() => {
		Promise.all([
			d3.csv(asset('cloture_by_congress_party.csv'), (d) => ({
				congress: +d.congress!,
				startYear: +d.start_year!,
				endYear: +d.end_year!,
				motionsFiled: +d.motions_filed!,
				failedVotes: +d.failed_votes!,
				clotureInvoked: +d.cloture_invoked!,
				majority: parseMajority(d)
			})),
			d3.csv(asset('legislative_clotures_party.csv'), (d) => ({
				congress: +d.congress!,
				result: outcomeOfResult[d.result!],
				policyArea: d.policy_area ?? ''
			}))
		])
			.then(([r, v]) => {
				rows = r.sort((a, b) => a.startYear - b.startYear);
				votes = v;
				onAreas?.(countAreas(v));
			})
			.catch((err) => {
				console.error(err);
				failed = true;
			});
	});

	const panels = $derived(
		slots.map((slot) => ({ label: slot.id, title: slot.name, votes: slotItems(votes, slot) }))
	);
	// no band annotation on 100% bars
	const majorities = $derived(
		bandMajorities(rows, groupBy === 'policy area' && scale === 'ratio' ? 'none' : bandControl)
	);
	const maxCount = $derived(maxPerCongress(panels.map((p) => p.votes)));
	const firstTerm = $derived(
		d3.min(
			panels.flatMap((p) => p.votes),
			(v) => v.congress
		) ?? firstCongress
	);
	const visibleLines = $derived(
		clotureLines
			.map((l) => l.value)
			.filter((l) => selectedLines.length === 0 || selectedLines.includes(l))
	);
</script>

<div class="cloture">
	{#if failed}
		<p>Could not load cloture data.</p>
	{:else if groupBy === 'policy area'}
		<SubplotGrid {panels} columns={3}>
			{#snippet children(panel, axisTitle)}
				<CloturePolicyChart
					votes={panel.votes}
					{scale}
					{maxCount}
					{firstTerm}
					{majorities}
					{anchor}
					{outcome}
					{axisTitle}
				/>
			{/snippet}
		</SubplotGrid>
	{:else}
		<ClotureLineChart {rows} {majorities} visible={visibleLines} />
	{/if}
</div>

<style>
	.cloture {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-width: 0;
		min-height: 0;
	}
</style>
