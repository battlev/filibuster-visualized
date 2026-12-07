<script lang="ts">
	import {
		markColor,
		markLabel,
		sessionSymbol,
		type NoteworthySession,
		type SessionInteraction
	} from './noteworthy';

	let {
		session,
		x,
		y,
		size,
		interaction
	}: {
		session: NoteworthySession;
		x: number;
		y: number;
		size: number;
		interaction: SessionInteraction;
	} = $props();
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<path
	d={sessionSymbol(session.type, size)}
	transform="translate({x}, {y})"
	fill={markColor(session, interaction)}
	role="img"
	tabindex="0"
	aria-label={markLabel(session)}
	onmouseenter={(event) => interaction.onHover(session, event.currentTarget)}
	onmouseleave={() => interaction.onHover(null)}
	onfocus={(event) => interaction.onHover(session, event.currentTarget)}
	onblur={() => interaction.onHover(null)}
/>

<style>
	path {
		transition: fill 0.2s ease;
	}
</style>
