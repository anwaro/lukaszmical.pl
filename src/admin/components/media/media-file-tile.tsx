import React from 'react';

import Image from 'next/image';
import {LoaderCircle} from 'lucide-react';

import {isImageAsset} from '@/admin/components/media/media-file-kind';
import {MediaFileIcon} from '@/admin/components/media/media-file-icon';
import {mediaFileTileClassName} from '@/admin/components/media/media-file-tile-model';
import {fileFolderLabel} from '@/admin/components/media/media-grid-model';
import {baseName} from '@/services/media/media-path';
import {MediaAsset} from '@/types/media';

type Props = {
    asset: MediaAsset;
    // Manage mode: drag the tile onto a folder to move the file there.
    canDrag: boolean;
    // Being moved by drag and drop: a spinner, and no second drag.
    isMoving: boolean;
    // Search results come from every folder — say which one under the name.
    showFolder: boolean;
    onOpen: (asset: MediaAsset) => void;
};

// One file in the grid — clicking it opens the preview (manage) or picks
// the file (pick); the actions live in the preview, not on the tile.
export function MediaFileTile({
    asset,
    canDrag,
    isMoving,
    showFolder,
    onOpen,
}: Props) {
    return (
        <button
            type="button"
            draggable={canDrag && !isMoving}
            aria-busy={isMoving || undefined}
            onDragStart={(event) => {
                event.dataTransfer.setData('text/plain', asset.key);
                event.dataTransfer.effectAllowed = 'move';
            }}
            className={mediaFileTileClassName(canDrag, isMoving)}
            onClick={() => onOpen(asset)}
        >
            <span className="relative block">
                {isImageAsset(asset) ? (
                    <Image
                        src={asset.url}
                        alt=""
                        width={120}
                        height={90}
                        className="pointer-events-none h-20 w-full rounded-lg object-cover"
                        unoptimized={asset.key.endsWith('.svg')}
                    />
                ) : (
                    <MediaFileIcon
                        asset={asset}
                        className="h-20 w-full rounded-lg"
                    />
                )}
                {isMoving && (
                    <span className="absolute inset-0 flex items-center justify-center rounded-lg bg-white/60 dark:bg-slate-900/60">
                        <LoaderCircle
                            className="size-6 animate-spin text-slate-600 dark:text-slate-300"
                            strokeWidth={1.8}
                            aria-label="Przenoszenie…"
                        />
                    </span>
                )}
            </span>
            <span
                className="mt-1 truncate text-xs font-medium text-slate-500 dark:text-slate-400"
                title={asset.key}
            >
                {baseName(asset.key)}
            </span>
            {showFolder && (
                <span className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {fileFolderLabel(asset.key)}
                </span>
            )}
        </button>
    );
}
