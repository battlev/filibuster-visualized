<script lang="ts">
	import {
		markColor,
		markLabel,
		type NoteworthySession,
		type SessionInteraction
	} from './noteworthy';

	let {
		session,
		x,
		y,
		width,
		height,
		interaction
	}: {
		session: NoteworthySession;
		x: number;
		y: number;
		width: number;
		height: number;
		interaction: SessionInteraction;
	} = $props();

	const outline = 3;
	const color = $derived(markColor(session, interaction));
	const hollow = $derived(session.type === 'Protest Speech');
	// keeps the outline within the footprint of a solid rectangle
	const inset = $derived(hollow ? Math.min(outline, width, height) / 2 : 0);
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<rect
	x={x + inset}
	y={y + inset}
	width={Math.max(0, width - inset * 2)}
	height={Math.max(0, height - inset * 2)}
	fill={hollow ? 'transparent' : color}
	stroke={hollow ? color : 'none'}
	stroke-width={outline}
	role="img"
	tabindex="0"
	aria-label={markLabel(session)}
	onmouseenter={(event) => interaction.onHover(session, event.currentTarget)}
	onmouseleave={() => interaction.onHover(null)}
	onfocus={(event) => interaction.onHover(session, event.currentTarget)}
	onblur={() => interaction.onHover(null)}
/>
