import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';

export default function AppLayout({ children }: { children: ReactNode }) {
    const { toast } = usePage().flash;
    const [message, setMessage] = useState<string | null>(null);

    useEffect(() => {
        if (typeof toast !== 'string') return;

        setMessage(toast);

        const timer = setTimeout(() => setMessage(null), 4000);

        return () => clearTimeout(timer);
    }, [toast]);

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur">
                <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
                    <Link href="/tasks" className="group flex items-center gap-3">
                        <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/30">
                            <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden="true">
                                <path
                                    d="M5 12.5l4.5 4.5L19 7.5"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </span>
                        <span>
                            <span className="block text-sm font-semibold tracking-tight text-slate-900">TaskFlow</span>
                            <span className="block text-xs text-slate-500">Laravel for Go · MySQL</span>
                        </span>
                    </Link>

                    <nav className="flex items-center gap-1 text-sm">
                        <Link
                            href="/tasks"
                            className="rounded-lg px-3 py-2 font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                        >
                            Board
                        </Link>
                        <Link
                            href="/tasks/create"
                            className="rounded-lg bg-slate-900 px-3.5 py-2 font-medium text-white shadow-sm transition hover:bg-slate-700"
                        >
                            New task
                        </Link>
                    </nav>
                </div>
            </header>

            {message && (
                <div className="fixed inset-x-0 top-20 z-30 flex justify-center px-4">
                    <div
                        role="status"
                        className="flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-slate-900/20"
                    >
                        <span className="size-1.5 rounded-full bg-emerald-400" />
                        {message}
                    </div>
                </div>
            )}

            <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>

            <footer className="mx-auto w-full max-w-6xl px-4 pb-10 text-xs text-slate-400 sm:px-6">
                Built with Laravel for Go, Inertia, React, and MySQL.
            </footer>
        </div>
    );
}
