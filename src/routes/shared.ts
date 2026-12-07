// ─── Parties ────────────────────────────────────────────────────
export type Party = 'Democratic' | 'Republican';

export const parties: Party[] = ['Democratic', 'Republican'];

export const dotColor: Record<Party, string> = { Democratic: '#0b4f9c', Republican: '#f04a3e' };

// ─── Congresses ─────────────────────────────────────────────────
export const congressYear = (congress: number) => 1789 + 2 * (congress - 1);
export const congressOfYear = (year: number) => Math.floor((year - 1789) / 2) + 1;

// ─── Majority background bands ──────────────────────────────────
export type BandControl = 'none' | 'senate' | 'executive' | 'house';
export type Control = Exclude<BandControl, 'none'>;

export const bandControls: { value: BandControl; label: string }[] = [
	{ value: 'none', label: 'None' },
	{ value: 'senate', label: 'Senate majority' },
	{ value: 'executive', label: 'Executive' },
	{ value: 'house', label: 'House majority' }
];

export type Majorities = Record<Control, Party>;

export function parseMajority(row: {
	senate_majority?: string;
	executive_party?: string;
	house_majority?: string;
}): Majorities {
	return {
		senate: row.senate_majority as Party,
		executive: row.executive_party as Party,
		house: row.house_majority as Party
	};
}

export function bandMajorities(
	items: { congress: number; majority: Majorities }[],
	control: BandControl
): Map<number, Party> {
	return new Map(control === 'none' ? [] : items.map((i) => [i.congress, i.majority[control]]));
}
