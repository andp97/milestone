import bcrypt from 'bcrypt';
import { db } from './db.js';

const SALT_ROUNDS = 12;
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export async function hashPassword(password: string): Promise<string> {
	return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
	return bcrypt.compare(password, hash);
}

export async function createSession(userId: string): Promise<string> {
	const session = await db.session.create({
		data: {
			userId,
			expiresAt: new Date(Date.now() + SESSION_DURATION_MS)
		}
	});
	return session.id;
}

export async function validateSession(sessionId: string) {
	const session = await db.session.findUnique({
		where: { id: sessionId },
		include: {
			user: {
				select: { id: true, email: true, name: true, avatar: true }
			}
		}
	});

	if (!session || session.expiresAt < new Date()) {
		if (session) {
			await db.session.delete({ where: { id: sessionId } });
		}
		return null;
	}

	return session;
}

export async function deleteSession(sessionId: string): Promise<void> {
	await db.session.delete({ where: { id: sessionId } }).catch(() => {});
}

export async function deleteUserSessions(userId: string): Promise<void> {
	await db.session.deleteMany({ where: { userId } });
}
