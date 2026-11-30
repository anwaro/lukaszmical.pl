'use client';

import React, {useEffect, useRef, useState, useTransition} from 'react';

import {FolderPlus} from 'lucide-react';

import {createMediaFolderAction} from '@/admin/actions/create-media-folder-action';
import {Button} from '@/admin/components/button/button';
import {fieldInputClassName} from '@/admin/components/form/field-input-class-name';
import {mediaNewFolderTileClassName} from '@/admin/components/media/media-grid-model';
import {useMediaLibrary} from '@/admin/media/media-library-provider';

type Props = {
    // The folder being browsed — the new one is created inside it.
    parent: string | null;
};

// The last tile of the grid: click it, type a name, Enter (Escape cancels).
// The folder is kept by an empty marker object until it's deleted.
export function MediaNewFolderTile({parent}: Props) {
    const {addFolder} = useMediaLibrary();
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (editing) {
            inputRef.current?.focus();
        }
    }, [editing]);

    const close = () => {
        setEditing(false);
        setError(null);
    };

    if (!editing) {
        return (
            <button
                type="button"
                className={mediaNewFolderTileClassName()}
                onClick={() => setEditing(true)}
            >
                <FolderPlus className="size-7" strokeWidth={1.4} aria-hidden />
                Nowy folder
            </button>
        );
    }

    return (
        <form
            className="col-span-2 flex flex-col gap-2 rounded-lg border border-slate-200 p-2 dark:border-slate-800"
            onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                startTransition(async () => {
                    const result = await createMediaFolderAction(
                        {status: undefined},
                        form,
                    );
                    if (result.status === 'success') {
                        addFolder(result.folder);
                        close();
                    } else if (result.status === 'error') {
                        setError(result.error);
                    }
                });
            }}
        >
            <input type="hidden" name="parent" value={parent ?? ''} />
            <input
                ref={inputRef}
                className={fieldInputClassName()}
                name="name"
                placeholder="Nazwa folderu"
                aria-label="Nazwa nowego folderu"
                required
                disabled={isPending}
                onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                        event.stopPropagation();
                        close();
                    }
                }}
            />
            {error && (
                <p className="text-xs text-rose-700 dark:text-rose-300">{error}</p>
            )}
            <div className="grid grid-cols-2 gap-2">
                <Button
                    variant="secondary"
                    size="sm"
                    disabled={isPending}
                    onClick={close}
                >
                    Anuluj
                </Button>
                <Button size="sm" type="submit" loading={isPending}>
                    Utwórz
                </Button>
            </div>
        </form>
    );
}
