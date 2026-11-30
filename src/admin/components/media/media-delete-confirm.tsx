'use client';

import React, {useActionState, useEffect, useEffectEvent} from 'react';

import {
    deleteMediaAction,
    DeleteMediaResult,
} from '@/admin/actions/delete-media-action';
import {Button} from '@/admin/components/button/button';
import {mediaPanelBoxClassName} from '@/admin/components/media/media-panel-box-class-name';
import {MediaUsageList} from '@/admin/components/media/media-usage-list';
import {useMediaLibrary} from '@/admin/media/media-library-provider';
import {MediaAsset} from '@/types/media';

type Props = {
    asset: MediaAsset;
    onCancel: () => void;
    onDeleted: () => void;
};

// The delete confirmation, inline in the preview's side panel. A file still
// referenced by an entry is not deleted — the panel lists where it is used.
export function MediaDeleteConfirm({asset, onCancel, onDeleted}: Props) {
    const {removeAsset} = useMediaLibrary();
    const [state, formAction, isPending] = useActionState<
        DeleteMediaResult,
        FormData
    >(deleteMediaAction, {status: undefined});

    const onResultEvent = useEffectEvent((result: DeleteMediaResult) => {
        if (result.status === 'success') {
            onDeleted();
            removeAsset(result.key);
        }
    });

    useEffect(() => {
        if (state.status === 'success') {
            onResultEvent(state);
        }
    }, [state]);

    if (state.status === 'blocked') {
        return (
            <div className={mediaPanelBoxClassName('danger')}>
                <p className="text-rose-700 dark:text-rose-300">
                    <span className="font-medium">
                        Ten plik jest używany, nie można go usunąć:
                    </span>{' '}
                    <MediaUsageList usages={state.usages} />
                </p>
                <Button variant="secondary" size="sm" onClick={onCancel}>
                    Zamknij
                </Button>
            </div>
        );
    }

    return (
        <form action={formAction} className={mediaPanelBoxClassName('danger')}>
            <p className="text-slate-700 dark:text-slate-200">
                <span className="font-medium text-slate-900 dark:text-white">
                    Usunąć ten plik?
                </span>{' '}
                Tej operacji nie można cofnąć.
            </p>
            {state.status === 'error' && (
                <p className="text-rose-700 dark:text-rose-300">{state.error}</p>
            )}
            <input type="hidden" name="key" value={asset.key} />
            <input type="hidden" name="url" value={asset.url} />
            <div className="grid grid-cols-2 gap-2">
                <Button
                    variant="secondary"
                    size="sm"
                    disabled={isPending}
                    onClick={onCancel}
                >
                    Anuluj
                </Button>
                <Button
                    variant="danger"
                    size="sm"
                    type="submit"
                    loading={isPending}
                    disabled={isPending}
                >
                    Usuń
                </Button>
            </div>
        </form>
    );
}
