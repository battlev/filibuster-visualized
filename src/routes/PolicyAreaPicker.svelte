<script lang="ts">
	import { defaultSlots, type Slot } from './policyAreas';

	type Props = {
		areaCounts: Map<string, number>;
		// groups restored by "Reset to defaults"
		defaults?: string[];
		slots: Slot[];
		onSlotsChange: (value: Slot[]) => void;
	};

	let { areaCounts, defaults, slots, onSlotsChange }: Props = $props();

	// The slot being edited; null when the editor is closed
	let draft = $state<{ id: string; name: string; areas: string[] } | null>(null);

	const rawAreas = $derived([...areaCounts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));
	const canSave = $derived(!!draft && draft.name.trim() !== '' && draft.areas.length > 0);

	function startEdit(slot: Slot) {
		draft = { id: slot.id, name: slot.name, areas: [...slot.areas] };
	}

	function toggleArea(area: string, checked: boolean) {
		if (!draft) return;
		draft.areas = checked ? [...draft.areas, area] : draft.areas.filter((a) => a !== area);
	}

	function save() {
		if (!draft || !canSave) return;
		const { id, name, areas } = draft;
		onSlotsChange(slots.map((s) => (s.id === id ? { id, name: name.trim(), areas } : s)));
		draft = null;
	}

	function reset() {
		onSlotsChange(defaultSlots(areaCounts, defaults));
		draft = null;
	}
</script>

<details class="picker">
	<summary>
		<span class="label">Policy Areas</span>
		Edit subplots
	</summary>

	<div class="panel">
		<div class="list">
			<ol class="slots" aria-label="Subplots">
				{#each slots as slot (slot.id)}
					<li class:editing={draft?.id === slot.id}>
						<span class="slot-name">{slot.name}</span>
						<button type="button" onclick={() => startEdit(slot)}>Edit</button>
					</li>
				{/each}
			</ol>

			<div class="actions">
				<button type="button" onclick={reset}>Reset to defaults</button>
			</div>
		</div>

		{#if draft}
			<div class="editor">
				<label class="field">
					Name
					<input type="text" bind:value={draft.name} />
				</label>

				<div class="areas" role="group" aria-label="Policy areas in this subplot">
					{#each rawAreas as [area] (area)}
						<label class="area">
							<input
								type="checkbox"
								checked={draft.areas.includes(area)}
								onchange={(e) => toggleArea(area, e.currentTarget.checked)}
							/>
							<span>{area}</span>
						</label>
					{/each}
				</div>

				<div class="actions">
					<button type="button" disabled={!canSave} onclick={save}>Save</button>
					<button type="button" onclick={() => (draft = null)}>Cancel</button>
				</div>
			</div>
		{/if}
	</div>
</details>

<style>
	.picker {
		position: relative;
		display: block;
		font-family: var(--font-body);
		font-size: 0.7rem;
		color: var(--color-heading);
	}

	summary {
		display: flex;
		align-items: center;
		gap: 0.3rem;
		cursor: pointer;
	}

	.label {
		font-family: var(--font-body-bold);
		font-size: 0.8rem;
		color: var(--color-chart-label);
	}

	.panel {
		position: absolute;
		z-index: 3;
		top: 100%;
		left: 0;
		display: flex;
		flex-direction: row;
		align-items: flex-start;
		gap: 1rem;
		box-sizing: border-box;
		width: max-content;
		max-width: calc(100vw - 2rem);
		margin-top: 0.3rem;
		padding: 0.6rem 0.8rem;
		border: 1px solid #d0d0d0;
		border-radius: 3px;
		background: #fff;
	}

	.list {
		display: flex;
		flex: none;
		flex-direction: column;
		gap: 0.6rem;
		min-width: 14rem;
	}

	.slots {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.slots li {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.15rem 0.4rem;
		border-left: 3px solid transparent;
	}

	.slots li.editing {
		border-left-color: var(--color-theme-1);
		background: hsl(30, 40%, 95%);
	}

	.slot-name {
		flex: 1;
		font-family: var(--font-body-bold);
	}

	.actions {
		display: flex;
		gap: 0.8rem;
	}

	button {
		padding: 0;
		border: none;
		background: transparent;
		color: var(--color-heading);
		font: inherit;
		text-decoration: underline;
		text-decoration-color: var(--color-theme-1);
		cursor: pointer;
	}

	button:disabled {
		opacity: 0.4;
		cursor: default;
	}

	.editor {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		width: 20rem;
		padding-left: 1rem;
		border-left: 1px solid #d0d0d0;
	}

	.field {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	input[type='text'] {
		flex: 1;
		font: inherit;
		color: var(--color-heading);
	}

	.areas {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		max-height: 14rem;
		overflow-y: auto;
	}

	.area {
		display: flex;
		align-items: baseline;
		gap: 0.4rem;
	}
</style>
