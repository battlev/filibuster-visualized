import * as d3 from 'd3';

import {
	bandMajorities,
	congressYear,
	dotColor,
	parseMajority,
	parties,
	type BandControl,
	type Majorities,
	type Party
} from './shared';

export type SessionType = 'Filibuster' | 'Protest Speech';
export type ResponsibleParty = Party | 'Independent' | 'Mixed' | 'Unknown';
export type Tactic = (typeof tactics)[number];

export const tactics = [
	'Individual speech',
	'Group speech',
	'Non-speaking tactic',
	'Not specified'
] as const;

export const sessionTypes: SessionType[] = ['Filibuster', 'Protest Speech'];
export const responsibleParties: ResponsibleParty[] = [
	...parties,
	'Independent',
	'Mixed',
	'Unknown'
];

export type NoteworthyChartView = 'all' | 'types' | 'filibusters' | 'speeches';

export const noteworthyChartViews: { value: NoteworthyChartView; label: string }[] = [
	{ value: 'all', label: 'All Events' },
	{ value: 'types', label: 'Filibusters vs. Protest Speech' },
	{ value: 'filibusters', label: 'Filibusters Only' },
	{ value: 'speeches', label: 'Individual Speeches Only' }
];

export const responsibleColor: Record<ResponsibleParty, string> = {
	...dotColor,
	Independent: '#2a9d5b',
	Mixed: 'purple',
	Unknown: '#999'
};

export function sessionSymbol(type: SessionType, size: number): string {
	return d3.symbol(type === 'Protest Speech' ? d3.symbolTriangle : d3.symbolCircle, size)()!;
}

export type NoteworthySession = {
	id: number;
	subject: string;
	type: SessionType;
	tactic: Tactic;
	startDate: Date;
	year: number;
	speechHours: number | null;
	bill: string | null;
	congress: number | null;
	responsibleParty: ResponsibleParty;
};

const parseDate = d3.timeParse('%m-%d-%Y');

// Tactic wording in the CSV
const tacticOfSource: Record<string, Tactic> = {
	'Individual speaking (classic)': 'Individual speech',
	'Group talking': 'Group speech',
	'Non-speaking tactic': 'Non-speaking tactic'
};

function parseResponsible(value: string | undefined): ResponsibleParty {
	const party = value?.trim();
	// the noteworthy CSV uses "Democrat"
	if (party === 'Democrat') return 'Democratic';
	return responsibleParties.find((p) => p === party) ?? 'Unknown';
}

// "h:mm" or "h:mm:ss"
function parseHours(value: string): number {
	const [h, m, s = 0, ...rest] = value.split(':').map(Number);
	return m === undefined || rest.length ? NaN : h + m / 60 + s / 3600;
}

export function formatDuration(hours: number): string {
	const total = Math.round(hours * 3600);
	const parts = [
		[Math.floor(total / 3600), 'hr'],
		[Math.floor((total % 3600) / 60), 'min'],
		[total % 60, 'sec']
	].filter(([n]) => n);
	return parts.map(([n, unit]) => `${n} ${unit}`).join(' ') || '0 min';
}

function parseSession(row: d3.DSVRowString, id: number): NoteworthySession | null {
	const type = sessionTypes.find((t) => t === row.Type);
	const startDate = parseDate(row['Start date'] ?? '');
	if (!type || !startDate) return null;

	const speechHours = parseHours(row['Speech Length'] ?? '');
	const congress = Number(row['Congress Term']?.trim());
	const bill = [row['Bill Type'], row['Bill Number']]
		.map((v) => v?.trim())
		.filter(Boolean)
		.join(' ');

	return {
		id,
		subject: row.Subject || 'Unknown',
		type,
		tactic: tacticOfSource[row['Filibuster Type']?.trim() ?? ''] ?? 'Not specified',
		startDate,
		year: startDate.getFullYear(),
		speechHours: Number.isFinite(speechHours) ? speechHours : null,
		bill: bill || null,
		congress: Number.isInteger(congress) && congress > 0 ? congress : null,
		responsibleParty: parseResponsible(row['Responsible Party'])
	};
}

export async function loadNoteworthy() {
	const [sessions, control] = await Promise.all([
		d3.csv('/noteworthy_sessions.csv', parseSession),
		d3.csv('/party_control.csv', (row) => ({
			congress: Number(row.congress),
			majority: parseMajority(row)
		}))
	]);

	return {
		sessions: d3.sort(sessions, (s) => s.startDate),
		majorities: new Map(control.map((c) => [c.congress, c.majority]))
	};
}

export type SessionFilter = { party: ResponsibleParty | null; type: SessionType | null };
/** The values present in the current view, which are the ones that get a legend key */
export type LegendKeys = { parties: ResponsibleParty[]; types: SessionType[] };

export type SessionInteraction = {
	hovered: NoteworthySession | null;
	filter: SessionFilter;
	onHover: (session: NoteworthySession | null, mark?: Element) => void;
};

export function markColor(session: NoteworthySession, { hovered, filter }: SessionInteraction) {
	const dimmed = hovered
		? hovered.id !== session.id
		: (filter.party !== null && filter.party !== session.responsibleParty) ||
			(filter.type !== null && filter.type !== session.type);
	return dimmed ? '#d4d4d4' : responsibleColor[session.responsibleParty];
}

export function markLabel({ subject, type, year, responsibleParty }: NoteworthySession) {
	return `${subject}, ${type}, ${year}, ${responsibleParty}`;
}

export const plotDate = (session: NoteworthySession) => new Date(session.year, 6, 1);

export function paddedDateDomain(sessions: NoteworthySession[]): [Date, Date] {
	const [start, end] = d3.extent(sessions, plotDate) as [Date, Date];
	const padding = (end.getTime() - start.getTime()) * 0.03;
	return [new Date(start.getTime() - padding), new Date(end.getTime() + padding)];
}

function congressStart(congress: number): Date {
	return new Date(congressYear(congress), congress <= 73 ? 2 : 0, congress <= 73 ? 4 : 3);
}

// leaving out early parties that have no band color
export function partyBands(majorities: Map<number, Majorities>, control: BandControl) {
	const items = Array.from(majorities, ([congress, majority]) => ({ congress, majority }));
	return new Map(
		[...bandMajorities(items, control)].filter(([, party]) => parties.includes(party))
	);
}

//majority bands on date axis 
export function timeBands(
	majorities: Map<number, Majorities>,
	control: BandControl,
	x: d3.ScaleTime<number, number>
) {
	const [min, max] = x.range();
	const clamp = (date: Date) => Math.min(max, Math.max(min, x(date)));
	const left = (c: number) => clamp(congressStart(c));
	const width = (c: number) => clamp(congressStart(c + 1)) - left(c);
	const bands = partyBands(majorities, control);
	const congresses = [...bands.keys()].filter((c) => width(c) > 0);

	return { congresses, majorities: bands, left, width };
}
