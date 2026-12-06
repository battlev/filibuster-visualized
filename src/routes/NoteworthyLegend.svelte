<script lang="ts">
	import {
		isNoteworthyAreaAnnotation,
		isNoteworthyChartView,
		type NoteworthyAreaAnnotation,
		type NoteworthyChartView
	} from './noteworthy-session';

	let {
		areaAnnotation,
		chartView,
		onAreaAnnotationChange,
		onChartViewChange
	}: {
		areaAnnotation: NoteworthyAreaAnnotation;
		chartView: NoteworthyChartView;
		onAreaAnnotationChange: (value: NoteworthyAreaAnnotation) => void;
		onChartViewChange: (value: NoteworthyChartView) => void;
	} = $props();

	let areaTooltipVisible = $state(false);
	let areaTooltipPosition = $state({ left: 0, top: 0 });

	function showAreaTooltip(event: PointerEvent) {
		if (chartView !== 'duration') return;
		const target = event.currentTarget;
		if (!(target instanceof HTMLElement)) return;

		const bounds = target.getBoundingClientRect();
		areaTooltipPosition = {
			left: event.clientX - bounds.left + 12,
			top: event.clientY - bounds.top + 12
		};
		areaTooltipVisible = true;
	}

	function showAreaTooltipOnFocus(event: FocusEvent) {
		if (chartView !== 'duration') return;
		const target = event.currentTarget;
		if (!(target instanceof HTMLElement)) return;

		const bounds = target.getBoundingClientRect();
		areaTooltipPosition = { left: bounds.width + 8, top: 0 };
		areaTooltipVisible = true;
	}

	function hideAreaTooltip() {
		areaTooltipVisible = false;
	}

	$effect(() => {
		if (chartView !== 'duration') hideAreaTooltip();
	});

	const areaAnnotationLabels: Record<NoteworthyAreaAnnotation, string> = {
		none: 'None',
		senate: 'Senate Majority',
		executive: 'Executive Majority',
		house: 'House Majority'
	};
</script>

<div class="legend-controls">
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
	<div class="visualization-controls">
		<div class="chart-view">
			<label for="chart-view-select">Chart View</label>
			<select
				id="chart-view-select"
				aria-label="Choose the chart view"
				value={chartView}
				onchange={(event) => {
					const value = event.currentTarget.value;
					if (isNoteworthyChartView(value)) onChartViewChange(value);
				}}
			>
				<option value="none">None</option>
				<option value="year">Compare by year</option>
				<option value="duration">Compare by session duration</option>
			</select>
		</div>
		<div class="area-annotation" class:disabled={chartView === 'duration'}>
			<span class="control-label" id="area-annotation-label">Area Annotation</span>
			{#if chartView === 'duration'}
				<button
					class="disabled-select"
					type="button"
					aria-disabled="true"
					aria-labelledby="area-annotation-label area-annotation-value"
					aria-describedby="area-annotation-help"
					onpointerenter={showAreaTooltip}
					onpointermove={showAreaTooltip}
					onpointerleave={hideAreaTooltip}
					onfocus={showAreaTooltipOnFocus}
					onblur={hideAreaTooltip}
				>
					<span id="area-annotation-value">{areaAnnotationLabels[areaAnnotation]}</span>
					<span class="select-indicator" aria-hidden="true"></span>
				</button>
			{:else}
				<select
					id="area-annotation-select"
					aria-labelledby="area-annotation-label"
					value={areaAnnotation}
					onchange={(event) => {
						const value = event.currentTarget.value;
						if (isNoteworthyAreaAnnotation(value)) onAreaAnnotationChange(value);
					}}
				>
					<option value="none">None</option>
					<option value="senate">Senate Majority</option>
					<option value="house">House Majority</option>
					<option value="executive">Executive Majority</option>
				</select>
			{/if}
			{#if chartView === 'duration' && areaTooltipVisible}
				<div
					class="area-tooltip"
					role="tooltip"
					style:left="{areaTooltipPosition.left}px"
					style:top="{areaTooltipPosition.top}px"
				>
					Majority shading is tied to year, so it isn’t available when the x-axis shows duration.
				</div>
			{/if}
			{#if chartView === 'duration'}
				<span class="visually-hidden" id="area-annotation-help">
					Majority shading is tied to year, so it isn’t available when the x-axis shows duration.
				</span>
			{/if}
		</div>
	</div>
</div>

<style>
	.legend-controls {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.4rem;
	}

	.legend {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.75rem 1.5rem;
		min-height: 2rem;
		font-family: 'Grostek Regular';
		font-size: 0.875rem;
	}

	.visualization-controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem 1.5rem;
	}

	.chart-view,
	.legend-group {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.75rem;
	}

	.chart-view,
	.area-annotation {
		display: flex;
		align-items: center;
		gap: 0.3rem;
		font-family: var(--font-body);
		font-size: 0.7rem;
		color: var(--color-text);
	}

	.area-annotation {
		position: relative;
	}

	label,
	.control-label {
		font-family: var(--font-body-bold);
		font-size: 0.8rem;
		color: var(--color-chart-label);
	}

	select {
		padding: 0;
		border: none;
		background-color: #fff;
		color: var(--color-heading);
		font-family: var(--font-body);
		font-size: 0.7rem;
		line-height: 1.2;
		cursor: pointer;
	}

	.area-annotation.disabled {
		cursor: not-allowed;
	}

	.disabled-select {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0;
		border: none;
		background: #fff;
		color: var(--color-heading);
		font-family: var(--font-body);
		font-size: 0.7rem;
		line-height: 1.2;
		opacity: 0.55;
		cursor: not-allowed;
	}

	.select-indicator {
		width: 0;
		height: 0;
		border-top: 0.25rem solid currentColor;
		border-right: 0.2rem solid transparent;
		border-left: 0.2rem solid transparent;
	}

	.area-tooltip {
		position: absolute;
		z-index: 20;
		width: min(16rem, calc(100vw - 2rem));
		padding: 0.5rem 0.65rem;
		border: 1px solid hsl(222 17% 31% / 16%);
		background: var(--color-bg);
		box-shadow: 0 4px 14px rgb(15 23 42 / 14%);
		color: var(--color-text);
		font-family: var(--font-body);
		font-size: 0.8rem;
		line-height: 1.4;
		pointer-events: none;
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
