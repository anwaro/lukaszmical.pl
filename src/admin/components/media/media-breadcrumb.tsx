import React, {DOMAttributes} from 'react';

import {ChevronRight, House} from 'lucide-react';

import {
    dropTargetId,
    mediaBreadcrumbItemClassName,
} from '@/admin/components/media/media-grid-model';
import {folderChain, folderName} from '@/services/media/media-path';

type Props = {
    folder: string | null;
    // The drop target the dragged file is over, for the highlight.
    dragOver: string | null;
    onNavigate: (folder: string | null) => void;
    // Every crumb but the current one takes a dragged file.
    dropTargetProps: (folder: string | null) => DOMAttributes<HTMLButtonElement>;
};

// "Wszystkie pliki / brand / logos" — each level a link back up.
export function MediaBreadcrumb({
    folder,
    dragOver,
    onNavigate,
    dropTargetProps,
}: Props) {
    const chain = folderChain(folder);

    return (
        <nav
            aria-label="Ścieżka folderu"
            className="flex flex-wrap items-center gap-0.5"
        >
            <button
                type="button"
                aria-current={folder === null ? 'page' : undefined}
                className={mediaBreadcrumbItemClassName(
                    folder === null,
                    dragOver === dropTargetId(null),
                )}
                onClick={() => onNavigate(null)}
                {...(folder === null ? {} : dropTargetProps(null))}
            >
                <House className="size-4 shrink-0" strokeWidth={1.8} aria-hidden />
                Wszystkie pliki
            </button>
            {chain.map((path) => (
                <React.Fragment key={path}>
                    <ChevronRight
                        className="size-3.5 shrink-0 text-slate-400 dark:text-slate-500"
                        strokeWidth={1.8}
                        aria-hidden
                    />
                    <button
                        type="button"
                        aria-current={path === folder ? 'page' : undefined}
                        className={mediaBreadcrumbItemClassName(
                            path === folder,
                            dragOver === path,
                        )}
                        onClick={() => onNavigate(path)}
                        {...(path === folder ? {} : dropTargetProps(path))}
                    >
                        {folderName(path)}
                    </button>
                </React.Fragment>
            ))}
        </nav>
    );
}
