<script lang="ts">
	import { Popover } from 'bits-ui';

	let isOpen = $state(false);
	let customAnchor = $state<HTMLElement>(null!);
</script>

<p>
  In 1917, the Senate adopted its first cloture rule to end debate by two-thirds majority vote, 
  later reduced to three-fifths. This dataset visualizes every cloture motion filed, invoked, and failed 
  since the rule's inception. 	
  <button class="link-button" bind:this={customAnchor} onclick={() => (isOpen = isOpen ? false : true)}>
		Why does cloture matter?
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
		<p>Cloture is the only method by which the Senate can end debate on a currently contested measure without 
      effectively shelving or rejecting it. For that reason, invoking cloture is a primary tactic for overcoming 
      filibusters, and a failed cloture vote may indicate that a minority of Senators have succesffully continued  
      to delay a vote. However, cloture is still an imperfect measure of filibuster activity. To seek cloture, 16 Senators must
      sign and file petition, and supporters of a measure may not always choose to do so. Additionally, Congressional research <a href="https://www.congress.gov/crs-product/RL30360">indicates</a>
      that cloture has evolved into a more common floor-management tool in recent years. 
		</p>
	</Popover.Content>
</Popover.Root>



