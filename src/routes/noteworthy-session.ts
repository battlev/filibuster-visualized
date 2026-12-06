export type NoteworthySession = {
	subject: string;
	type: string;
	date: string;
	duration: string;
	billTypeAndNumber: string;
	congressTerm: string;
	responsibleParty: string;
	usSenateNotes: string;
};

export type NoteworthyAreaAnnotation = 'none' | 'senate' | 'executive' | 'house';
export type NoteworthyChartView = 'none' | 'year' | 'duration';

export function isNoteworthyAreaAnnotation(value: unknown): value is NoteworthyAreaAnnotation {
	return value === 'none' || value === 'senate' || value === 'executive' || value === 'house';
}

export function isNoteworthyChartView(value: unknown): value is NoteworthyChartView {
	return value === 'none' || value === 'year' || value === 'duration';
}

type NoteworthySessionMessage = {
	type: 'noteworthy-session-selected';
	session: NoteworthySession;
};

export function isNoteworthySessionMessage(value: unknown): value is NoteworthySessionMessage {
	if (typeof value !== 'object' || value === null) return false;

	const message = value as Record<string, unknown>;
	if (message.type !== 'noteworthy-session-selected') return false;
	if (typeof message.session !== 'object' || message.session === null) return false;

	const session = message.session as Record<string, unknown>;
	return (
		typeof session.subject === 'string' &&
		typeof session.type === 'string' &&
		typeof session.date === 'string' &&
		typeof session.duration === 'string' &&
		typeof session.billTypeAndNumber === 'string' &&
		typeof session.congressTerm === 'string' &&
		typeof session.responsibleParty === 'string' &&
		typeof session.usSenateNotes === 'string'
	);
}
