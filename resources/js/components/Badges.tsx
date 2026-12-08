import { priorityLabels, priorityStyles, statusLabels, statusStyles } from '../lib/tasks';
import type { TaskPriority, TaskStatus } from '../types';

export function StatusBadge({ status }: { status: TaskStatus }) {
    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${statusStyles[status]}`}
        >
            {statusLabels[status]}
        </span>
    );
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${priorityStyles[priority]}`}
        >
            {priorityLabels[priority]}
        </span>
    );
}
