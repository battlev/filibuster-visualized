<script lang="ts">
	import { Popover } from 'bits-ui';

	let isOpen = $state(false);
	let customAnchor = $state<HTMLElement>(null!);
</script>

<p>Public coverage often defines filibustering by a single trope: one senator speaking at length in protest of a bill. This dataset visualizes noteable events 
    labeled as filibusters, either by the federal government itself or contemporary media coverage. 
<button class="link-button" bind:this={customAnchor} onclick={() => (isOpen = isOpen ? false : true)}>
		Filibuster or protest speech?
	</button></p>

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
		<p>
		A Senate filibuster is any action intended to delay or block a vote on a measure, 
    including but not limited to floor speeches. Senators often filibuster using other 
    procedures like quorum calls, full bill readings, cloture nay votes, or legislative holds.</p>
	<br/><p>
	Similarly, lengthy floor speeches are not always filibusters. We code an event as protest speech if:<br/>
	 (1) it did not protest any particular measure, or <br/>
	 (2) it could not do anything to delay a vote, such speaking during the limited debate time after a successful cloture vote.
    
		</p>
	</Popover.Content>
</Popover.Root>
