<script lang="ts">
	import type { GroupBy } from './notices';
	import { dotColor, bandControls, parties, type BandControl, type Party } from './shared';
	import SelectControl from './SelectControl.svelte';
	import PolicyAreaPicker from './PolicyAreaPicker.svelte';
	import type { Slot } from './policyAreas';
	type Props = {
		selected: Party | null;
		onToggle: (party: Party) => void;
		bandControl: BandControl;
		groupBy: GroupBy;
		onBandControlChange: (value: BandControl) => void;
		onGroupByChange: (value: GroupBy) => void;
		areaCounts: Map<string, number>;
		slots: Slot[];
		onSlotsChange: (value: Slot[]) => void;
	};

	let {
		selected,
		onToggle,
		bandControl,
		groupBy,
		onBandControlChange,
		onGroupByChange,
		areaCounts,
		slots,
		onSlotsChange
	}: Props = $props();
</script>

<div class="legend" role="group" aria-label="Chart controls">
	<SelectControl
		id="grid-by-select"
		label="Subplots"
		ariaLabel="Separate distribution by bill type or policy area"
		value={groupBy}
		options={[
			{ value: 'all', label: 'None' },
			{ value: 'bill type', label: 'Bill Type' },
			{ value: 'policy area', label: 'Policy Area' }
		]}
		onChange={onGroupByChange}
	/>
	{#if groupBy === 'policy area' && areaCounts.size > 0}
		<PolicyAreaPicker {areaCounts} {slots} {onSlotsChange} />
	{/if}
	<SelectControl
		id="band-control-select"
		label="Majority Annotation"
		ariaLabel="Party shown in the chart background"
		value={bandControl}
		options={bandControls}
		onChange={onBandControlChange}
	/>
	<div class="filter-by">
		<label id="filing-party-label" for="filing-party">Filing Senator Party</label>
		<div class="filing-party" id="filing-party" role="group" aria-labelledby="filing-party-label">
			{#each parties as party (party)}
				<button
					type="button"
					class:dimmed={selected !== null && selected !== party}
					aria-pressed={selected === party}
					onclick={() => onToggle(party)}
				>
					<span class="swatch" style:background={dotColor[party]}></span>
					{party}
				</button>
			{/each}
		</div>
	</div>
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
		font-size: .7rem;
		color: var(--color-text);
	}

	.legend > * {
		display: flex;
		flex-direction: row;
		justify-content: flex-start;
		align-items: center;
		gap: 0.3rem;
	}

	label {
		font-family: var(--font-body-bold);
		font-size: .8rem;
		color: var(--color-chart-label);
	}

	.filing-party {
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
		/* border-radius: 10px; */
		background: transparent;
		color: var(--color-heading);
		line-height: 1.2;
		cursor: pointer;
		transition:
			opacity 0.2s ease,
			border-color 0.15s ease,
			background-color 0.15s ease;
	}

	button:hover {
		border-color: hsl(220, 10%, 65%);
	}

	button.dimmed {
		opacity: 0.45;
	}

	.swatch {
		width: 0.6rem;
		height: 0.6rem;
		border-radius: 50%;
	}
</style>
