import { Link } from '@inertiajs/react';

import type { PaginationLink } from '../types';

export default function Pagination({
    links,
    from,
    to,
    total,
}: {
    links: PaginationLink[];
    from: number | null;
    to: number | null;
    total: number;
}) {
    if (total === 0) return null;

    return (
        <nav className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-4 sm:flex-row">
            <p className="text-xs text-slate-500">
                Showing {from ?? 0}–{to ?? 0} of {total} tasks
            </p>

            <ul className="flex flex-wrap items-center gap-1">
                {links.map((link, index) => (
                    <li key={index}>
                        {link.url ? (
                            <Link
                                href={link.url}
                                preserveScroll
                                className={`inline-flex min-w-9 items-center justify-center rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                                    link.active
                                        ? 'border-slate-900 bg-slate-900 text-white'
                                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ) : (
                            <span
                                className="inline-flex min-w-9 items-center justify-center rounded-lg border border-transparent px-2.5 py-1.5 text-xs text-slate-400"
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        )}
                    </li>
                ))}
            </ul>
        </nav>
    );
}
