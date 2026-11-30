export type {
  User, Session, Workspace, WorkspaceMember, Project, ProjectMember,
  Milestone, Task, Label, TaskLabel, TimeEntry, StatusChange,
  Comment, CommentReaction, Invitation
} from '#lib/prisma.js';

export {
  WorkspaceRole, ProjectRole, MilestoneStatus,
  TaskStatus, TaskPriority
} from '#lib/prisma.js';

export interface CommentWithReplies {
  id: string;
  taskId: string;
  userId: string;
  parentId: string | null;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  user: { id: string; name: string; avatar: string | null };
  reactions: { emoji: string; count: number; reacted: boolean }[];
  replies: CommentWithReplies[];
}
