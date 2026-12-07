import type { Majorities, Party } from './shared';

// ─── Bill types ─────────────────────────────────────────────────
export type Bill = 'Legislation' | 'Nomination' | 'Treaty';

export const bills: Bill[] = ['Legislation', 'Nomination', 'Treaty'];

// ─── View options ───────────────────────────────────────────────
export type GroupBy = 'all' | 'bill type' | 'policy area';

// ─── Data ───────────────────────────────────────────────────────
export type Notice = {
	id: number;
	congress: number;
	party: Party;
	majority: Majorities;
	order: number;
	senator: string;
	title: string;
	date: string;
	bill: string;
	policyArea: string;
};
