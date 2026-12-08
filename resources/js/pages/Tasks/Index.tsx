import { Form, Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

import AppLayout from '../../layouts/AppLayout';
import Pagination from '../../components/Pagination';
import { PriorityBadge, StatusBadge } from '../../components/Badges';
import { formatDate, isOverdue, priorityLabels, statusLabels } from '../../lib/tasks';
import type { Paginator, Task, TaskCounts, TaskFilters } from '../../types';

interface Props {
    tasks: Paginator<Task>;
    filters: TaskFilters;
    counts: TaskCounts;
}

export default function Index({ tasks, filters, counts }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');

    const apply = (changes: Partial<TaskFilters>) => {
        const next = { ...filters, search, ...changes };
        const params: Record<string, string> = {};

        if (next.search?.trim()) params.search = next.search.trim();
        if (next.status) params.status = next.status;
        if (next.priority) params.priority = next.priority;
        if (next.sort) params.sort = next.sort;

        router.get('/tasks', params, { preserveState: true, preserveScroll: true, replace: true });
    };

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        apply({});
    };

    const hasFilters = Boolean(filters.search || filters.status || filters.priority);

    return (
        <AppLayout>
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Task board</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Everything you and the team are working on, in one place.
                    </p>
                </div>

                <Link
                    href="/tasks/create"
                    className="mt-3 inline-flex w-fit items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-500 sm:mt-0"
                >
                    <span className="text-base leading-none">+</span> New task
                </Link>
            </div>

            <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                <Stat
                    label="Total"
                    value={counts.total}
                    active={!filters.status}
                    onClick={() => apply({ status: '' })}
                />
                <Stat
                    label="To do"
                    value={counts.todo}
                    active={filters.status === 'todo'}
                    onClick={() => apply({ status: 'todo' })}
                />
                <Stat
                    label="In progress"
                    value={counts.in_progress}
                    active={filters.status === 'in_progress'}
                    onClick={() => apply({ status: 'in_progress' })}
                />
                <Stat
                    label="Done"
                    value={counts.done}
                    active={filters.status === 'done'}
                    onClick={() => apply({ status: 'done' })}
                />
                <Stat label="Overdue" value={counts.overdue} tone="danger" />
            </section>

            <section className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center">
                    <form onSubmit={submitSearch} className="flex flex-1 items-center gap-2">
                        <label htmlFor="search" className="sr-only">
                            Search tasks
                        </label>
                        <input
                            id="search"
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search title or description…"
                            className="input"
                        />
                        <button
                            type="submit"
                            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                        >
                            Search
                        </button>
                    </form>

                    <div className="flex flex-wrap items-center gap-2">
                        <Select
                            label="Status"
                            value={filters.status}
                            options={Object.entries(statusLabels)}
                            onChange={(value) => apply({ status: value })}
                        />
                        <Select
                            label="Priority"
                            value={filters.priority}
                            options={Object.entries(priorityLabels)}
                            onChange={(value) => apply({ priority: value })}
                        />
                        <Select
                            label="Sort"
                            value={filters.sort}
                            options={[
                                ['newest', 'Newest'],
                                ['due', 'Due date'],
                                ['priority', 'Priority'],
                            ]}
                            onChange={(value) => apply({ sort: value })}
                        />

                        {hasFilters && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    router.get(
                                        '/tasks',
                                        {},
                                        { preserveState: true, preserveScroll: true, replace: true },
                                    );
                                }}
                                className="rounded-lg px-2 py-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
                            >
                                Reset
                            </button>
                        )}
                    </div>
                </div>

                {tasks.data.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
                        <span className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                            <svg viewBox="0 0 24 24" fill="none" className="size-6" aria-hidden="true">
                                <path
                                    d="M9 6h9M9 12h9M9 18h9M4.5 6.5l1 1 2-2M4.5 12.5l1 1 2-2M4.5 18.5l1 1 2-2"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </span>
                        <h2 className="mt-1 text-sm font-semibold text-slate-900">
                            {hasFilters ? 'No tasks match those filters' : 'No tasks yet'}
                        </h2>
                        <p className="max-w-sm text-sm text-slate-500">
                            {hasFilters
                                ? 'Try a different search, or reset the filters to see the whole board.'
                                : 'Create your first task to start tracking the work.'}
                        </p>
                        {!hasFilters && (
                            <Link
                                href="/tasks/create"
                                className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
                            >
                                Create a task
                            </Link>
                        )}
                    </div>
                ) : (
                    <ul className="divide-y divide-slate-100">
                        {tasks.data.map((task) => (
                            <li
                                key={task.id}
                                className="flex flex-col gap-3 px-4 py-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Link
                                            href={`/tasks/${task.id}`}
                                            className="truncate text-sm font-semibold text-slate-900 transition hover:text-indigo-600"
                                        >
                                            {task.title}
                                        </Link>
                                        <StatusBadge status={task.status} />
                                        <PriorityBadge priority={task.priority} />
                                    </div>

                                    <p className="mt-1 line-clamp-1 text-sm text-slate-500">
                                        {task.description ?? 'No description'}
                                    </p>

                                    <p className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                                        <svg viewBox="0 0 24 24" fill="none" className="size-3.5" aria-hidden="true">
                                            <rect
                                                x="3.5"
                                                y="5"
                                                width="17"
                                                height="15"
                                                rx="3"
                                                stroke="currentColor"
                                                strokeWidth="1.6"
                                            />
                                            <path
                                                d="M8 3.5v3M16 3.5v3M3.5 10h17"
                                                stroke="currentColor"
                                                strokeWidth="1.6"
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                        {formatDate(task.due_on)}
                                        {isOverdue(task) && (
                                            <span className="font-medium text-rose-600">· Overdue</span>
                                        )}
                                    </p>
                                </div>

                                <div className="flex shrink-0 items-center gap-1">
                                    <Link
                                        href={`/tasks/${task.id}/edit`}
                                        className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                                    >
                                        Edit
                                    </Link>

                                    <Form
                                        action={`/tasks/${task.id}`}
                                        method="delete"
                                        onBefore={() => window.confirm('Delete this task? This cannot be undone.')}
                                    >
                                        {({ processing }) => (
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="rounded-lg px-3 py-1.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </Form>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}

                <div className="px-4 pb-4">
                    <Pagination links={tasks.links} from={tasks.from} to={tasks.to} total={tasks.total} />
                </div>
            </section>
        </AppLayout>
    );
}

function Stat({
    label,
    value,
    tone = 'default',
    active = false,
    onClick,
}: {
    label: string;
    value: number;
    tone?: 'default' | 'danger';
    active?: boolean;
    onClick?: () => void;
}) {
    const content = (
        <>
            <span className="text-xs font-medium text-slate-500">{label}</span>
            <span
                className={`mt-1 block text-2xl font-semibold tracking-tight ${
                    tone === 'danger' ? 'text-rose-600' : 'text-slate-900'
                }`}
            >
                {value}
            </span>
        </>
    );

    const className = `rounded-2xl border bg-white p-4 text-left shadow-sm transition ${
        active ? 'border-slate-900 ring-1 ring-slate-900' : 'border-slate-200'
    } ${onClick ? 'hover:border-slate-300 hover:shadow' : ''}`;

    if (!onClick) {
        return <div className={className}>{content}</div>;
    }

    return (
        <button type="button" onClick={onClick} className={className} aria-pressed={active}>
            {content}
        </button>
    );
}

function Select({
    label,
    value,
    options,
    onChange,
}: {
    label: string;
    value: string;
    options: [string, string][];
    onChange: (value: string) => void;
}) {
    return (
        <label className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <span className="sr-only sm:not-sr-only">{label}</span>
            <select
                value={value ?? ''}
                onChange={(event) => onChange(event.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm font-normal text-slate-700 shadow-sm transition outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            >
                <option value="">All</option>
                {options.map(([optionValue, optionLabel]) => (
                    <option key={optionValue} value={optionValue}>
                        {optionLabel}
                    </option>
                ))}
            </select>
        </label>
    );
}
