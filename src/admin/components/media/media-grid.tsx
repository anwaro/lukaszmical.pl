'use client';

import React, {useMemo, useState} from 'react';

import {Button} from '@/admin/components/button/button';
import {fieldInputClassName} from '@/admin/components/form/field-input-class-name';
import {MediaBreadcrumb} from '@/admin/components/media/media-breadcrumb';
import {MediaDeleteFolderButton} from '@/admin/components/media/media-delete-folder-button';
import {MediaFileTile} from '@/admin/components/media/media-file-tile';
import {MediaFolderTile} from '@/admin/components/media/media-folder-tile';
import {
    dropTargetId,
    gridAssets,
    isEmptyFolder,
    showNewFolderTile,
} from '@/admin/components/media/media-grid-model';
import {MediaNewFolderTile} from '@/admin/components/media/media-new-folder-tile';
import {usePagination} from '@/admin/components/pagination/use-pagination';
import {
    childFolders,
    folderName,
    folderOf,
    folderPreview,
} from '@/services/media/media-path';
import {MediaAsset} from '@/types/media';

type Props = {
    assets: MediaAsset[];
    // Every folder of the library (`allFolders`), at any depth.
    folders: string[];
    mode: 'manage' | 'pick';
    // The folder being browsed (null: the root) — owned by the caller, so
    // an upload next to the grid lands in it.
    folder: string | null;
    onFolderChange: (folder: string | null) => void;
    limit?: number;
    // Pick mode: choose the file; manage mode: open its preview.
    onSelect?: (asset: MediaAsset) => void;
    // Manage mode only: dragging a tile onto a folder (or up to a
    // breadcrumb) moves it there.
    onMoveAsset?: (asset: MediaAsset, folder: string | null) => void;
    // Manage mode only: keys of the assets being moved right now — their
    // tiles show a spinner and can't be dragged again.
    movingKeys?: ReadonlySet<string>;
};

// A thumbnail grid over the media library, paginated client-side like
// `BaseTable` — the whole (cached) bucket listing is already in memory.
// Folders are browsed like a file manager, at any depth: subfolder tiles
// first, then files, with drag and drop onto a folder tile or a breadcrumb
// to move a file. In manage mode the grid ends with a "new folder" tile,
// and an empty folder can be deleted.
export function MediaGrid({
    assets,
    folders,
    mode,
    folder,
    onFolderChange,
    limit = 24,
    onSelect,
    onMoveAsset,
    movingKeys,
}: Props) {
    const [query, setQuery] = useState('');
    const [dragOver, setDragOver] = useState<string | null>(null);

    const canDrag = mode === 'manage' && Boolean(onMoveAsset);
    const canManageFolders = mode === 'manage';
    const subfolders = useMemo(
        () => (query ? [] : childFolders(folders, folder)),
        [folders, folder, query],
    );
    const filtered = useMemo(
        () => gridAssets(assets, query, folder),
        [assets, query, folder],
    );

    const {
        page,
        setPage,
        pageCount,
        pageItems: shown,
    } = usePagination(filtered, limit);
    const withNewFolder = showNewFolderTile(
        canManageFolders,
        query,
        page,
        pageCount,
    );

    const navigate = (target: string | null) => {
        onFolderChange(target);
        setPage(0);
    };

    const dropTargetProps = (target: string | null) => {
        if (!canDrag) {
            return {};
        }
        const id = dropTargetId(target);
        return {
            onDragOver: (event: React.DragEvent) => event.preventDefault(),
            onDragEnter: () => setDragOver(id),
            onDragLeave: () =>
                setDragOver((current) => (current === id ? null : current)),
            onDrop: (event: React.DragEvent) => {
                event.preventDefault();
                setDragOver(null);
                const key = event.dataTransfer.getData('text/plain');
                const asset = assets.find((item) => item.key === key);
                if (
                    asset &&
                    !movingKeys?.has(asset.key) &&
                    folderOf(asset.key) !== target
                ) {
                    onMoveAsset?.(asset, target);
                }
            },
        };
    };

    const isEmpty = filtered.length === 0 && subfolders.length === 0;

    return (
        <div>
            <input
                className={fieldInputClassName('mb-4')}
                placeholder="Szukaj po nazwie pliku…"
                value={query}
                onChange={(event) => {
                    setQuery(event.target.value);
                    setPage(0);
                }}
            />
            {!query && (folder !== null || folders.length > 0) && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <MediaBreadcrumb
                        folder={folder}
                        dragOver={dragOver}
                        onNavigate={navigate}
                        dropTargetProps={dropTargetProps}
                    />
                    {canManageFolders &&
                        folder !== null &&
                        isEmptyFolder(assets, folder) && (
                            <MediaDeleteFolderButton
                                key={folder}
                                folder={folder}
                                onDeleted={navigate}
                            />
                        )}
                </div>
            )}
            {isEmpty && (
                <p className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                    {folder === null || query
                        ? 'Nie ma jeszcze żadnych plików.'
                        : 'Ten folder jest pusty.'}
                </p>
            )}
            {(!isEmpty || withNewFolder) && (
                <div className="grid grid-cols-[repeat(auto-fill,minmax(100px,1fr))] gap-2">
                    {subfolders.map((path) => (
                        <MediaFolderTile
                            key={path}
                            name={folderName(path)}
                            {...folderPreview(assets, path)}
                            isDragOver={dragOver === path}
                            onOpen={() => navigate(path)}
                            dropTargetProps={dropTargetProps(path)}
                        />
                    ))}
                    {shown.map((asset) => (
                        <MediaFileTile
                            key={asset.key}
                            asset={asset}
                            canDrag={canDrag}
                            isMoving={Boolean(movingKeys?.has(asset.key))}
                            onOpen={(item) => onSelect?.(item)}
                        />
                    ))}
                    {withNewFolder && (
                        <MediaNewFolderTile key={folder} parent={folder} />
                    )}
                </div>
            )}
            {pageCount > 1 && (
                <div className="mt-4 flex flex-wrap gap-1">
                    {new Array(pageCount).fill(0).map((_, i) => (
                        <Button
                            key={i}
                            variant={i === page ? 'primary' : 'secondary'}
                            size="sm"
                            className="tabular-nums"
                            onClick={() => setPage(i)}
                        >
                            {i + 1}
                        </Button>
                    ))}
                </div>
            )}
        </div>
    );
}
