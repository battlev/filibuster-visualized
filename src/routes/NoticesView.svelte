<script lang="ts">
	import { onMount } from 'svelte';
	import * as d3 from 'd3';
	import { asset } from '$app/paths';

	import NoticesChart from './NoticesChart.svelte';
	import SubplotGrid from './SubplotGrid.svelte';
	import { countAreas, maxPerCongress, slotItems } from './subplots';
	import { bills, type GroupBy, type Notice } from './notices';
	import { bandMajorities, parseMajority, type BandControl, type Party } from './shared';
	import type { Slot } from './policyAreas';

	let {
		selected,
		bandControl,
		groupBy,
		slots,
		onAreas,
		onHover
	}: {
		selected: Party | null;
		bandControl: BandControl;
		groupBy: GroupBy;
		slots: Slot[];
		onAreas?: (areaCounts: Map<string, number>) => void;
		onHover?: (notice: Notice | null) => void;
	} = $props();

	let notices = $state.raw<Notice[]>([]);
	let hovered = $state<Notice | null>(null);

	function handleHover(notice: Notice | null) {
		hovered = notice;
		onHover?.(notice);
	}

	function parseNotice(row: d3.DSVRowString, id: number): Notice {
		return {
			id,
			congress: Number(row.congress),
			party: row.senator_party as Party,
			majority: parseMajority(row),
			order: Number(row.y_stack_congress),
			senator: row.senator ?? '',
			title: row.title ?? '',
			date: row.notice_date ?? '',
			bill: row.notice_type,
			policyArea: row.policy_area ?? ''
		};
	}

	onMount(() => {
		d3.csv(asset('notices.csv'), parseNotice)
			.then((rows) => {
				notices = rows;
				onAreas?.(countAreas(rows.filter((n) => n.bill === 'legislation')));
			})
			.catch((err) => console.error(err));
	});

	const congresses = $derived([...new Set(notices.map((n) => n.congress))].sort(d3.ascending));
	const majorities = $derived(bandMajorities(notices, bandControl));

	type Panel = { label: string; title?: string; notices: Notice[] };

	const panels = $derived.by<Panel[]>(() => {
		if (groupBy === 'bill type') {
			return bills.map((b) => ({
				label: b,
				title: b,
				notices: notices.filter((n) => n.bill === b.toLowerCase())
			}));
		}
		if (groupBy === 'policy area') {
			return slots.map((slot) => ({
				label: slot.id,
				title: slot.name,
				notices: slotItems(
					notices.filter((n) => n.bill === 'legislation'),
					slot
				)
			}));
		}
		return [{ label: 'all', notices }];
	});

	const maxStack = $derived(maxPerCongress(panels.map((p) => p.notices)));

	const columns = $derived(groupBy === 'all' ? 1 : Math.min(panels.length, 3) || 1);
</script>

<SubplotGrid {panels} {columns}>
	{#snippet children(panel, axisTitle)}
		<NoticesChart
			notices={panel.notices}
			{congresses}
			{majorities}
			{maxStack}
			{axisTitle}
			{selected}
			{hovered}
			onHover={handleHover}
		/>
	{/snippet}
</SubplotGrid>
