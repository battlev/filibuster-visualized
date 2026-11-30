<script lang="ts">
	// chart dimensions measured from the container
	let width = $state(0);
	let height = $state(0);
</script>

<div class="noteworthy">
	<div class="plot" bind:clientWidth={width} bind:clientHeight={height}>
		{#if width && height}
			<svg class="chart" {width} {height} role="img" aria-label="Noteworthy filibusters chart">
				<!-- TODO: d3 visual -->
				<text x={width / 2} y={height / 2} text-anchor="middle">Noteworthy filibusters visual</text>
			</svg>
		{/if}
	</div>
</div>

<style>
	.noteworthy {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.plot {
		flex: 1;
		position: relative;
		min-height: 300px;
	}

	.chart {
		position: absolute;
		inset: 0;
	}
</style>
