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
	import type { Party } from './parties';

	let { dataType }: { dataType: string } = $props();

	let selectedParty = $state<Party | null>(null);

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
			<NoticesLegend selected={selectedParty} onToggle={toggleParty} />
		{:else if dataType == 'noteworthy filibusters'}
			<NoteworthyLegend />
		{:else if dataType == 'clotures'}
			<ClotureLegend />
		{/if}
	</div>
	<div id="viz">
		{#if dataType == 'notices'}
			<NoticesView selected={selectedParty} />
		{:else if dataType == 'noteworthy filibusters'}
			<NoteworthyView />
		{:else if dataType == 'clotures'}
			<ClotureView />
		{/if}
	</div>
	<aside id="popup"></aside>
</section>

<style>
	#data-view {
		display: grid;
		grid-template-columns: 3fr 1fr;
		grid-template-rows: auto auto 1fr;
		grid-template-areas:
			'intro intro'
			'control control'
			'viz popup';
		gap: 1rem;
		margin: 0 2%;
		padding-top: 1rem;
	}

	#data-intro {
		grid-area: intro;
		min-height: 4rem;
		:global(p) {
			margin: 0;
			font-family: var(--font-body);
			font-size: 1.1rem;
		}
	}

	#control-bar {
		grid-area: control;
		min-height: 2rem;
	}

	#control-bar[hidden] {
		display: none;
	}

	#viz {
		grid-area: viz;
		display: flex;
		flex-direction: column;
		min-width: 0;
		min-height: 60vh;
	}

	#popup {
		grid-area: popup;
		min-height: 60vh;
	}

	#data-intro,
	#control-bar,
	#viz,
	#popup {
		border: 1px dashed hsl(222, 17%, 31%);
	}
</style>
