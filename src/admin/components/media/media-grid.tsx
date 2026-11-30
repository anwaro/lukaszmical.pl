'use client';

import React, {useMemo, useState, useSyncExternalStore} from 'react';

import {Button} from '@/admin/components/button/button';
import {fieldInputClassName} from '@/admin/components/form/field-input-class-name';
import {MediaBreadcrumb} from '@/admin/components/media/media-breadcrumb';
import {MediaDeleteFolderButton} from '@/admin/components/media/media-delete-folder-button';
import {MediaDropOverlay} from '@/admin/components/media/media-drop-overlay';
import {MediaFileTile} from '@/admin/components/media/media-file-tile';
import {MediaFolderTile} from '@/admin/components/media/media-folder-tile';
import {
    emptyGridMessage,
    gridAssets,
    isEmptyFolder,
    showBreadcrumb,
    showUploadTile,
} from '@/admin/components/media/media-grid-model';
import {MediaNewFolderButton} from '@/admin/components/media/media-new-folder-button';
import {
    readMediaSort,
    serverMediaSort,
    sortAssets,
    subscribeMediaSort,
    writeMediaSort,
} from '@/admin/components/media/media-sort-model';
import {MediaSortSelect} from '@/admin/components/media/media-sort-select';
import {MediaUploadTile} from '@/admin/components/media/media-upload-tile';
import {MediaUploadingTile} from '@/admin/components/media/media-uploading-tile';
import {useFileDrop} from '@/admin/components/media/use-file-drop';
import {useMediaUpload} from '@/admin/components/media/use-media-upload';
import {useMoveDropTargets} from '@/admin/components/media/use-move-drop-targets';
import {noticeDangerClassName} from '@/admin/components/notice-class-name';
import {usePagination} from '@/admin/components/pagination/use-pagination';
import {childFolders, folderName, folderPreview} from '@/services/media/media-path';
import {MediaAsset} from '@/types/media';

type Props = {
    assets: MediaAsset[];
    // Every folder of the library (`allFolders`), at any depth.
    folders: string[];
    mode: 'manage' | 'pick';
    // The folder being browsed (null: the root); uploads land in it.
    folder: string | null;
    onFolderChange: (folder: string | null) => void;
    limit?: number;
    // Pick mode: choose the file; manage mode: open its preview.
    onSelect?: (asset: MediaAsset) => void;
    // After each upload, besides adding it to the library (the picker
    // selects it right away).
    onUploaded?: (asset: MediaAsset) => void;
    // Manage mode only: dragging a tile onto a folder (or up to a
    // breadcrumb) moves it there.
    onMoveAsset?: (asset: MediaAsset, folder: string | null) => void;
    // Manage mode only: keys of the assets being moved right now — their
    // tiles show a spinner and can't be dragged again.
    movingKeys?: ReadonlySet<string>;
};

// A thumbnail grid over the media library, paginated client-side like
// `BaseTable` — the whole (cached) bucket listing is already in memory.
// Folders are browsed like a file manager: subfolder tiles first, then the
// sorted files, then an "add file" tile; files from the desktop can be
// dropped anywhere on it. In manage mode folders are created from the end of
// the breadcrumb, an empty one can be deleted, and a file tile dragged onto a
// folder (or a breadcrumb) moves there.
export function MediaGrid({
    assets,
    folders,
    mode,
    folder,
    onFolderChange,
    limit = 24,
    onSelect,
    onUploaded,
    onMoveAsset,
    movingKeys,
}: Props) {
    const [query, setQuery] = useState('');
    const sort = useSyncExternalStore(
        subscribeMediaSort,
        readMediaSort,
        serverMediaSort,
    );
    const canManage = mode === 'manage';
    const {uploading, errors, upload} = useMediaUpload(folder, onUploaded);
    // The picker closes on the first upload, so it takes one file at a time.
    const uploadFiles = (files: File[]) =>
        upload(canManage ? files : files.slice(0, 1));
    const {isOver, dropProps} = useFileDrop(uploadFiles);
    const {dragOver, dropTargetProps} = useMoveDropTargets({
        assets,
        enabled: canManage && Boolean(onMoveAsset),
        movingKeys,
        onMoveAsset,
    });

    const subfolders = useMemo(
        () => (query ? [] : childFolders(folders, folder)),
        [folders, folder, query],
    );
    const filtered = useMemo(
        () => sortAssets(gridAssets(assets, query, folder), sort),
        [assets, query, folder, sort],
    );
    const {
        page,
        setPage,
        pageCount,
        pageItems: shown,
    } = usePagination(filtered, limit);
    const withUploadTile = showUploadTile(query, page, pageCount);
    const isEmpty = filtered.length === 0 && subfolders.length === 0;

    const navigate = (target: string | null) => {
        onFolderChange(target);
        setPage(0);
    };

    return (
        <div className="relative" {...dropProps}>
            {isOver && <MediaDropOverlay folder={folder} />}
            <div className="mb-4 flex flex-col gap-2 sm:flex-row">
                <input
                    type="search"
                    className={fieldInputClassName()}
                    placeholder="Szukaj po nazwie pliku…"
                    value={query}
                    onChange={(event) => {
                        setQuery(event.target.value);
                        setPage(0);
                    }}
                />
                <MediaSortSelect value={sort} onChange={writeMediaSort} />
            </div>
            {showBreadcrumb(query, folder, folders.length, canManage) && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <MediaBreadcrumb
                        folder={folder}
                        dragOver={dragOver}
                        onNavigate={navigate}
                        dropTargetProps={dropTargetProps}
                        action={
                            canManage && (
                                <MediaNewFolderButton key={folder} parent={folder} />
                            )
                        }
                    />
                    {canManage &&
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
            {errors.length > 0 && (
                <p className={noticeDangerClassName('mb-4')}>{errors.join('\n')}</p>
            )}
            {isEmpty && uploading.length === 0 && (
                <p className="px-4 py-6 text-center text-slate-500 dark:text-slate-400">
                    {emptyGridMessage(folder, query)}
                </p>
            )}
            {(!isEmpty || withUploadTile || uploading.length > 0) && (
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
                            canDrag={canManage && Boolean(onMoveAsset)}
                            isMoving={Boolean(movingKeys?.has(asset.key))}
                            showFolder={query !== ''}
                            onOpen={(item) => onSelect?.(item)}
                        />
                    ))}
                    {uploading.map((item) => (
                        <MediaUploadingTile key={item.id} name={item.name} />
                    ))}
                    {withUploadTile && (
                        <MediaUploadTile
                            multiple={canManage}
                            onFiles={uploadFiles}
                        />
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
