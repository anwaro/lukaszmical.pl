import React from 'react';

import {Upload} from 'lucide-react';

import {dropOverlayMessage} from '@/admin/components/media/media-grid-model';

type Props = {
    folder: string | null;
};

// Covers the grid while files from the desktop are dragged over it.
export function MediaDropOverlay({folder}: Props) {
    return (
        <div className="pointer-events-none absolute -inset-2 z-10 flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-blue-500 bg-blue-50/90 text-center dark:bg-slate-900/90">
            <Upload
                className="size-12 text-blue-600 dark:text-blue-400"
                strokeWidth={1.4}
                aria-hidden
            />
            <p className="text-lg font-semibold text-blue-900 dark:text-blue-200">
                {dropOverlayMessage(folder)}
            </p>
            <p className="text-sm text-blue-800 dark:text-blue-300">
                JPG, PNG, WebP, GIF lub SVG, do 10 MB każdy
            </p>
        </div>
    );
}
