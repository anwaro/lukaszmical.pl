'use client';

import React, {useEffect, useRef, useState, useTransition} from 'react';

import {FolderPlus} from 'lucide-react';

import {createMediaFolderAction} from '@/admin/actions/create-media-folder-action';
import {Button} from '@/admin/components/button/button';
import {fieldInputClassName} from '@/admin/components/form/field-input-class-name';
import {useMediaLibrary} from '@/admin/media/media-library-provider';

type Props = {
    // The folder being browsed — the new one is created inside it.
    parent: string | null;
};

// Above the search: click, type a name, Enter (Escape cancels). The folder
// is kept by an empty marker object until it's deleted.
export function MediaNewFolderButton({parent}: Props) {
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
            <Button
                variant="secondary"
                size="sm"
                icon={FolderPlus}
                onClick={() => setEditing(true)}
            >
                Nowy folder
            </Button>
        );
    }

    return (
        <form
            className="flex flex-wrap items-center gap-2"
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
                className={fieldInputClassName('w-56')}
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
            {error && (
                <span className="text-xs text-rose-700 dark:text-rose-300">
                    {error}
                </span>
            )}
        </form>
    );
}
