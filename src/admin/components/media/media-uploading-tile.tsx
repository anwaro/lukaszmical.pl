import React from 'react';

import {LoaderCircle} from 'lucide-react';

type Props = {
    name: string;
};

// A file on its way to the bucket — replaced by its real tile once uploaded.
export function MediaUploadingTile({name}: Props) {
    return (
        <div
            aria-busy
            className="flex flex-col rounded-lg border border-slate-200 p-1.5 dark:border-slate-800"
        >
            <span className="flex h-20 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
                <LoaderCircle
                    className="size-6 animate-spin text-slate-600 dark:text-slate-300"
                    strokeWidth={1.8}
                    aria-label="Wysyłanie…"
                />
            </span>
            <span
                className="mt-1 truncate text-xs font-medium text-slate-500 dark:text-slate-400"
                title={name}
            >
                {name}
            </span>
        </div>
    );
}
