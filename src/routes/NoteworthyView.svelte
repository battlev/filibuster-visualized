<script lang="ts">
	import { onMount } from 'svelte';
	import {
		isNoteworthySessionMessage,
		type NoteworthySession
	} from './noteworthy-session';

	let { onSessionSelect }: { onSessionSelect: (session: NoteworthySession) => void } = $props();
	let iframe: HTMLIFrameElement;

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
		height: 750px;
		border: none;
		background: white;
	}
</style>
