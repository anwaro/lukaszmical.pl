import {clsx} from 'clsx';

export function mediaFileTileClassName(canDrag: boolean, isMoving: boolean): string {
    return clsx(
        'flex cursor-pointer flex-col rounded-lg border p-1.5 text-left',
        'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
        'dark:border-slate-800 dark:bg-slate-900',
        'dark:hover:border-slate-600 dark:hover:bg-slate-800',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500',
        canDrag && 'active:cursor-grabbing',
        isMoving && 'cursor-default opacity-60',
    );
}
