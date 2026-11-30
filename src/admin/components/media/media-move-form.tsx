'use client';

import React, {useActionState, useEffect, useEffectEvent, useState} from 'react';

import {moveMediaAction, MoveMediaResult} from '@/admin/actions/move-media-action';
import {Button} from '@/admin/components/button/button';
import {chipClassName} from '@/admin/components/chip-class-name';
import {fieldInputClassName} from '@/admin/components/form/field-input-class-name';
import {mediaPanelBoxClassName} from '@/admin/components/media/media-panel-box-class-name';
import {noticeDangerClassName} from '@/admin/components/notice-class-name';
import {useMediaLibrary} from '@/admin/media/media-library-provider';
import {folderOf, sanitizeFolder} from '@/services/media/media-path';
import {MediaAsset} from '@/types/media';

type Props = {
    asset: MediaAsset;
    // Every folder currently in use, for the datalist and the quick-pick chips.
    folders: string[];
    onCancel: () => void;
    // The asset under its new key (and url).
    onMoved: (asset: MediaAsset) => void;
};

// Pick (or type) a destination folder, inline in the preview's side panel.
export function MediaMoveForm({asset, folders, onCancel, onMoved}: Props) {
    const {replaceAsset} = useMediaLibrary();
    const [folder, setFolder] = useState(folderOf(asset.key) ?? '');
    const [state, formAction, isPending] = useActionState<MoveMediaResult, FormData>(
        moveMediaAction,
        {status: undefined},
    );

    const onResultEvent = useEffectEvent((result: MoveMediaResult) => {
        if (result.status === 'success') {
            replaceAsset(result.previousKey, result.asset);
            onMoved(result.asset);
        }
    });

    useEffect(() => {
        if (state.status === 'success') {
            onResultEvent(state);
        }
    }, [state]);

    return (
        <form
            action={formAction}
            className={mediaPanelBoxClassName()}
            onSubmit={(event) => {
                // Picking the folder the asset is already in: nothing to
                // send, so go back without a round trip.
                if (sanitizeFolder(folder) === folderOf(asset.key)) {
                    event.preventDefault();
                    onCancel();
                }
            }}
        >
            <p className="font-medium text-slate-900 dark:text-white">
                Przenieś do folderu
            </p>
            <input type="hidden" name="key" value={asset.key} />
            <input type="hidden" name="url" value={asset.url} />
            <input type="hidden" name="size" value={asset.size} />
            <input
                type="hidden"
                name="contentType"
                value={asset.contentType ?? ''}
            />
            <input
                className={fieldInputClassName()}
                name="folder"
                list="media-move-folders"
                placeholder="Katalog główny"
                aria-label="Folder docelowy"
                value={folder}
                onChange={(event) => setFolder(event.target.value)}
            />
            <datalist id="media-move-folders">
                {folders.map((name) => (
                    <option key={name} value={name} />
                ))}
            </datalist>
            {folders.length > 0 && (
                <div className="flex flex-wrap gap-1">
                    {folders.map((name) => (
                        <button
                            key={name}
                            type="button"
                            aria-pressed={folder === name}
                            className={chipClassName()}
                            onClick={() => setFolder(name)}
                        >
                            {name}
                        </button>
                    ))}
                </div>
            )}
            {state.status === 'error' && (
                <p className={noticeDangerClassName()}>{state.error}</p>
            )}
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
                    size="sm"
                    type="submit"
                    loading={isPending}
                    disabled={isPending}
                >
                    Przenieś
                </Button>
            </div>
        </form>
    );
}
