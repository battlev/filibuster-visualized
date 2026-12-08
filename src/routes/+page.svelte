<script lang="ts">
	import DataView from './DataView.svelte';
	import Timeline from './Timeline.svelte';
	import Intro from './Intro.svelte';
	import { onMount } from 'svelte';
	import { cubicOut } from 'svelte/easing';
	import { slide } from 'svelte/transition';
	import { preloadCsvs } from './data';

	let dataViewVisible = $state(false);
	let currentData = $state('');

	const slideMs = 500;

	onMount(preloadCsvs);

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
			<div class="intro-wrap" transition:slide={{ duration: slideMs, easing: cubicOut }}>
				<Intro />
			</div>
		{/if}

		<Timeline detailsVisible={!dataViewVisible} onClick={dataViewToggle} />
	</header>

	{#if dataViewVisible}
		<div class="data-wrap">
			<DataView dataType={currentData} />
		</div>
	{/if}
</div>

<style>

	.intro-wrap {
		padding-top: max(0px, (100dvh - 37.5vw - 262px) / 2);
	}

	.page.fit {
		display: flex;
		flex-direction: column;
		min-height: calc(100dvh - 24px);
	}

	.page.fit :global(header) {
		flex: none;
	}


	.data-wrap {
		flex: 1 0 auto;
		min-height: calc(100dvh - 24px - 49px - 4.3vw);
		display: flex;
		flex-direction: column;
	}

	:global(header) {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		margin: 0 2%;
	}
</style>
