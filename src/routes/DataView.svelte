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
	import type { NoteworthySession } from './noteworthy-session';

	let { dataType }: { dataType: string } = $props();

	let selectedParty = $state<Party | null>(null);
	let selectedSession = $state<NoteworthySession | null>(null);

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
			<NoteworthyView onSessionSelect={selectNoteworthySession} />
		{:else if dataType == 'clotures'}
			<ClotureView />
		{/if}
	</div>
	<aside id="popup">
		{#if dataType === 'noteworthy filibusters'}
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
						<dt>Party</dt>
						<dd>{selectedSession.party}</dd>
					</dl>
				{:else}
					<p>Click a point to view its information.</p>
				{/if}
			</section>
		{/if}
	</aside>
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

	#data-intro,
	#control-bar,
	#viz,
	#popup {
		border: 1px dashed hsl(222, 17%, 31%);
	}
</style>
