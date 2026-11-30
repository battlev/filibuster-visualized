<script lang="ts">
	import DataView from './DataView.svelte';
	import Timeline from './Timeline.svelte';
	import Intro from './Intro.svelte';
	import { slide } from 'svelte/transition';

	let dataViewVisible = $state(false);
	let currentData = $state('');

	const slideMs = 500;

	function dataViewToggle(dataType?: string) {
		currentData = dataType || '';
		dataViewVisible = currentData != '' ? true : false;
	}
</script>

<svelte:head>
	<title>The Filibuster Visualized</title>
	<meta name="description" content="Svelte demo app" />
</svelte:head>

<header>
	{#if !dataViewVisible}
		<Intro />
	{/if}

	<Timeline detailsVisible={!dataViewVisible} onClick={dataViewToggle} />
</header>

{#if dataViewVisible}
	<div out:slide={{ duration: slideMs }} in:slide={{ duration: slideMs }}>
		<DataView dataType={currentData} />
	</div>
{/if}

<style>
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
