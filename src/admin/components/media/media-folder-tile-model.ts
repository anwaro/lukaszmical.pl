import {clsx} from 'clsx';

export function mediaFolderTileClassName(isDragOver: boolean): string {
    return clsx(
        'flex flex-col items-center rounded-lg',
        'border border-slate-200 bg-white p-1.5 text-center',
        'hover:border-slate-300 hover:bg-slate-50',
        'dark:border-slate-800 dark:bg-slate-900',
        'dark:hover:border-slate-600 dark:hover:bg-slate-800',
        isDragOver &&
            'border-blue-500 bg-blue-50 dark:border-blue-500 dark:bg-blue-500/10',
    );
}
