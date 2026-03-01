import type { User } from '$lib/prisma';

declare global {
	namespace App {
		interface Locals {
			user: Pick<User, 'id' | 'email' | 'name' | 'avatar'> | null;
			sessionId: string | null;
		}
	}
}

export {};
