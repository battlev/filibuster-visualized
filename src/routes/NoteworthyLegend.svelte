<div class="legend" role="group" aria-label="Noteworthy filibusters legend">
	<div class="legend-group" role="group" aria-label="Responsible party">
		<span class="legend-item">
			<span class="marker circle democrat" aria-hidden="true"></span>
			Democrat
		</span>
		<span class="legend-item">
			<span class="marker circle republican" aria-hidden="true"></span>
			Republican
		</span>
		<span class="legend-item">
			<span class="marker circle mixed" aria-hidden="true"></span>
			Mixed
		</span>
	</div>
	<div class="legend-group" role="group" aria-label="Session type">
		<span class="legend-item">
			<span class="marker circle type" aria-hidden="true"></span>
			Filibuster
		</span>
		<span class="legend-item">
			<span class="marker triangle" aria-hidden="true"></span>
			Protest Speech
		</span>
	</div>
</div>

<style>
	.legend {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.75rem 1.5rem;
		min-height: 2rem;
		font-family: 'Grostek Regular';
		font-size: 0.875rem;
	}

	.legend-group {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.75rem;
	}

	.legend-item {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		white-space: nowrap;
	}

	.marker {
		display: inline-block;
		flex: none;
	}

	.circle {
		width: 0.6rem;
		height: 0.6rem;
		border-radius: 50%;
	}

	.democrat {
		background: #4dabee;
	}

	.republican {
		background: #d63530;
	}

	.mixed {
		background: purple;
	}

	.type,
	.triangle {
		background: #666;
	}

	.triangle {
		width: 0;
		height: 0;
		background: transparent;
		border-right: 0.35rem solid transparent;
		border-bottom: 0.6rem solid #666;
		border-left: 0.35rem solid transparent;
	}
</style>
