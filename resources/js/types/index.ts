export type TaskStatus = 'todo' | 'in_progress' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
    id: number;
    title: string;
    description: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    due_on: string | null;
    completed_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    page: number | null;
    active: boolean;
}

export interface Paginator<T> {
    current_page: number;
    data: T[];
    from: number | null;
    to: number | null;
    total: number;
    last_page: number;
    per_page: number;
    links: PaginationLink[];
}

export interface TaskFilters {
    search: string;
    status: string;
    priority: string;
    sort: string;
}

export interface TaskCounts {
    total: number;
    todo: number;
    in_progress: number;
    done: number;
    overdue: number;
}
