<script lang="ts">
	import { scalePow } from 'd3-scale';
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import { fade } from 'svelte/transition';
	import { Popover } from 'bits-ui';

	import timelineData from '../lib/data/timeline.json';
	import noticeImg from '../lib/images/notices.png';
	import noteworthyImg from '../lib/images/noteworthy.jpg';
	import clotureImg from '../lib/images/clotures.jpg';

	let {
		detailsVisible,
		onClick
	}: { detailsVisible: boolean; onClick: (dataSet?: string) => void } = $props();

	let isActive = $state<string | undefined>(undefined);
	let isHovered = $state<number | null>(null);
	const hoveredMarker = $derived(
		isHovered != null ? timelineData.find((t) => t.id === isHovered) : undefined
	);
	
	let anchorEl = $state<HTMLElement | null>(null);
	const popoverLabel = $derived(hoveredMarker?.details ?? '');
	const popoverOpen = $derived(detailsVisible && !!hoveredMarker && !!anchorEl);

	function hover(event: Event, id: number) {
		anchorEl = event.currentTarget as unknown as HTMLElement;
		isHovered = id;
	}

	const xScale = scalePow().exponent(25).domain([1776, 2026]).range([0, 900]);

	const viewWidth = 1025;

	const slideMs = 500;

	const fullCrop = { y: -105, height: 400 };
	const navCrop = { y: 138, height: 46 };

	const crop = Tween.of(() => (detailsVisible ? fullCrop : navCrop), {
		duration: slideMs,
		easing: cubicOut
	});

	const markerX = (t: { year: number }) => 50 + xScale(t.year) + 5;

	function activate(el: SVGElement, dataType?: string) {
		isActive = dataType;
		isHovered = null;
		el.blur();
		onClick(dataType);
	}

	function activateOnKey(event: KeyboardEvent, dataType?: string) {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		activate(event.currentTarget as SVGElement, dataType);
	}
</script>

