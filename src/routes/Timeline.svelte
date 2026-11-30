<script lang="ts">
	import { scalePow } from 'd3-scale';
	import timelineData from '../lib/data/timeline.json';
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';

	let isActive = $state(false);

	let {
		detailsVisible,
		onClick
	}: { detailsVisible: boolean; onClick: (dataSet?: string) => void } = $props();

	const xScale = scalePow().exponent(25).domain([1776, 2026]).range([0, 900]);

	const slideMs = 500;

	const fullCrop = { y: 84, height: 216 };
	const navCrop = { y: 136, height: 46 };

	const crop = Tween.of(() => (detailsVisible ? fullCrop : navCrop), {
		duration: slideMs,
		easing: cubicOut
	});

	function activateOnKey(event: KeyboardEvent, dataType?: string) {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		onClick(dataType);
	}
</script>

<div id="timeline-nav">
	{#if !detailsVisible}
		<div id="back">
			<button id="back-button" type="button" onclick={() => onClick()}>
				<span class="back-arrow" aria-hidden="true">←</span>
				Return to full timeline
			</button>
		</div>
	{/if}
	<svg
		viewBox="0 {crop.current.y} 1000 {crop.current.height}"
		role="group"
		aria-label="Filibuster history timeline"
	>
		<rect id="timeline" width="901" height="1.5" x="50" y="149" />
		{#each timelineData as t (t.id)}
			{#if detailsVisible}
				<line
					class="timeline-post"
					x1={50 + xScale(t.year) + 5}
					x2={50 + xScale(t.year) + 5}
					y1="154"
					y2={t.height}
				/>
				<text class="timeline-year" x={50 + xScale(t.year) - 5} y={t.height + 14}>{t.year}</text>
				<text class="timeline-description" x={50 + xScale(t.year) - 5} y={t.height + 30}>
					{t.description}
				</text>
			{/if}
			{#if t.isDataset}
				<circle
					role="button"
					tabindex="0"
					aria-label="View {t.dataType} data, {t.year}: {t.description}"
					class="timeline-data-marker"
					class:active={isActive}
					cx={50 + xScale(t.year) + 5}
					cy="149"
					onclick={() => onClick(t.dataType)}
					onkeydown={(event) => activateOnKey(event, t.dataType)}
				/>
				{#if detailsVisible}
					<line
						class="timeline-data-post"
						x1={50 + xScale(t.year) + 4.5}
						x2={50 + xScale(t.year) + 4.5}
						y1="94"
						y2="141"
					/>
				{:else}
					<text text-anchor="middle" class="timeline-data" x={50 + xScale(t.year) + 5} y="170">
						{t.dataType?.toUpperCase()}
					</text>
				{/if}
			{:else}
				<circle class="timeline-marker" cx={50 + xScale(t.year) + 5} cy="149" />
			{/if}
		{/each}
	</svg>
</div>

<style>
	#timeline-nav {
		height: auto;
	}

	#timeline {
		fill: hsl(223, 89%, 7%);
	}

	#back {
		padding-top: 1rem;
		margin-left: 5%;
	}

	#back-button {
		/* padding: 0.5rem 0; */
		background: transparent;
		border: none;
		cursor: pointer;
		color: hsl(222, 17%, 31%);
		font-family: 'Grostek Bold';
		font-size: 0.75rem;
		text-transform: uppercase;
		transition: all 0.2s ease;
	}

	.back-arrow {
		transition: transform 0.2s ease;
	}

	#back-button:hover {
		color: var(--color-theme-1-dark);
	}

	#back-button:hover {
		transform: translateX(-15px);
	}

	.timeline-marker {
		fill: hsl(223, 89%, 7%);
		r: 5;
	}

	.timeline-data-marker {
		fill: var(--color-theme-1);
		r: 8;
		cursor: pointer;
		transition: transform 0.3s ease;
		transform-origin: center;
		transform-box: fill-box;
	}

	.timeline-data-marker:focus:not(:focus-visible) {
		outline: none;
	}

	.timeline-data-marker:active {
		outline: 2px solid black;
		border-radius: 50%;
	}

	.timeline-data-marker:hover {
		transform: scale(1.3);
	}

	.timeline-data-post {
		stroke-width: 1;
		stroke-dasharray: 5 5;
		stroke: hsl(222, 17%, 31%);
		transition: all 0.3s ease;
	}

	.timeline-data-marker:hover + .timeline-data-post {
		stroke-dasharray: 5 0;
		stroke-width: 1.5;
		stroke: var(--color-theme-1);
	}

	.timeline-data {
		transition: font-size 0.3s ease;
		transform-origin: center;
		transform-box: fill-box;
	}

	.timeline-data-marker:hover + .timeline-data {
		font-size: 10px;
	}

	.timeline-year {
		font-family: 'Grostek Regular';
		font-size: 14px;
		font-weight: bold;
	}

	.timeline-data {
		display: none;
		font-family: 'Grostek Bold';
		font-size: 9px;
		font-weight: bolder;
		fill: var(--color-theme-1-dark);
	}

	@media (min-width: 720px) {
		.timeline-data {
			display: inline;
		}
	}

	.timeline-description {
		font-family: 'Grostek Regular';
		font-size: 13px;
	}

	.timeline-post {
		stroke-width: 1;
		stroke: hsl(223, 89%, 7%);
	}

	svg {
		width: 100%;
		height: auto;
		display: block;
		overflow: visible;
	}
</style>
