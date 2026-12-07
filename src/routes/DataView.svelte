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


	function toggleLine(line: ClotureType) {
		const next = clotureLines.includes(line)
			? clotureLines.filter((l) => l !== line)
			: [...clotureLines, line];
		clotureLines = next.length === clotureLineOptions.length ? [] : next;
	}

	function toggleParty(party: Party) {
		selectedParty = selectedParty === party ? null : party;
	}

	function selectNoteworthySession(session: NoteworthySession) {
		selectedSession = session;
	}

	$effect(() => {
		if (dataType !== 'noteworthy filibusters') selectedSession = null;
	});
</script>

<section id="data-view" class:noteworthy={dataType === 'noteworthy filibusters'}>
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
				areaAnnotation={noteworthyAreaAnnotation}
				chartView={noteworthyChartView}
				onAreaAnnotationChange={(value) => {
					noteworthyAreaAnnotation = value;
				}}
				onChartViewChange={(value) => {
					noteworthyChartView = value;
				}}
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
				areaAnnotation={noteworthyAreaAnnotation}
				chartView={noteworthyChartView}
				onSessionSelect={selectNoteworthySession}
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
	{#if dataType === 'noteworthy filibusters'}
		<aside id="popup">
			<section class="session-details" aria-live="polite">
				<h2>Session details</h2>
				{#if selectedSession}
					<dl>
						<dt>Subject</dt>
						<dd>{selectedSession.subject}</dd>
						<dt>Type</dt>
						<dd>{selectedSession.type}</dd>
						<dt>Date</dt>
						<dd>{selectedSession.date}</dd>
						<dt>Duration</dt>
						<dd>{selectedSession.duration}</dd>
						<dt>Responsible Party</dt>
						<dd>{selectedSession.responsibleParty}</dd>
						<dt>Bill Type and Number</dt>
						<dd>{selectedSession.billTypeAndNumber}</dd>
						<dt>Congress Term</dt>
						<dd>{selectedSession.congressTerm}</dd>
						<dt>Notes from U.S. Senate</dt>
						<dd>{selectedSession.usSenateNotes}</dd>
					</dl>
				{:else}
					<p>Click a point to view its information.</p>
				{/if}
			</section>
		</aside>
	{/if}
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

	#data-view.noteworthy {
		grid-template-rows: auto auto minmax(28rem, 1fr) auto;
		grid-template-areas:
			'intro intro'
			'control control'
			'viz viz'
			'popup popup';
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

	#popup {
		grid-area: popup;
		min-width: 0;
		position: relative;
		left: 50%;
		width: 100vw;
		transform: translateX(-50%);
	}

	.session-details {
		box-sizing: border-box;
		width: 100%;
		padding: 1.25rem;
		border: 1px solid hsl(222 17% 31% / 16%);
		border-top: 3px solid var(--color-theme-1);
		background: var(--color-bg);
		box-shadow: 0 4px 14px rgb(15 23 42 / 9%);
		color: var(--color-text);
		font-family: var(--font-body);
	}

	.session-details h2 {
		margin: 0 0 1.1rem;
		color: var(--color-heading);
		font-family: var(--font-heading);
		font-size: 1.15rem;
		line-height: 1.3;
	}

	.session-details p {
		margin: 0;
		padding: 0.85rem;
		background: hsl(222 17% 31% / 5%);
		color: var(--color-text);
		font-size: 0.95rem;
		line-height: 1.55;
	}

	.session-details dl {
		margin: 0;
	}

	.session-details dt {
		margin-top: 0.9rem;
		color: var(--color-theme-1-dark);
		font-family: var(--font-heading);
		font-size: 0.75rem;
		letter-spacing: 0.035em;
		text-transform: uppercase;
	}

	.session-details dt:first-child {
		margin-top: 0;
	}

	.session-details dd {
		margin: 0.2rem 0 0;
		padding-bottom: 0.65rem;
		border-bottom: 1px solid hsl(222 17% 31% / 10%);
		font-size: 0.95rem;
		line-height: 1.5;
		overflow-wrap: anywhere;
	}

	.session-details dd:first-of-type {
		color: var(--color-heading);
		font-size: 1.05rem;
		font-weight: 700;
	}

	.session-details dd:last-child {
		padding-bottom: 0;
		border-bottom: 0;
	}

/* 
	#data-intro,
	#control-bar,
	#viz{
		border: 1px dashed hsl(222, 17%, 31%);
	} */
</style>
