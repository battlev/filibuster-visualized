<script lang="ts">
	import SelectControl from './SelectControl.svelte';
	import { bandControls, type BandControl } from './shared';
	import PolicyAreaPicker from './PolicyAreaPicker.svelte';
	import { clotureDefaultGroups, type Slot } from './policyAreas';
	import {
		clotureLines,
		clotureScales,
		lineColor,
		lineDash,
		lineWidth,
		outcomeLabel,
		type ClotureOutcome,
		type ClotureGroupBy,
		type ClotureType,
		type ClotureScale
	} from './clotures';

	type Props = {
		groupBy: ClotureGroupBy;
		onGroupByChange: (value: ClotureGroupBy) => void;
		bandControl: BandControl;
		onBandControlChange: (value: BandControl) => void;
		selectedLines: ClotureType[];
		onLineToggle: (line: ClotureType) => void;
		scale: ClotureScale;
		onScaleChange: (value: ClotureScale) => void;
		anchor: ClotureOutcome;
		onAnchorChange: (value: ClotureOutcome) => void;
		outcome: ClotureOutcome | null;
		onOutcomeToggle: (value: ClotureOutcome) => void;
		areaCounts: Map<string, number>;
		slots: Slot[];
		onSlotsChange: (value: Slot[]) => void;
	};

	let {
		groupBy,
		onGroupByChange,
		bandControl,
		onBandControlChange,
		selectedLines,
		onLineToggle,
		scale,
		onScaleChange,
		anchor,
		onAnchorChange,
		outcome,
		onOutcomeToggle,
		areaCounts,
		slots,
		onSlotsChange
	}: Props = $props();

	const outcomeKeys = [
		{ value: 'invoked', label: outcomeLabel.invoked, line: 'invoked' },
		{ value: 'failed', label: outcomeLabel.failed, line: 'failed' }
	] as const;
</script>

{#snippet keys(
	title: string,
	items: {
		label: string;
		line: ClotureType;
		dimmed: boolean;
		pressed: boolean;
		onclick: () => void;
	}[],
	kind: 'line' | 'swatch' = 'line'
)}
	<div class="control">
		<span class="label" id="lines-label">{title}</span>
		<div class="options" role="group" aria-labelledby="lines-label">
			{#each items as item (item.label)}
				<button
					type="button"
					class:dimmed={item.dimmed}
					aria-pressed={item.pressed}
					onclick={item.onclick}
				>
					{#if kind === 'swatch'}
						<span class="swatch" style:background={lineColor[item.line]}></span>
					{:else}
						<svg class="line-key" width="24" height="8" aria-hidden="true">
							<line
								x1="0"
								x2="24"
								y1="4"
								y2="4"
								stroke={lineColor[item.line]}
								stroke-width={lineWidth}
								stroke-dasharray={lineDash[item.line]}
							/>
						</svg>
					{/if}
					{item.label}
				</button>
			{/each}
		</div>
	</div>
{/snippet}

<div class="legend" role="group" aria-label="Chart controls">
	<SelectControl
		id="grid-by-select"
		label="Subplots"
		ariaLabel="Separate votes by policy area"
		value={groupBy}
		options={[
			{ value: 'all', label: 'None' },
			{ value: 'policy area', label: 'Policy Area' }
		]}
		onChange={onGroupByChange}
	/>

	{#if groupBy === 'policy area' && areaCounts.size > 0}
		<PolicyAreaPicker {areaCounts} defaults={clotureDefaultGroups} {slots} {onSlotsChange} />
	{/if}

	{#if !(groupBy === 'policy area' && scale === 'ratio')}
		<SelectControl
			id="band-control-select"
			label="Majority Annotation"
			ariaLabel="Party shown in the chart background"
			value={bandControl}
			options={bandControls}
			onChange={onBandControlChange}
		/>
	{/if}

	{#if groupBy === 'policy area'}
		{#if scale === 'ratio'}
			{@render keys(
				'Baseline',
				outcomeKeys.map((o) => ({
					label: o.label,
					line: o.line,
					dimmed: anchor !== o.value,
					pressed: anchor === o.value,
					onclick: () => onAnchorChange(o.value)
				})),
				'swatch'
			)}
		{:else}
			{@render keys(
				'Outcomes',
				outcomeKeys.map((o) => ({
					label: o.label,
					line: o.line,
					dimmed: outcome !== null && outcome !== o.value,
					pressed: outcome === o.value,
					onclick: () => onOutcomeToggle(o.value)
				})),
				'swatch'
			)}
		{/if}
		<SelectControl
			id="scale-select"
			label="Bars"
			ariaLabel="Show bars as a share of votes or as raw counts"
			value={scale}
			options={clotureScales}
			onChange={onScaleChange}
		/>
	{:else}
		{@render keys(
			'Lines',
			clotureLines.map((l) => ({
				label: l.label,
				line: l.value,
				dimmed: selectedLines.length > 0 && !selectedLines.includes(l.value),
				pressed: selectedLines.includes(l.value),
				onclick: () => onLineToggle(l.value)
			}))
		)}
	{/if}
</div>

<style>
	.legend {
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: flex-start;
		gap: 0.75rem 1.5rem;
		font-family: var(--font-body);
		font-size: 0.7rem;
		color: var(--color-text);
	}

	.control {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 0.3rem;
	}

	.label {
		font-family: var(--font-body-bold);
		font-size: 0.8rem;
		color: var(--color-chart-label);
	}

	.options {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}

	button {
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

	.swatch {
		width: 0.6rem;
		height: 0.6rem;
		border-radius: 50%;
	}

	button.dimmed {
		opacity: 0.45;
	}
</style>
