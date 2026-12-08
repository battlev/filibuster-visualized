<script lang="ts">
	import { slide } from 'svelte/transition';

	const slideMs = 500;
</script>

<div id="title" in:slide={{ duration: slideMs }} out:slide={{ duration: slideMs }}>
	<h1>Understanding The U.S. Senate Filibuster</h1>
	<h2>
		What is the Senate filibuster, and how can we recognize one in action? Use the timeline to navigate through the filibuster's history and relevant
		datasets.
	</h2>
</div>

<style>
	#title {
		padding-bottom: 0;
	}
</style>
