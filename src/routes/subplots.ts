import * as d3 from 'd3';
import type { Slot } from './policyAreas';

// ─── Item shapes ────────────────────────────────────────────────
type WithArea = { policyArea: string };
type WithCongress = { congress: number };

// ─── Policy areas ───────────────────────────────────────────────
export function countAreas(items: WithArea[]): Map<string, number> {
	return d3.rollup(
		items.filter((i) => i.policyArea),
		(g) => g.length,
		(i) => i.policyArea
	);
}

export function slotItems<T extends WithArea>(items: T[], slot: Slot): T[] {
	return items.filter((i) => slot.areas.includes(i.policyArea));
}

// ─── Shared y-scale ───────────────────────────────────────────────
export function maxPerCongress(groups: WithCongress[][]): number {
	return (
		d3.max(
			groups,
			(items) =>
				d3.max(
					d3
						.rollup(
							items,
							(g) => g.length,
							(i) => i.congress
						)
						.values()
				) ?? 0
		) || 1
	);
}