<div id="timeline-nav">
	{#if !detailsVisible}
		<div id="back">
			<button
				id="back-button"
				type="button"
				onclick={() => {
					isActive = undefined;
					onClick();
				}}
			>
				<span class="back-arrow" aria-hidden="true">←</span>
				full timeline
			</button>
		</div>
	{/if}
	<svg
		class:full={detailsVisible}
		viewBox="0 {crop.current.y} {viewWidth} {crop.current.height}"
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
					class:active={isActive === t.dataType}
					class:dimmed={isHovered !== null && isHovered !== t.id}
					cx={markerX(t)}
					cy="149"
					onclick={(event) => activate(event.currentTarget, t.dataType)}
					onpointerenter={(e) => hover(e, t.id)}
					onpointerleave={() => (isHovered = null)}
					onfocus={(e) => hover(e, t.id)}
					onblur={() => (isHovered = null)}
					onkeydown={(event) => activateOnKey(event, t.dataType)}
				/>
				{#if detailsVisible}
					<line
						class="timeline-data-post"
						class:dimmed={isHovered !== null && isHovered !== t.id}
						x1={50 + xScale(t.year) + 4.5}
						x2={50 + xScale(t.year) + 4.5}
						y1="94"
						y2="141"
					/>
					<image
						in:fade={{ duration: 250, delay: 400 }}
						class="timeline-data-img"
						class:dimmed={isHovered !== null && isHovered !== t.id}
						href={t.dataType === 'notices'
							? noticeImg
							: t.dataType === 'noteworthy filibusters'
								? noteworthyImg
								: clotureImg}
						width="90"
						height="194"
						x={50 + xScale(t.year) + 4.5 - 45}
						y="-100"
						preserveAspectRatio="xMidYMid slice"
					/>
				{:else}
					<text
						text-anchor="middle"
						class="timeline-data"
						class:dimmed={isHovered !== null && isHovered !== t.id}
						x={markerX(t)}
						y="177"
					>
						{t.dataType?.toUpperCase()}
					</text>
				{/if}
			{:else}
				<circle
					role="tooltip"
					class="timeline-marker"
					class:dimmed={isHovered !== null && isHovered !== t.id}
					cx={50 + xScale(t.year) + 5}
					cy="149"
					onpointerenter={(e) => hover(e, t.id)}
					onpointerleave={() => (isHovered = null)}
				/>
			{/if}
		{/each}
	</svg>

	<Popover.Root open={popoverOpen} onOpenChange={(o) => !o && (isHovered = null)}>
		<Popover.Portal>
			<Popover.Content
				class="timeline-popover"
				customAnchor={anchorEl}
				side="right"
				sideOffset={50}
				align="end"
				alignOffset={50}
				trapFocus={false}
				avoidCollisions={true}
				collisionPadding={200}
				onOpenAutoFocus={(e) => (e.preventDefault())}
				onCloseAutoFocus={(e) => (e.preventDefault())}
			>
				{popoverLabel}
				{#if hoveredMarker?.isDataset}
					<div class="popover-cta">explore the {hoveredMarker.dataType} dataset</div>
				{/if}
			</Popover.Content>
		</Popover.Portal>
	</Popover.Root>
</div>

<style>
	/* ---------- Layout ---------- */
	#timeline-nav {
		height: auto;
	}

	#timeline {
		fill: hsl(223, 89%, 7%);
	}

	svg {
		width: 100%;
		height: auto;
		display: block;
		overflow: visible;
	}

	/* ---------- Back button ---------- */
	#back {
		padding-top: 1rem;
		margin: 0 0 0.75rem 5%;
	}

	#back-button {
		padding: 0;
		background: transparent;
		border: none;
		cursor: pointer;
		color: hsl(222, 17%, 31%);
		font-family: 'Grostek Bold';
		font-size: 0.9rem;
		text-transform: uppercase;
		transition: all 0.2s ease;
	}

	.back-arrow {
		transition: transform 0.2s ease;
	}

	#back-button:hover {
		color: var(--color-theme-1);
	}

	#back-button:hover {
		transform: translateX(-15px);
	}

	/* ---------- Plain timeline markers ---------- */
	.timeline-marker {
		fill: hsl(223, 89%, 7%);
		r: 7.5;
		transition: fill 0.3s ease;
	}

	.timeline-marker.dimmed {
		fill: var(--color-dimmed);
	}

	.timeline-post {
		stroke-width: 1;
		stroke: hsl(223, 89%, 7%);
	}

	/* ---------- Dataset markers ---------- */
	.timeline-data-marker {
		fill: var(--color-theme-1);
		r: 10;
		cursor: pointer;
		transition: transform 0.3s ease;
		transform-origin: center;
		transform-box: fill-box;
	}

	.timeline-data-marker:hover {
		transform: scale(1.3);
	}

	.timeline-data-marker.active {
		pointer-events: none;
		cursor: default;
	}

	.timeline-data-marker:focus:not(:focus-visible) {
		outline: none;
	}

	.timeline-data-marker.active {
		outline: 2px solid black;
		border-radius: 50%;
	}

	.timeline-data-marker.dimmed {
		fill: var(--color-dimmed);
	}

	/* ---------- Dataset posts ---------- */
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

	/* ---------- Dataset labels ---------- */
	.timeline-data {
		transition: font-size 0.3s ease;
		transform-origin: center;
		transform-box: fill-box;
		font-family: 'Grostek Bold';
		font-size: 11px;
		font-weight: bolder;
		fill: var(--color-heading);
	}

	.timeline-data-marker:hover + .timeline-data {
		font-size: 11px;
	}

	.timeline-data.dimmed {
		fill: var(--color-dimmed);
	}

	/* Shared transitions (must stay after the individual rules above) */
	.timeline-data-marker,
	.timeline-data-post,
	.timeline-data {
		transition:
			fill 0.3s ease,
			stroke 0.3s ease,
			font-size 0.3s ease,
			transform 0.3s ease,
			stroke-dasharray 0.3s ease,
			stroke-width 0.3s ease;
	}

	/* ---------- Dataset images ---------- */
	.timeline-data-img {
		--outline-width: 2px;
		object-fit: cover;
		filter: drop-shadow(0 var(--outline-width) 0 transparent)
			drop-shadow(var(--outline-width) 0 0 transparent)
			drop-shadow(0 calc(-1 * var(--outline-width)) 0 transparent)
			drop-shadow(calc(-1 * var(--outline-width)) 0 0 transparent);
		transition:
			filter 0.2s ease 2s,
			opacity 0.3s ease;
	}

	.timeline-data-img.dimmed {
		opacity: 0.3;
	}

	.timeline-data-marker:hover + .timeline-data-post + .timeline-data-img {
		animation: outline-sequence 0.3s linear forwards;
	}

	@keyframes outline-sequence {
		0% {
			filter: grayscale(100%) drop-shadow(0 var(--outline-width) 0 transparent)
				drop-shadow(var(--outline-width) 0 0 transparent)
				drop-shadow(0 calc(-1 * var(--outline-width)) 0 transparent)
				drop-shadow(calc(-1 * var(--outline-width)) 0 0 transparent);
		}
		25% {
			filter: grayscale(100%) drop-shadow(0 var(--outline-width) 0 var(--color-theme-1))
				drop-shadow(var(--outline-width) 0 0 transparent)
				drop-shadow(0 calc(-1 * var(--outline-width)) 0 transparent)
				drop-shadow(calc(-1 * var(--outline-width)) 0 0 transparent);
		}
		50% {
			filter: grayscale(100%) drop-shadow(0 var(--outline-width) 0 var(--color-theme-1))
				drop-shadow(var(--outline-width) 0 0 var(--color-theme-1))
				drop-shadow(0 calc(-1 * var(--outline-width)) 0 transparent)
				drop-shadow(calc(-1 * var(--outline-width)) 0 0 transparent);
		}
		75% {
			filter: grayscale(100%) drop-shadow(0 var(--outline-width) 0 var(--color-theme-1))
				drop-shadow(var(--outline-width) 0 0 var(--color-theme-1))
				drop-shadow(0 calc(-1 * var(--outline-width)) 0 var(--color-theme-1))
				drop-shadow(calc(-1 * var(--outline-width)) 0 0 transparent);
		}
		100% {
			filter: grayscale(100%) drop-shadow(0 var(--outline-width) 0 var(--color-theme-1))
				drop-shadow(var(--outline-width) 0 0 var(--color-theme-1))
				drop-shadow(0 calc(-1 * var(--outline-width)) 0 var(--color-theme-1))
				drop-shadow(calc(-1 * var(--outline-width)) 0 0 var(--color-theme-1));
		}
	}

	/* ---------- Text ---------- */
	.timeline-year {
		font-family: 'Grostek Regular';
		font-size: 14px;
		font-weight: bold;
	}

	.timeline-description {
		font-family: 'Grostek Regular';
		font-size: 13px;
	}

	/* ---------- Popover ---------- */
	:global(.timeline-popover) {
		pointer-events: none;
		z-index: 50;
		max-width: var(--bits-popover-content-available-width);
		padding: 0.4rem 0.7rem;
		/* border-radius: 4px; */
		background: var(--color-heading);
		color: white;
		font-family: 'Grostek Regular';
		font-size: 16px;
	}

	:global(.timeline-popover .popover-cta) {
		position: relative;
		top: 0.7rem;
		left: 0.7rem;
		width: fit-content;
		padding: 0.5rem 0.8rem;
		font-family: 'Grostek Bold';
		text-transform: uppercase;
		font-size: 13px;
		font-style: italic;
		background: var(--color-theme-1);
		color: white;
	}

	/* ---------- Responsive ---------- */
	@media (min-width: 720px) {
		.timeline-data {
			display: inline;
		}
	}

	@media (max-width: 1100px) {
		.timeline-data-img {
			height: 140px;
			y: -46px;
		}
		svg.full {
			margin-top: -5vw;
		}
	}
</style>
