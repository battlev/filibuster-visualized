<script lang="ts">
	import { dotColor, parties, type Party } from './parties';

	type Props = {
		selected: Party | null;
		onToggle: (party: Party) => void;
	};

	let { selected, onToggle }: Props = $props();
</script>

<div class="legend" role="group" aria-label="Filter by senator party">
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

<style>
	.legend {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-height: 2rem;
		font-family: 'Grostek Regular';
		font-size: 0.875rem;
	}

	button {
		display: flex;
		align-items: center;
		gap: 0.3rem;
		padding: 0;
		background: none;
		border: none;
		cursor: pointer;
		color: inherit;
		transition: opacity 0.2s ease;
	}

	button.dimmed {
		opacity: 0.35;
	}

	.swatch {
		width: 1rem;
		height: 1rem;
		border-radius: 50%;
	}
</style>
