import { Form, Link } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';
import { PriorityBadge, StatusBadge } from '../../components/Badges';
import { formatDate, isOverdue } from '../../lib/tasks';
import type { Task } from '../../types';

export default function Show({ task }: { task: Task }) {
    return (
        <AppLayout>
            <div className="mx-auto max-w-3xl">
                <Link href="/tasks" className="text-sm font-medium text-slate-500 transition hover:text-slate-900">
                    ← Back to the board
                </Link>

                <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={task.status} />
                        <PriorityBadge priority={task.priority} />
                        {isOverdue(task) && (
                            <span className="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-rose-200 ring-inset">
                                Overdue
                            </span>
                        )}
                    </div>

                    <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                        {task.title}
                    </h1>

                    <p className="mt-3 text-sm whitespace-pre-line text-slate-600">
                        {task.description ?? 'No description was added for this task.'}
                    </p>

                    <dl className="mt-8 grid gap-4 border-t border-slate-200 pt-6 sm:grid-cols-3">
                        <Meta label="Due date" value={formatDate(task.due_on)} />
                        <Meta label="Completed" value={task.completed_at ? formatDate(task.completed_at) : '—'} />
                        <Meta label="Created" value={formatDate(task.created_at)} />
                    </dl>

                    <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-6">
                        <Link
                            href={`/tasks/${task.id}/edit`}
                            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
                        >
                            Edit task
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
                                    className="rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
                                >
                                    {processing ? 'Deleting…' : 'Delete'}
                                </button>
                            )}
                        </Form>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

function Meta({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <dt className="text-xs font-medium tracking-wide text-slate-400 uppercase">{label}</dt>
            <dd className="mt-1 text-sm font-medium text-slate-700">{value}</dd>
        </div>
    );
}
