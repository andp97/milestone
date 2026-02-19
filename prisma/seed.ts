import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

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
					{ userId: alice.id, role: 'OWNER' },
					{ userId: bob.id, role: 'MEMBER' }
				]
			}
		}
	});

	// Create project
	const project = await prisma.project.upsert({
		where: { workspaceId_slug: { workspaceId: workspace.id, slug: 'web-app' } },
		update: {},
		create: {
			workspaceId: workspace.id,
			name: 'Web App',
			slug: 'web-app',
			color: '#6366f1',
			members: {
				create: [
					{ userId: alice.id, role: 'ADMIN' },
					{ userId: bob.id, role: 'EDITOR' }
				]
			}
		}
	});

	// Create labels
	const labelBug = await prisma.label.upsert({
		where: { projectId_name: { projectId: project.id, name: 'Bug' } },
		update: {},
		create: { projectId: project.id, name: 'Bug', color: '#ef4444' }
	});

	const labelFeature = await prisma.label.upsert({
		where: { projectId_name: { projectId: project.id, name: 'Feature' } },
		update: {},
		create: { projectId: project.id, name: 'Feature', color: '#22c55e' }
	});

	// Create milestone
	const milestone = await prisma.milestone.create({
		data: {
			projectId: project.id,
			name: 'v1.0 Launch',
			description: 'Initial release with core features',
			targetDate: new Date('2026-04-01'),
			status: 'ACTIVE'
		}
	});

	// Create tasks
	const tasks = [
		{ title: 'Set up authentication', status: 'DONE', priority: 'HIGH', position: 1000, assigneeId: alice.id },
		{ title: 'Design database schema', status: 'DONE', priority: 'HIGH', position: 2000, assigneeId: alice.id },
		{ title: 'Implement kanban board', status: 'IN_PROGRESS', priority: 'HIGH', position: 1000, assigneeId: bob.id },
		{ title: 'Add drag and drop', status: 'IN_PROGRESS', priority: 'MEDIUM', position: 2000, assigneeId: bob.id },
		{ title: 'Time tracking feature', status: 'TODO', priority: 'MEDIUM', position: 1000, assigneeId: alice.id },
		{ title: 'Comment system', status: 'TODO', priority: 'MEDIUM', position: 2000 },
		{ title: 'Public boards', status: 'BACKLOG', priority: 'LOW', position: 1000 },
		{ title: 'Email notifications', status: 'BACKLOG', priority: 'LOW', position: 2000 },
		{ title: 'Fix sidebar overflow', status: 'IN_REVIEW', priority: 'URGENT', position: 1000, assigneeId: alice.id }
	] as const;

	for (const t of tasks) {
		await prisma.task.create({
			data: {
				projectId: project.id,
				milestoneId: milestone.id,
				title: t.title,
				status: t.status,
				priority: t.priority,
				position: t.position,
				assigneeId: (t as any).assigneeId || null,
				creatorId: alice.id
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
