import { Form, Link } from '@inertiajs/react';

import { priorityLabels, statusLabels } from '../lib/tasks';
import type { Task, TaskPriority, TaskStatus } from '../types';

interface Props {
    action: string;
    method: 'post' | 'put';
    task?: Task;
    submitLabel: string;
}

const statusOptions = Object.keys(statusLabels) as TaskStatus[];
const priorityOptions = Object.keys(priorityLabels) as TaskPriority[];

export default function TaskForm({ action, method, task, submitLabel }: Props) {
    return (
        <Form action={action} method={method} className="space-y-5">
            {({ errors, processing }) => (
                <>
                    <Field label="Title" error={errors.title} htmlFor="title">
                        <input
                            id="title"
                            name="title"
                            type="text"
                            defaultValue={task?.title}
                            placeholder="What needs to be done?"
                            autoFocus
                            className="input"
                        />
                    </Field>

                    <Field label="Description" error={errors.description} htmlFor="description" optional>
                        <textarea
                            id="description"
                            name="description"
                            rows={5}
                            defaultValue={task?.description ?? ''}
                            placeholder="Add context, links, or acceptance criteria."
                            className="input resize-y"
                        />
                    </Field>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field label="Status" error={errors.status} htmlFor="status">
                            <select id="status" name="status" defaultValue={task?.status ?? 'todo'} className="input">
                                {statusOptions.map((status) => (
                                    <option key={status} value={status}>
                                        {statusLabels[status]}
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field label="Priority" error={errors.priority} htmlFor="priority">
                            <select
                                id="priority"
                                name="priority"
                                defaultValue={task?.priority ?? 'medium'}
                                className="input"
                            >
                                {priorityOptions.map((priority) => (
                                    <option key={priority} value={priority}>
                                        {priorityLabels[priority]}
                                    </option>
                                ))}
                            </select>
                        </Field>
                    </div>

                    <Field label="Due date" error={errors.due_on} htmlFor="due_on" optional>
                        <input
                            id="due_on"
                            name="due_on"
                            type="date"
                            defaultValue={task?.due_on?.slice(0, 10) ?? ''}
                            className="input sm:max-w-56"
                        />
                    </Field>

                    <div className="flex items-center gap-3 border-t border-slate-200 pt-5">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? 'Saving…' : submitLabel}
                        </button>

                        <Link
                            href={task ? `/tasks/${task.id}` : '/tasks'}
                            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
                        >
                            Cancel
                        </Link>
                    </div>
                </>
            )}
        </Form>
    );
}

function Field({
    label,
    error,
    htmlFor,
    optional = false,
    children,
}: {
    label: string;
    error?: string;
    htmlFor: string;
    optional?: boolean;
    children: React.ReactNode;
}) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={htmlFor} className="flex items-center gap-1 text-sm font-medium text-slate-700">
                {label}
                {optional && <span className="text-xs font-normal text-slate-400">(optional)</span>}
            </label>

            {children}

            {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
        </div>
    );
}
