export type Party = 'Democratic' | 'Republican';
export type Bill = 'Legislation' | 'Nomination' | 'Treaty';

export const parties: Party[] = ['Democratic', 'Republican'];
export const bills: Bill[] = ['Legislation', 'Nomination', 'Treaty'];

export type Control = 'senate' | 'executive' | 'house';

export const controls: { value: Control; label: string }[] = [
	{ value: 'senate', label: 'Senate majority' },
	{ value: 'executive', label: 'Executive' },
	{ value: 'house', label: 'House majority' }
];

export const dotColor: Record<Party, string> = { Democratic: '#4dabee', Republican: '#d63530' };
export const bandColor: Record<Party, string> = {
	Democratic: '#00aef32c',
	Republican: '#e81b2222 '
};

export type GroupBy = 'all' | 'bill type' | 'policy area';

export const policyGroups = [
	'Government & Law',
	'Natural Resources & Environment',
	'Crime & Law Enforcement',
	'Economy & Commerce',
	'Defense & Foreign Affairs',
	'Social Policy'
];

export type Notice = {
	id: number;
	congress: number;
	party: Party;
	majority: Record<Control, Party>;
	order: number;
	senator: string;
	title: string;
	date: string;
	bill: string;
	policyGroup: string;
};
