export type NoteworthySession = {
	subject: string;
	type: string;
	date: string;
	duration: string;
	party: string;
};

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
		typeof session.party === 'string'
	);
}
