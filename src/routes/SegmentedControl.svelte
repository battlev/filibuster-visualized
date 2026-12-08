<script lang="ts" generics="T extends string">
	let {
		label,
		ariaLabel,
		value,
		options,
		onChange
	}: {
		label: string;
		ariaLabel: string;
		value: T;
		options: { value: T; label: string }[];
		onChange: (value: T) => void;
	} = $props();
</script>

<div class="control">
	<span class="label">{label}</span>
	<div class="segments" role="group" aria-label={ariaLabel}>
		{#each options as o (o.value)}
			<button type="button" aria-pressed={value === o.value} onclick={() => onChange(o.value)}>
				{o.label}
			</button>
		{/each}
	</div>
</div>

<style>
	.control {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}

	.label {
		font-family: var(--font-body-bold);
		font-size: 0.8rem;
		color: var(--color-chart-label);
	}

	.segments {
		display: flex;
		border: 1px solid #ccc;
		border-radius: 4px;
		overflow: hidden;
	}

	button {
		padding: 0.25rem 0.55rem;
		border: none;
		background: white;
		color: var(--color-heading);
		font-family: var(--font-body);
		font-size: 0.7rem;
		line-height: 1.2;
		cursor: pointer;
	}

	button + button {
		border-left: 1px solid #ccc;
	}

	button[aria-pressed='true'] {
		background: var(--color-heading);
		color: white;
	}

	button:focus-visible {
		outline: 2px solid var(--color-theme-1);
		outline-offset: -2px;
	}
</style>
