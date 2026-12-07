// ─── Subplot Slots ──────────────────────────────────────────────────────

export type Slot = { id: string; name: string; areas: string[] };

// ─── Raw policy area to group mapping ───────────────────────────────────────
export const policyGroupByArea: Record<string, string> = {
	'Economics and Public Finance': 'Economy, Finance, & Commerce',
	'Armed Forces and National Security': 'Defense & Foreign Affairs',
	'Government Operations and Politics': 'Government',
	'Taxation': 'Economy, Finance, & Commerce',
	'Unclassified Legislation': 'Other',
	'Transportation and Public Works': 'Infrastructure',
	'Crime and Law Enforcement': 'Crime & Law Enforcement',
	'International Affairs': 'Defense & Foreign Affairs',
	'Health': 'Social Policy',
	'Labor and Employment': 'Social Policy',
	'Finance and Financial Sector': 'Economy, Finance, & Commerce',
	'Energy': 'Natural Resources, Environment, & Energy',
	'Commerce': 'Economy, Finance, & Commerce',
	'Immigration': 'Social Policy',
	'Foreign Trade and International Finance': 'Economy, Finance, & Commerce',
	'Congress': 'Government',
	'Agriculture and Food': 'Natural Resources, Environment, & Energy',
	'Education': 'Social Policy',
	'Law': 'Government',
	'Public Lands and Natural Resources': 'Natural Resources, Environment, & Energy',
	'Emergency Management': 'Defense & Foreign Affairs',
	'Science, Technology, Communications': 'Science, Technology, Communications',
	'Civil Rights and Liberties, Minority Issues': 'Civil and Minority Rights',
	'Environmental Protection': 'Natural Resources, Environment, & Energy',
	'Water Resources Development': 'Natural Resources, Environment, & Energy',
	'Housing and Community Development': 'Social Policy',
	'Industrial relations': 'Economy, Finance, & Commerce',
	'Social Welfare': 'Social Policy',
	'Sports and Recreation': 'Economy, Finance, & Commerce',
	'Families': 'Social Policy',
	'Native Americans': 'Civil and Minority Rights',
	'Depletion allowances': 'Natural Resources, Environment, & Energy',
	'Amnesties': 'Government',
	'Commemorations': 'Other',
	'Congressional-Presidential relations': 'Government',
	'Intergovernmental relations': 'Government',
	'Animals': 'Natural Resources, Environment, & Energy'
};

export function policyGroupOf(area: string | null | undefined): string {
	if (!area) return '';
	return policyGroupByArea[area] ?? 'Other';
}

// ─── Default groups ─────────────────────────────────────────────
export const noticeDefaultGroups = [
	'Economy, Finance, & Commerce',
	'Crime & Law Enforcement',
	'Social Policy',
	'Natural Resources, Environment, & Energy',
	'Government',
	'Defense & Foreign Affairs'
];

export const clotureDefaultGroups = ['Economy, Finance, & Commerce', 'Government', 'Social Policy'];

// ─── Building slots ─────────────────────────────────────────────
export function defaultSlots(areaCounts: Map<string, number>, groups = noticeDefaultGroups): Slot[] {
	return groups
		.map((name) => ({
			id: name,
			name,
			areas: [...areaCounts.keys()].filter((area) => policyGroupOf(area) === name)
		}))
		.filter((slot) => slot.areas.length > 0);
}
