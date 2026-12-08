import type { TaskPriority, TaskStatus } from '../types';

export const statusLabels: Record<TaskStatus, string> = {
    todo: 'To do',
    in_progress: 'In progress',
    done: 'Done',
};

export const statusStyles: Record<TaskStatus, string> = {
    todo: 'bg-slate-100 text-slate-700 ring-slate-200',
    in_progress: 'bg-amber-50 text-amber-700 ring-amber-200',
    done: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
};

export const priorityLabels: Record<TaskPriority, string> = {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
};

export const priorityStyles: Record<TaskPriority, string> = {
    low: 'bg-sky-50 text-sky-700 ring-sky-200',
    medium: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
    high: 'bg-rose-50 text-rose-700 ring-rose-200',
};

export function formatDate(value: string | null): string {
    if (!value) return 'No due date';

    const [year, month, day] = value.slice(0, 10).split('-').map(Number);
    const date = new Date(year, month - 1, day);

    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function isOverdue(task: { due_on: string | null; status: TaskStatus }): boolean {
    if (!task.due_on || task.status === 'done') return false;

    const today = new Date();
    const [year, month, day] = task.due_on.slice(0, 10).split('-').map(Number);

    return new Date(year, month - 1, day) < new Date(today.getFullYear(), today.getMonth(), today.getDate());
}
