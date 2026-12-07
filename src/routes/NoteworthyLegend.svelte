<script lang="ts">
	import SelectControl from './SelectControl.svelte';
	import {
		noteworthyChartViews,
		responsibleColor,
		sessionTypes,
		type ResponsibleParty,
		type NoteworthyChartView,
		type SessionFilter
	} from './noteworthy';
	import { bandControls, type BandControl } from './shared';

	let {
		bandControl,
		chartView,
		onBandControlChange,
		onChartViewChange,
		filter,
		onFilterChange
	}: {
		bandControl: BandControl;
		chartView: NoteworthyChartView;
		onBandControlChange: (value: BandControl) => void;
		onChartViewChange: (value: NoteworthyChartView) => void;
		filter: SessionFilter;
		onFilterChange: (value: SessionFilter) => void;
	} = $props();

	// hardcoded from the CSV
	const parties = $derived<ResponsibleParty[]>(
		chartView === 'filibusters'
			? ['Democratic', 'Republican', 'Mixed']
			: ['Democratic', 'Republican', 'Independent', 'Mixed']
	);

	// these views draw sessions as rectangles rather than points
	const rects = $derived(chartView === 'all' || chartView === 'speeches');
</script>

<div class="legend" role="group" aria-label="Chart controls">
	<SelectControl
		id="chart-view-select"
		label="View"
		ariaLabel="Choose the view"
		value={chartView}
		options={noteworthyChartViews}
		onChange={onChartViewChange}
	/>
	{#if chartView !== 'speeches'}
		<SelectControl
			id="band-control-select"
			label="Majority Annotation"
			ariaLabel="Party shown in the chart background"
			value={bandControl}
			options={bandControls}
			onChange={onBandControlChange}
		/>
	{/if}
	<div class="control">
		<span class="control-label" id="responsible-party-label">Responsible Party</span>
		<div class="options" role="group" aria-labelledby="responsible-party-label">
			{#each parties as party (party)}
				<button
					type="button"
					class="key"
					class:dimmed={filter.party !== null && filter.party !== party}
					aria-pressed={filter.party === party}
					onclick={() =>
						onFilterChange({ ...filter, party: filter.party === party ? null : party })}
				>
					<span class="swatch" style:background={responsibleColor[party]}></span>
					{party}
				</button>
			{/each}
		</div>
	</div>
	{#if chartView !== 'filibusters'}
		<div class="control">
			<span class="control-label" id="session-type-label">Session Type</span>
			<div class="options" role="group" aria-labelledby="session-type-label">
				{#each sessionTypes as type (type)}
					<button
						type="button"
						class="key"
						class:dimmed={filter.type !== null && filter.type !== type}
						aria-pressed={filter.type === type}
						onclick={() => onFilterChange({ ...filter, type: filter.type === type ? null : type })}
					>
						<span
							class="swatch shape"
							class:square={rects}
							class:hollow={rects && type === 'Protest Speech'}
							class:triangle={!rects && type === 'Protest Speech'}
						></span>
						{type}
					</button>
				{/each}
			</div>
		</div>
	{/if}
</div>

<style>
	.legend {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 0.75rem 1.5rem;
		font-family: var(--font-body);
		font-size: 0.7rem;
		color: var(--color-text);
	}

	.control {
		display: flex;
		align-items: center;
		gap: 0.3rem;
	}

	.control-label {
		font-family: var(--font-body-bold);
		font-size: 0.8rem;
		color: var(--color-chart-label);
	}

	.options {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}

	.key {
		font: inherit;
		display: flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0;
		border: none;
		background: transparent;
		color: var(--color-heading);
		line-height: 1.2;
		cursor: pointer;
		transition: opacity 0.2s ease;
	}

	.key.dimmed {
		opacity: 0.45;
	}

	.swatch {
		width: 0.6rem;
		height: 0.6rem;
		border-radius: 50%;
	}

	.shape {
		background: #666;
	}

	.triangle {
		border-radius: 0;
		clip-path: polygon(50% 0, 100% 100%, 0 100%);
	}

	.square {
		border-radius: 0;
	}

	.hollow {
		box-sizing: border-box;
		border: 3px solid #666;
		background: transparent;
	}
</style>
