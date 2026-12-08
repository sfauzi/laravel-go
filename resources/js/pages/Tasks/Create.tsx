import { Link } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';
import TaskForm from '../../components/TaskForm';

export default function Create() {
    return (
        <AppLayout>
            <div className="mx-auto max-w-2xl">
                <Link href="/tasks" className="text-sm font-medium text-slate-500 transition hover:text-slate-900">
                    ← Back to the board
                </Link>

                <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">New task</h1>
                <p className="mt-1 text-sm text-slate-500">
                    Describe the work, pick a priority, and set a due date if it matters.
                </p>

                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <TaskForm action="/tasks" method="post" submitLabel="Create task" />
                </div>
            </div>
        </AppLayout>
    );
}
