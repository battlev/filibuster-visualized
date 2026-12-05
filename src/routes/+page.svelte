<script lang="ts">
	import DataView from './DataView.svelte';
	import Timeline from './Timeline.svelte';
	import Intro from './Intro.svelte';
	import { slide } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';

	let dataViewVisible = $state(false);
	let currentData = $state('');

	const slideMs = 500;

	function dataViewToggle(dataType?: string) {
		currentData = dataType || '';
		dataViewVisible = currentData != '';
	}
</script>

<svelte:head>
	<title>The Filibuster Visualized</title>
	<meta name="description" content="Svelte demo app" />
</svelte:head>

<div class="page" class:fit={dataViewVisible}>
	<header>
		{#if !dataViewVisible}
			<div
				transition:slide={{ duration: slideMs, easing: cubicOut }}
			>
				<Intro />
			</div>
		{/if}

		<Timeline detailsVisible={!dataViewVisible} onClick={dataViewToggle} />
	</header>

	{#if dataViewVisible}
		<div
			class="data-wrap"
			transition:slide={{ duration: slideMs, easing: cubicOut }}
		>
			<DataView dataType={currentData} />
		</div>
	{/if}
</div>

<style>
	.page.fit {
		display: flex;
		flex-direction: column;
		min-height: calc(100dvh - 24px);
	}

	.page.fit :global(header) {
		flex: none;
	}

	.data-wrap {
		flex: 1;
		display: flex;
		flex-direction: column;
	}

	:global(header) {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		margin: 0 2%;
	}

	section {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		flex: 0.6;
	}

	h1 {
		width: 100%;
	}
</style>
