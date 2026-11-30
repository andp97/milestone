import type { User } from '#lib/prisma.js';

declare global {
	namespace App {
		interface Locals {
			user: Pick<User, 'id' | 'email' | 'name' | 'avatar'> | null;
			sessionId: string | null;
		}
	}
}

export {};
