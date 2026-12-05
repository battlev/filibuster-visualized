<script lang="ts">
	import { onMount } from 'svelte';
	import * as d3 from 'd3';

	import NoticesChart from './NoticesChart.svelte';
	import {
		bills,
		policyGroups,
		type Control,
		type GroupBy,
		type Notice,
		type Party
	} from './notices';

	let {
		selected,
		bandControl,
		groupBy,
		onHover
	}: {
		selected: Party | null;
		bandControl: Control;
		groupBy: GroupBy;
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
			majority: {
				senate: row.senate_majority as Party,
				executive: row.executive_party as Party,
				house: row.house_majority as Party
			},
			order: Number(row.y_stack_congress),
			senator: row.senator ?? '',
			title: row.title ?? '',
			date: row.notice_date ?? '',
			bill: row.notice_type,
			policyGroup: row.policy_group ?? ''
		};
	}

	onMount(() => {
		d3.csv('/notices.csv', parseNotice)
			.then((rows) => (notices = rows))
			.catch((err) => console.error(err));
	});

	const congresses = $derived([...new Set(notices.map((n) => n.congress))].sort(d3.ascending));
	const majorities = $derived(new Map(notices.map((n) => [n.congress, n.majority[bandControl]])));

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
			return policyGroups.map((g) => ({
				label: g,
				title: g,
				notices: notices.filter((n) => n.bill === 'legislation' && n.policyGroup === g)
			}));
		}
		return [{ label: 'all', notices }];
	});

	const maxStack = $derived(
		d3.max(
			panels,
			(p) =>
				d3.max(
					d3
						.rollup(
							p.notices,
							(g) => g.length,
							(n) => n.congress
						)
						.values()
				) ?? 0
		) || 1
	);

	const columns = $derived(groupBy === 'all' ? 1 : 3);
	const rows = $derived(Math.ceil(panels.length / columns));
</script>

<div
	class="grid"
	style:grid-template-columns="repeat({columns}, minmax(0, 1fr))"
	style:grid-template-rows="repeat({rows}, minmax(0, 1fr))"
>
	{#each panels as panel, i (panel.label)}
		<NoticesChart
			notices={panel.notices}
			{congresses}
			{majorities}
			{maxStack}
			title={panel.title}
			axisTitle={i >= panels.length - columns}
			{selected}
			{hovered}
			onHover={handleHover}
		/>
	{/each}
</div>

<style>
	.grid {
		flex: 1;
		display: grid;
		gap: 0.75rem 1rem;
		min-height: 0;
	}
</style>
