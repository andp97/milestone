import type { User } from '@prisma/client';

declare global {
	namespace App {
		interface Locals {
			user: Pick<User, 'id' | 'email' | 'name' | 'avatar'> | null;
			sessionId: string | null;
		}
	}
}

export {};
