// @ts-nocheck
import { PrismaClient } from '../prisma/generated/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import bcrypt from 'bcrypt';

// Load .env (Node 20.12+)
if (process.loadEnvFile) {
	try { process.loadEnvFile('.env'); } catch { /* .env may not exist */ }
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
	console.error('DATABASE_URL is not set. Check your .env file.');
	process.exit(1);
}

const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
	const passwordHash = await bcrypt.hash('password123', 12);

	// Create users
	const alice = await prisma.user.upsert({
		where: { email: 'alice@example.com' },
		update: {},
		create: { email: 'alice@example.com', name: 'Alice Johnson', passwordHash }
	});

	const bob = await prisma.user.upsert({
		where: { email: 'bob@example.com' },
		update: {},
		create: { email: 'bob@example.com', name: 'Bob Smith', passwordHash }
	});

	// Create workspace
	const workspace = await prisma.workspace.upsert({
		where: { slug: 'acme' },
		update: {},
		create: {
			name: 'Acme Corp',
			slug: 'acme',
			members: {
				create: [
					{ user: { connect: { id: alice.id } }, role: 'OWNER' },
					{ user: { connect: { id: bob.id } }, role: 'MEMBER' }
				]
			}
		}
	});

	// Create project
	const project = await prisma.project.upsert({
		where: { workspaceId_slug: { workspaceId: workspace.id, slug: 'web-app' } },
		update: {},
		create: {
			name: 'Web App',
			slug: 'web-app',
			identifier: 'WEB',
			color: '#6366f1',
			workspace: { connect: { id: workspace.id } },
			members: {
				create: [
					{ user: { connect: { id: alice.id } }, role: 'ADMIN' },
					{ user: { connect: { id: bob.id } }, role: 'EDITOR' }
				]
			}
		}
	});

	// Create labels
	await prisma.label.upsert({
		where: { projectId_name: { projectId: project.id, name: 'Bug' } },
		update: {},
		create: { project: { connect: { id: project.id } }, name: 'Bug', color: '#ef4444' }
	});

	await prisma.label.upsert({
		where: { projectId_name: { projectId: project.id, name: 'Feature' } },
		update: {},
		create: { project: { connect: { id: project.id } }, name: 'Feature', color: '#22c55e' }
	});

	// Create milestone
	const milestone = await prisma.milestone.create({
		data: {
			project: { connect: { id: project.id } },
			name: 'v1.0 Launch',
			description: 'Initial release with core features',
			targetDate: new Date('2026-04-01'),
			status: 'ACTIVE'
		}
	});

	// Create tasks using connect syntax for relations
	const tasks = [
		{ title: 'Set up authentication', status: 'DONE', priority: 'HIGH', position: 1000, assignee: alice },
		{ title: 'Design database schema', status: 'DONE', priority: 'HIGH', position: 2000, assignee: alice },
		{ title: 'Implement kanban board', status: 'IN_PROGRESS', priority: 'HIGH', position: 1000, assignee: bob },
		{ title: 'Add drag and drop', status: 'IN_PROGRESS', priority: 'MEDIUM', position: 2000, assignee: bob },
		{ title: 'Time tracking feature', status: 'TODO', priority: 'MEDIUM', position: 1000, assignee: alice },
		{ title: 'Comment system', status: 'TODO', priority: 'MEDIUM', position: 2000 },
		{ title: 'Public boards', status: 'BACKLOG', priority: 'LOW', position: 1000 },
		{ title: 'Email notifications', status: 'BACKLOG', priority: 'LOW', position: 2000 },
		{ title: 'Fix sidebar overflow', status: 'IN_REVIEW', priority: 'URGENT', position: 1000, assignee: alice }
	] as const;

	for (let i = 0; i < tasks.length; i++) {
		const t = tasks[i];
		await prisma.task.create({
			data: {
				project: { connect: { id: project.id } },
				workspace: { connect: { id: workspace.id } },
				milestone: { connect: { id: milestone.id } },
				title: t.title,
				status: t.status,
				priority: t.priority,
				number: i + 1,
				position: t.position,
				assignee: t.assignee ? { connect: { id: t.assignee.id } } : undefined,
				creator: { connect: { id: alice.id } }
			}
		});
	}

	console.log('Seed complete!');
	console.log('Login: alice@example.com / password123');
	console.log('Login: bob@example.com / password123');
}

main()
	.catch(console.error)
	.finally(() => prisma.$disconnect());
