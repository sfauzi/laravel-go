import { Link } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';
import TaskForm from '../../components/TaskForm';
import type { Task } from '../../types';

export default function Edit({ task }: { task: Task }) {
    return (
        <AppLayout>
            <div className="mx-auto max-w-2xl">
                <Link
                    href={`/tasks/${task.id}`}
                    className="text-sm font-medium text-slate-500 transition hover:text-slate-900"
                >
                    ← Back to the task
                </Link>

                <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">Edit task</h1>
                <p className="mt-1 text-sm text-slate-500">Update the details below and save your changes.</p>

                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <TaskForm action={`/tasks/${task.id}`} method="put" task={task} submitLabel="Save changes" />
                </div>
            </div>
        </AppLayout>
    );
}
