'use client';

import React, {useState} from 'react';

import {dropTargetId} from '@/admin/components/media/media-grid-model';
import {isFileDrag} from '@/admin/components/media/use-file-drop';
import {folderOf} from '@/services/media/media-path';
import {MediaAsset} from '@/types/media';

type Options = {
    assets: MediaAsset[];
    enabled: boolean;
    movingKeys?: ReadonlySet<string>;
    onMoveAsset?: (asset: MediaAsset, folder: string | null) => void;
};

// Folder tiles and breadcrumbs as drop targets for a file tile dragged
// within the grid: dropping it there moves the file. Files dragged in from
// the desktop pass through to the grid's own drop zone (an upload).
export function useMoveDropTargets({
    assets,
    enabled,
    movingKeys,
    onMoveAsset,
}: Options) {
    const [dragOver, setDragOver] = useState<string | null>(null);

    const dropTargetProps = (target: string | null) => {
        if (!enabled) {
            return {};
        }
        const id = dropTargetId(target);
        return {
            onDragOver: (event: React.DragEvent) => {
                if (!isFileDrag(event)) {
                    event.preventDefault();
                }
            },
            onDragEnter: (event: React.DragEvent) => {
                if (!isFileDrag(event)) {
                    setDragOver(id);
                }
            },
            onDragLeave: () =>
                setDragOver((current) => (current === id ? null : current)),
            onDrop: (event: React.DragEvent) => {
                if (isFileDrag(event)) {
                    return;
                }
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

    return {dragOver, dropTargetProps};
}
