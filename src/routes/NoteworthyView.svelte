<script lang="ts">
	import * as d3 from 'd3';
	import { onMount } from 'svelte';

	import NoteworthyBarChart from './NoteworthyBarChart.svelte';
	import NoteworthyStripes from './NoteworthyStripes.svelte';
	import NoteworthySwarmChart from './NoteworthySwarmChart.svelte';
	import SubplotGrid from './SubplotGrid.svelte';
	import {
		formatDuration,
		loadNoteworthy,
		responsibleParties,
		sessionTypes,
		tactics,
		type NoteworthyChartView,
		type NoteworthySession,
		type SessionFilter,
		type SessionInteraction
	} from './noteworthy';
	import type { BandControl, Majorities } from './shared';

	let {
		chartView,
		bandControl,
		filter
	}: {
		chartView: NoteworthyChartView;
		bandControl: BandControl;
		filter: SessionFilter;
	} = $props();

	let sessions = $state.raw<NoteworthySession[]>([]);
	let majorities = $state.raw(new Map<number, Majorities>());
	let failed = $state(false);
	let hovered = $state.raw<NoteworthySession | null>(null);
	let container: HTMLDivElement;
	let tip = $state.raw({ left: 0, top: 0 });
	const tipWidth = 260;
	const formatDate = d3.timeFormat('%B %-d, %Y');

	// Beside the hovered mark, at the top of its chart, as in the notices chart
	function hover(session: NoteworthySession | null, mark?: Element) {
		hovered = session;
		const chart = mark?.closest('svg');
		if (!mark || !chart) return;
		const bounds = container.getBoundingClientRect();
		const box = mark.getBoundingClientRect();
		const center = box.left + box.width / 2 - bounds.left;
		tip = {
			left: Math.max(0, Math.min(center + 12, bounds.width - tipWidth)),
			top: chart.getBoundingClientRect().top - bounds.top
		};
	}

	const interaction = $derived<SessionInteraction>({ hovered, filter, onHover: hover });

	onMount(() => {
		loadNoteworthy()
			.then((data) => ({ sessions, majorities } = data))
			.catch((err) => {
				console.error(err);
				failed = true;
			});
	});

	type Panel = {
		label: string;
		title: string;
		category: (session: NoteworthySession) => string;
		categories: readonly string[];
	};

	const typePanel: Panel = {
		label: 'type',
		title: 'By Filibuster Type',
		category: (s) => s.type,
		categories: sessionTypes
	};
	const tacticPanel: Panel = {
		label: 'tactic',
		title: 'By Tactic',
		category: (s) => s.tactic,
		categories: tactics
	};
	const partyPanel: Panel = {
		label: 'party',
		title: 'By Responsible Party',
		category: (s) => s.responsibleParty,
		categories: responsibleParties
	};

	const panels = $derived([chartView === 'filibusters' ? tacticPanel : typePanel, partyPanel]);

	const shown = $derived.by(() => {
		if (chartView === 'filibusters') return sessions.filter((s) => s.type === 'Filibuster');
		if (chartView === 'speeches') {
			// longest first
			return sessions
				.filter(
					(s) =>
						s.speechHours !== null &&
						(s.type === 'Protest Speech' || s.tactic === 'Individual speech')
				)
				.sort((a, b) => b.speechHours! - a.speechHours!);
		}
		return sessions;
	});
</script>

<div class="noteworthy" bind:this={container}>
	{#if failed}
		<p>Could not load noteworthy filibuster data.</p>
	{:else if chartView === 'all'}
		<NoteworthyStripes sessions={shown} {majorities} {bandControl} {interaction} />
	{:else if chartView === 'speeches'}
		<NoteworthyBarChart sessions={shown} {interaction} />
	{:else}
		<SubplotGrid {panels} columns={1}>
			{#snippet children(panel, axisTitle)}
				<NoteworthySwarmChart
					sessions={shown}
					category={panel.category}
					categories={panel.categories}
					{majorities}
					{bandControl}
					{interaction}
					{axisTitle}
				/>
			{/snippet}
		</SubplotGrid>
	{/if}

	{#if hovered}
		<div class="chart-tooltip" style:left="{tip.left}px" style:top="{tip.top}px">
			<span class="heading">
				{hovered.subject}{#if hovered.bill}, {hovered.bill}{/if}
			</span><br />
			{#if chartView === 'speeches'}
				Speech Length: {formatDuration(hovered.speechHours!)}<br />
			{/if}
			Congressional Term: {hovered.congress ?? 'Unknown'}<br />
			{formatDate(hovered.startDate)}
		</div>
	{/if}
</div>

<style>
	.noteworthy {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-width: 0;
		min-height: 0;
		position: relative;
	}

	.heading {
		font-family: 'Grostek Bold';
	}
</style>
