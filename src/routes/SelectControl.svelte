<script lang="ts" generics="T extends string">
	let {
		id,
		label,
		ariaLabel,
		value,
		options,
		onChange
	}: {
		id: string;
		label: string;
		ariaLabel: string;
		value: T;
		options: { value: T; label: string }[];
		onChange: (value: T) => void;
	} = $props();
</script>

<div class="control">
	<label for={id}>{label}</label>
	<select
		{id}
		name={id}
		aria-label={ariaLabel}
		{value}
		onchange={(e) => onChange(e.currentTarget.value as T)}
	>
		{#each options as o (o.value)}
			<option value={o.value}>{o.label}</option>
		{/each}
	</select>
</div>

<style>
	.control {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 0.3rem;
	}

	label {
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
</style>
