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

	import type { Control, GroupBy, Notice, Party } from './notices';

	let { dataType }: { dataType: string } = $props();

	let selectedParty = $state<Party | null>(null);
	let bandControl = $state<Control>('senate');
	let groupBy = $state<GroupBy>('all');
	let hoveredNotice = $state<Notice | null>(null);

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
	<div id="control-bar" hidden={dataType === 'clotures'}>
		{#if dataType == 'notices'}
			<NoticesLegend
				selected={selectedParty}
				onToggle={toggleParty}
				{bandControl}
				{groupBy}
				onBandControlChange={(value) => (bandControl = value)}
				onGroupByChange={(value) => (groupBy = value)}
			/>
		{:else if dataType == 'noteworthy filibusters'}
			<NoteworthyLegend />
		{:else if dataType == 'clotures'}
			<ClotureLegend />
		{/if}
	</div>
	<div id="viz">
		{#if dataType == 'notices'}
			<NoticesView
				selected={selectedParty}
				{bandControl}
				{groupBy}
				onHover={(notice) => (hoveredNotice = notice)}
			/>
		{:else if dataType == 'noteworthy filibusters'}
			<NoteworthyView />
		{:else if dataType == 'clotures'}
			<ClotureView />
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

	#control-bar[hidden] {
		display: none;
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
