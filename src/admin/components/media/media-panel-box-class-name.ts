import {clsx} from 'clsx';

// The inline step (move, delete confirmation) that unfolds in the preview's
// side panel in place of its buttons.
export function mediaPanelBoxClassName(tone: 'default' | 'danger' = 'default') {
    return clsx(
        'flex flex-col gap-3 rounded-lg border p-3 text-sm',
        tone === 'default' && 'border-slate-200 dark:border-slate-800',
        tone === 'danger' &&
            'border-rose-200 bg-rose-50 dark:border-rose-500/30 dark:bg-rose-500/10',
    );
}
