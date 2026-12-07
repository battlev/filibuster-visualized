import * as d3 from 'd3';

/**
 * - offsets points vertically from a row's center so that they don't overlap.
 * - points sit in evenly spaced lanes on center line unless it is taken.
 */
export function placeSwarm<T>(
	items: T[],
	xOf: (item: T) => number,
	maxOffset: number,
	spacing: number
) {
	// center lane first, then alternating above and below
	const lanes = [0];
	for (let offset = spacing; offset <= maxOffset; offset += spacing) lanes.push(-offset, offset);
	const lastX = lanes.map(() => -Infinity);

	return d3
		.sort(
			items.map((item) => ({ item, x: xOf(item) })),
			(p) => p.x
		)
		.map(({ item, x }) => {
			let lane = lastX.findIndex((last) => x - last >= spacing);
			// row is full, overlap the point that is furthest back
			if (lane < 0) lane = d3.minIndex(lastX);
			lastX[lane] = x;
			return { item, x, offset: lanes[lane] };
		});
}
