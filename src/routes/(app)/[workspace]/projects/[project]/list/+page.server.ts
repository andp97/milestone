import type { PageServerLoad } from './$types.js';
import { db } from '$lib/server/db.js';
import type { Prisma } from '@prisma/client';

export const load: PageServerLoad = async ({ parent, url }) => {
	const { project, workspaceIdentifier } = await parent();

	const status = url.searchParams.get('status');
	const priority = url.searchParams.get('priority');
	const assignee = url.searchParams.get('assignee');
	const milestone = url.searchParams.get('milestone');
	const sort = url.searchParams.get('sort') || 'position';
	const dir = url.searchParams.get('dir') === 'desc' ? 'desc' : 'asc';

	const where: Prisma.TaskWhereInput = {
		projectId: project.id,
		...(status && { status: status as Prisma.EnumTaskStatusFilter }),
		...(priority && { priority: priority as Prisma.EnumTaskPriorityFilter }),
		...(assignee && { assigneeId: assignee }),
		...(milestone && { milestoneId: milestone })
	};

	const orderBy: Prisma.TaskOrderByWithRelationInput =
		sort === 'priority' ? { priority: dir }
		: sort === 'status' ? { status: dir }
		: sort === 'title' ? { title: dir }
		: sort === 'createdAt' ? { createdAt: dir }
		: { position: dir };

	const tasks = await db.task.findMany({
		where,
		include: {
			assignee: { select: { id: true, name: true, avatar: true } },
			labels: { include: { label: true } },
			milestone: { select: { id: true, name: true } }
		},
		orderBy
	});

	return {
		tasks: tasks.map((t) => ({ ...t, taskId: `${workspaceIdentifier}-${t.number}` })),
		filters: { status, priority, assignee, milestone, sort, dir }
	};
};
