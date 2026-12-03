<script lang="ts">
	import { controls, dotColor, parties, type Control, type GroupBy, type Party } from './notices';
	type Props = {
		selected: Party | null;
		onToggle: (party: Party) => void;
		bandControl: Control;
		groupBy: GroupBy;
		onBandControlChange: (value: Control) => void;
		onGroupByChange: (value: GroupBy) => void;
	};

	let { selected, onToggle, bandControl, groupBy, onBandControlChange, onGroupByChange }: Props =
		$props();
</script>

<div class="legend" role="group" aria-label="Chart controls">
	<div class="grid-by">
		<label for="grid-by-select">Subplots</label>
		<select
			name="grid-by-select"
			id="grid-by-select"
			aria-label="Separate distribution by bill type or policy area"
			value={groupBy}
			onchange={(e) => onGroupByChange(e.currentTarget.value as GroupBy)}
		>
			<option value="all">None</option>
			<option value="bill type">Bill Type</option>
			<option value="policy area">Policy Area</option>
		</select>
	</div>
	<div class="grid-by">
		<label for="band-control-select">Area Annotation</label>
		<select
			name="band-control-select"
			id="band-control-select"
			aria-label="Party shown in the chart background"
			value={bandControl}
			onchange={(e) => onBandControlChange(e.currentTarget.value as Control)}
		>
			{#each controls as c (c.value)}
				<option value={c.value}>{c.label}</option>
			{/each}
		</select>
	</div>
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

	select {
		/* appearance: none; */
		padding: 0;
		border: none;
		/* border-radius: 10px; */
		background-color: #fff;
		color: var(--color-heading);
		font-family: var(--font-body);
		font-size: 0.7rem;
		line-height: 1.2;
		cursor: pointer;
		transition:
			border-color 0.15s ease,
			box-shadow 0.15s ease;
	}

	select:hover {
		border-color: hsl(220, 10%, 65%);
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
