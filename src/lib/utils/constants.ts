export const TASK_STATUS_LABELS: Record<string, string> = {
	BACKLOG: 'Backlog',
	TODO: 'Todo',
	IN_PROGRESS: 'In Progress',
	IN_REVIEW: 'In Review',
	DONE: 'Done'
};

export const TASK_STATUS_ORDER = ['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'] as const;

export const TASK_PRIORITY_LABELS: Record<string, string> = {
	NONE: 'No priority',
	LOW: 'Low',
	MEDIUM: 'Medium',
	HIGH: 'High',
	URGENT: 'Urgent'
};

export const TASK_PRIORITY_ORDER = ['NONE', 'LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const;

export const STATUS_COLORS: Record<string, string> = {
	BACKLOG: '#94a3b8',
	TODO: '#64748b',
	IN_PROGRESS: '#f59e0b',
	IN_REVIEW: '#818cf8',
	DONE: '#22c55e'
};

export const PRIORITY_COLORS: Record<string, string> = {
	NONE: '#94a3b8',
	LOW: '#22c55e',
	MEDIUM: '#f59e0b',
	HIGH: '#f97316',
	URGENT: '#ef4444'
};
