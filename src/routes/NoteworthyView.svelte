<script lang="ts">
	import { onMount } from 'svelte';
	import {
		isNoteworthySessionMessage,
		type NoteworthyAreaAnnotation,
		type NoteworthyChartView,
		type NoteworthySession
	} from './noteworthy-session';

	let {
		areaAnnotation,
		chartView,
		onSessionSelect
	}: {
		areaAnnotation: NoteworthyAreaAnnotation;
		chartView: NoteworthyChartView;
		onSessionSelect: (session: NoteworthySession) => void;
	} = $props();
	let iframe: HTMLIFrameElement;

	function sendChartSettings(
		selectedAreaAnnotation: NoteworthyAreaAnnotation,
		selectedChartView: NoteworthyChartView
	) {
		if (!iframe?.contentWindow) return;

		iframe.contentWindow.postMessage(
			{
				type: 'noteworthy-chart-settings-changed',
				areaAnnotation: selectedAreaAnnotation,
				chartView: selectedChartView
			},
			window.location.origin
		);
	}

	$effect(() => {
		sendChartSettings(areaAnnotation, chartView);
	});

	onMount(() => {
		function handleMessage(event: MessageEvent<unknown>) {
			if (event.origin !== window.location.origin || event.source !== iframe.contentWindow) return;
			if (!isNoteworthySessionMessage(event.data)) return;

			onSessionSelect(event.data.session);
		}

		window.addEventListener('message', handleMessage);
		return () => window.removeEventListener('message', handleMessage);
	});
</script>

<div class="noteworthy">
	<iframe
		bind:this={iframe}
		src="/noteable-fili-chart/index.html"
		title="Noteworthy Filibusters Visualization"
		onload={() => sendChartSettings(areaAnnotation, chartView)}
	></iframe>
</div>

<style>
	.noteworthy {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-width: 0;
		width: 100%;
	}

	iframe {
		width: 100%;
		height: 600px;
		border: none;
		background: white;
	}
</style>
