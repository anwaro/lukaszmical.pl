'use client';

import React, {useMemo, useState} from 'react';

import {usePathname, useSearchParams} from 'next/navigation';

import {moveMediaAction} from '@/admin/actions/move-media-action';
import {MediaGrid} from '@/admin/components/media/media-grid';
import {MediaPreviewModal} from '@/admin/components/media/media-preview-modal';
import {noticeDangerClassName} from '@/admin/components/notice-class-name';
import {useMediaLibrary} from '@/admin/media/media-library-provider';
import {allFolders} from '@/services/media/media-path';
import {MediaAsset} from '@/types/media';

import {
    findAsset,
    MediaLibraryLocation,
    mediaLocationHref,
    readMediaLocation,
    withMovingKey,
    withoutMovingKey,
} from './media-library-view-model';

export function MediaLibraryView() {
    const {assets, folders: keptFolders, replaceAsset} = useMediaLibrary();
    const folders = useMemo(
        () => allFolders(assets, keptFolders),
        [assets, keptFolders],
    );
    // The browsed folder and the previewed file live in the URL, so a refresh
    // keeps them; Next syncs `useSearchParams` with the native history API.
    const pathname = usePathname();
    const {folder, file} = readMediaLocation(useSearchParams());
    const selected = useMemo(() => findAsset(assets, file), [assets, file]);
    const go = (location: MediaLibraryLocation, replace = false) => {
        const href = mediaLocationHref(pathname, location);
        if (replace) {
            window.history.replaceState(null, '', href);
        } else {
            window.history.pushState(null, '', href);
        }
    };
    // A failed drag-and-drop move; the preview reports its own errors.
    const [notice, setNotice] = useState<string | null>(null);
    const [movingKeys, setMovingKeys] = useState<ReadonlySet<string>>(new Set());

    // Dragging a tile onto a folder (or the back-to-root breadcrumb) moves
    // it there directly — the preview's move form is for picking one by hand.
    const onMoveAsset = async (asset: MediaAsset, folder: string | null) => {
        const form = new FormData();
        form.append('key', asset.key);
        form.append('url', asset.url);
        form.append('size', String(asset.size));
        form.append('contentType', asset.contentType ?? '');
        form.append('folder', folder ?? '');
        setMovingKeys((keys) => withMovingKey(keys, asset.key));
        const result = await moveMediaAction({status: undefined}, form).finally(() =>
            setMovingKeys((keys) => withoutMovingKey(keys, asset.key)),
        );
        if (result.status === 'success') {
            setNotice(null);
            replaceAsset(result.previousKey, result.asset);
        } else if (result.status === 'error') {
            setNotice(result.error);
        }
    };

    return (
        <div>
            {notice && <p className={noticeDangerClassName('mb-4')}>{notice}</p>}
            <MediaGrid
                assets={assets}
                folders={folders}
                mode="manage"
                folder={folder}
                onFolderChange={(target) => go({folder: target, file: null})}
                onMoveAsset={onMoveAsset}
                movingKeys={movingKeys}
                onSelect={(asset) => go({folder, file: asset.key})}
            />
            {selected && (
                <MediaPreviewModal
                    key={selected.key}
                    asset={selected}
                    folders={folders}
                    onClose={() => go({folder, file: null})}
                    onMoved={(asset) => go({folder, file: asset.key}, true)}
                />
            )}
        </div>
    );
}
