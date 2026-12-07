<script lang="ts">
	import NoticesView from './NoticesView.svelte';
	import NoticesLegend from './NoticesLegend.svelte';
	import NoteworthyView from './NoteworthyView.svelte';
	import NoteworthyLegend from './NoteworthyLegend.svelte';
	import NoteworthyDescription from './NoteworthyDescription.svelte';
	import ClotureView from './ClotureView.svelte';
	import ClotureLegend from './ClotureLegend.svelte';
	import ClotureDescription from './ClotureDescription.svelte';
	import NoticesDescription from './NoticesDescription.svelte';

	import {
		clotureLines as clotureLineOptions,
		type ClotureOutcome,
		type ClotureGroupBy,
		type ClotureType,
		type ClotureScale
	} from './clotures';
	import type { NoteworthyChartView, SessionFilter } from './noteworthy';
	import { clotureDefaultGroups, defaultSlots, type Slot } from './policyAreas';
	import type { GroupBy, Notice } from './notices';
	import type { BandControl, Party } from './shared';

	let { dataType }: { dataType: string } = $props();

	let selectedParty = $state<Party | null>(null);
	let bandControl = $state<BandControl>('senate');
	let groupBy = $state<GroupBy>('all');
	let clotureGroupBy = $state<ClotureGroupBy>('all');
	let clotureLines = $state<ClotureType[]>([]);
	let clotureScale = $state<ClotureScale>('ratio');
	let clotureAnchor = $state<ClotureOutcome>('invoked');
	let clotureOutcome = $state<ClotureOutcome | null>(null);
	let clotureAreaCounts = $state.raw(new Map<string, number>());
	let clotureSlots = $state<Slot[]>([]);
	let areaCounts = $state.raw(new Map<string, number>());
	let slots = $state<Slot[]>([]);
	let hoveredNotice = $state<Notice | null>(null);
	let noteworthyChartView = $state<NoteworthyChartView>('all');
	let sessionFilter = $state<SessionFilter>({ party: null, type: null });

	// a key can disappear with the view, so start the new view unfiltered
	function changeNoteworthyView(view: NoteworthyChartView) {
		noteworthyChartView = view;
		sessionFilter = { party: null, type: null };
	}

	function toggleLine(line: ClotureType) {
		const next = clotureLines.includes(line)
			? clotureLines.filter((l) => l !== line)
			: [...clotureLines, line];
		clotureLines = next.length === clotureLineOptions.length ? [] : next;
	}

	function toggleParty(party: Party) {
		selectedParty = selectedParty === party ? null : party;
	}
</script>

<section id="data-view">
	<div id="data-intro">
		{#if dataType == 'notices'}
			<NoticesDescription />
		{:else if dataType == 'noteworthy filibusters'}
			<NoteworthyDescription />
		{:else if dataType == 'clotures'}
			<ClotureDescription />
		{/if}
	</div>
	<div id="control-bar">
		{#if dataType == 'notices'}
			<NoticesLegend
				selected={selectedParty}
				onToggle={toggleParty}
				{bandControl}
				{groupBy}
				{areaCounts}
				{slots}
				onSlotsChange={(value) => (slots = value)}
				onBandControlChange={(value) => (bandControl = value)}
				onGroupByChange={(value) => (groupBy = value)}
			/>
		{:else if dataType == 'noteworthy filibusters'}
			<NoteworthyLegend
				{bandControl}
				chartView={noteworthyChartView}
				onBandControlChange={(value) => (bandControl = value)}
				onChartViewChange={changeNoteworthyView}
				filter={sessionFilter}
				onFilterChange={(value) => (sessionFilter = value)}
			/>
		{:else if dataType == 'clotures'}
			<ClotureLegend
				groupBy={clotureGroupBy}
				onGroupByChange={(value) => (clotureGroupBy = value)}
				{bandControl}
				onBandControlChange={(value) => (bandControl = value)}
				selectedLines={clotureLines}
				onLineToggle={toggleLine}
				scale={clotureScale}
				onScaleChange={(value) => (clotureScale = value)}
				anchor={clotureAnchor}
				onAnchorChange={(value) => (clotureAnchor = value)}
				outcome={clotureOutcome}
				onOutcomeToggle={(value) => (clotureOutcome = clotureOutcome === value ? null : value)}
				areaCounts={clotureAreaCounts}
				slots={clotureSlots}
				onSlotsChange={(value) => (clotureSlots = value)}
			/>
		{/if}
	</div>
	<div id="viz">
		{#if dataType == 'notices'}
			<NoticesView
				selected={selectedParty}
				{bandControl}
				{groupBy}
				{slots}
				onAreas={(counts) => {
					areaCounts = counts;
					slots = defaultSlots(counts);
				}}
				onHover={(notice) => (hoveredNotice = notice)}
			/>
		{:else if dataType == 'noteworthy filibusters'}
			<NoteworthyView
				chartView={noteworthyChartView}
				{bandControl}
				filter={sessionFilter}
			/>
		{:else if dataType == 'clotures'}
			<ClotureView
				groupBy={clotureGroupBy}
				selectedLines={clotureLines}
				scale={clotureScale}
				{bandControl}
				anchor={clotureAnchor}
				outcome={clotureOutcome}
				slots={clotureSlots}
				onAreas={(counts) => {
					clotureAreaCounts = counts;
					clotureSlots = defaultSlots(counts, clotureDefaultGroups);
				}}
			/>
		{/if}
	</div>
</section>

<style>
	#data-view {
		display: grid;
		flex: 1;
		min-width: 60rem;
		width: calc(100% - 4%);
		box-sizing: border-box;
		padding-bottom: 0.5rem;
		grid-template-columns: minmax(0, 4fr) minmax(0, 1fr);
		grid-template-rows: auto auto minmax(28rem, 1fr);
		grid-template-areas:
			'intro intro'
			'control control'
			'viz viz';
		gap: 0.5rem;
		margin: 0 2%;
		padding-top: 0;
	}

	#data-intro {
		grid-area: intro;
		min-height: 0;
		margin-bottom: 0.3rem;
		:global(p) {
			font-family: var(--font-body);
			font-size: 1.2rem;
			line-height: 1.4;
		}
	}

	#control-bar {
		grid-area: control;
		min-height: 0;
	}

	#viz {
		grid-area: viz;
		display: flex;
		flex-direction: column;
		min-width: 0;
		min-height: 0;
	}

/* 
	#data-intro,
	#control-bar,
	#viz{
		border: 1px dashed hsl(222, 17%, 31%);
	} */
</style>
