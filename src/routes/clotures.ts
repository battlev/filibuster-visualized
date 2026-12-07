import type { Majorities } from './shared';

// ─── Cloture types ──────────────────────────────────────────────
export type ClotureType = 'filed' | 'invoked' | 'failed';
export type ClotureOutcome = Exclude<ClotureType, 'filed'>;

export const clotureLines: { value: ClotureType; label: string }[] = [
	{ value: 'filed', label: 'Cloture Motions Filed' },
	{ value: 'invoked', label: 'Cloture Votes Invoked' },
	{ value: 'failed', label: 'Cloture Votes Failed' }
];

export const outcomeLabel: Record<ClotureOutcome, string> = {
	invoked: 'Invoked',
	failed: 'Failed'
};

// Result codes as they appear in the votes CSV
export const outcomeOfResult: Record<string, ClotureOutcome> = { I: 'invoked', F: 'failed' };

// ─── Line styling ───────────────────────────────────────────────
export const lineColor: Record<ClotureType, string> = {
	filed: '#1b9e77',
	invoked: '#000000',
	failed: '#f59e0b'
};

export const lineDash: Record<ClotureType, string | undefined> = {
	filed: undefined,
	invoked: '7 5',
	failed: undefined
};

export const lineWidth = 3;

// ─── Data ───────────────────────────────────────────────────────
export type CongressRow = {
	congress: number;
	startYear: number;
	endYear: number;
	motionsFiled: number;
	failedVotes: number;
	clotureInvoked: number;
	majority: Majorities;
};

export type Vote = {
	congress: number;
	result: ClotureOutcome;
	policyArea: string;
};

export const lineValue: Record<ClotureType, (d: CongressRow) => number> = {
	filed: (d) => d.motionsFiled,
	invoked: (d) => d.clotureInvoked,
	failed: (d) => d.failedVotes
};

// ─── View options ───────────────────────────────────────────────
export type ClotureGroupBy = 'all' | 'policy area';
export type ClotureScale = 'ratio' | 'count';

export const clotureScales: { value: ClotureScale; label: string }[] = [
	{ value: 'ratio', label: 'Percentage' },
	{ value: 'count', label: 'Raw count' }
];

// ─── Congress range ─────────────────────────────────────────────
export const firstCongress = 65;
export const lastCongress = 119;
export const congressYear = (congress: number) => 1789 + 2 * (congress - 1);
