<script lang="ts">
	import { Popover } from 'bits-ui';

	let isOpen = $state(false);
	let customAnchor = $state<HTMLElement>(null!);
</script>

<p>
	In 2007, the Senate passed <a href="https://www.congress.gov/bill/110th-congress/senate-bill/1">
		legislation
	</a>
	requiring Senators to publicly file a Notice of Intent to Object within six calendar days of a floor
	objection. The Notice Dataset charts every notice filed in the Congressional Record since then.
	<button bind:this={customAnchor} onclick={() => (isOpen = isOpen ? false : true)}>
		What is a notice and why does it matter?
	</button>
</p>

<Popover.Root bind:open={isOpen}>
<Popover.Overlay class="popover-overlay"/>
	<Popover.Content
		class="popover-content"
		side="right"
		align="start"
		sideOffset={8}
		collisionPadding={16}
		{customAnchor}
	>
		<p>The Senate frequently relies on unanimous consent agreements (UCAs) to bypass their formal
			procedures and speed up the legislative process. If even a single senator objects, the UCA
			fails. The Senate must renegotiate UCA terms, start the cloture process, or shelve the bill.
			Because they delay a bill's progress, these notices can signal a filibuster. Historically,
			they were secret, allowing senators to silently block a bill.
		</p>
	</Popover.Content>
</Popover.Root>

<style>
	
	:global(.popover-content) > p {
		color: var(--color-text-light);
		font-size: inherit;
		line-height: inherit;
		margin: 0;
	}

	:global(.popover-overlay) {
		z-index: 1;
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.4)	
	}

	button {
		margin-left: 0.25rem;
		padding: 0;
		border: none;
		background-color: transparent;
		color: var(--color-theme-1);
		font-family: var(--font-body);
		cursor: pointer;
		text-decoration: underline;
	}
</style>
