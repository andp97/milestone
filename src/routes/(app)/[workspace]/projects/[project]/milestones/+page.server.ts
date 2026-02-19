import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types.js';
import { db } from '$lib/server/db.js';
import { requireAuth, getProjectMember } from '$lib/server/permissions.js';
import { ProjectRole } from '@prisma/client';

export const load: PageServerLoad = async ({ parent }) => {
	const { project } = await parent();

	const milestones = await db.milestone.findMany({
		where: { projectId: project.id },
		include: {
			_count: { select: { tasks: true } },
			tasks: { select: { status: true } }
		},
		orderBy: { createdAt: 'asc' }
	});

	return {
		milestonesWithProgress: milestones.map((m) => ({
			...m,
			totalTasks: m._count.tasks,
			doneTasks: m.tasks.filter((t) => t.status === 'DONE').length
		}))
	};
};

export const actions: Actions = {
	create: async ({ request, params, locals }) => {
		const user = await requireAuth(locals);
		const { project, role } = await getProjectMember(user.id, params.workspace, params.project);
		if (role !== ProjectRole.ADMIN && role !== ProjectRole.EDITOR) return fail(403);

		const formData = await request.formData();
		const name = formData.get('name')?.toString().trim();
		const description = formData.get('description')?.toString().trim() || null;
		const targetDate = formData.get('targetDate')?.toString() || null;

		if (!name) return fail(400, { error: 'Name is required' });

		await db.milestone.create({
			data: {
				projectId: project.id,
				name,
				description,
				targetDate: targetDate ? new Date(targetDate) : null
			}
		});

		return { success: true };
	},

	update: async ({ request, params, locals }) => {
		const user = await requireAuth(locals);
		const { role } = await getProjectMember(user.id, params.workspace, params.project);
		if (role !== ProjectRole.ADMIN && role !== ProjectRole.EDITOR) return fail(403);

		const formData = await request.formData();
		const id = formData.get('id')?.toString();
		const status = formData.get('status')?.toString();

		if (!id) return fail(400);

		await db.milestone.update({
			where: { id },
			data: { ...(status && { status: status as any }) }
		});

		return { success: true };
	}
};
