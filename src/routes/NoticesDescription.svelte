<script lang="ts">
	import { Popover } from 'bits-ui';

	let isOpen = $state(false);
	let customAnchor = $state<HTMLElement>(null!);
</script>

<p>
	In 2007, the Senate <a href="https://www.congress.gov/bill/110th-congress/senate-bill/1">
		passed
	</a> legislation
	requiring Senators to publicly file a Notice of Intent to Object within six calendar days of a floor
	objection. The Notice Dataset charts every notice filed in the Congressional Record since then.
	<button class="link-button" bind:this={customAnchor} onclick={() => (isOpen = isOpen ? false : true)}>
		Why do notices matter?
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
