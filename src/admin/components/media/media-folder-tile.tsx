import React, {DOMAttributes} from 'react';

import Image from 'next/image';
import {Folder} from 'lucide-react';

import {mediaFolderTileClassName} from '@/admin/components/media/media-folder-tile-model';
import {MediaAsset} from '@/types/media';

type Props = {
    name: string;
    // Up to four of the folder's newest assets, shown as a 2×2 mosaic;
    // with none, the tile falls back to a plain folder icon.
    previews: MediaAsset[];
    isDragOver: boolean;
    onOpen: () => void;
    dropTargetProps: DOMAttributes<HTMLButtonElement>;
};

export function MediaFolderTile({
    name,
    previews,
    isDragOver,
    onOpen,
    dropTargetProps,
}: Props) {
    return (
        <button
            type="button"
            className={mediaFolderTileClassName(isDragOver)}
            onClick={onOpen}
            {...dropTargetProps}
        >
            {previews.length > 0 ? (
                <div className="grid h-20 w-full grid-cols-2 grid-rows-2 gap-0.5 overflow-hidden rounded-lg">
                    {previews.map((asset) => (
                        <Image
                            key={asset.key}
                            src={asset.url}
                            alt=""
                            width={60}
                            height={45}
                            className="pointer-events-none size-full object-cover"
                            unoptimized={asset.key.endsWith('.svg')}
                        />
                    ))}
                </div>
            ) : (
                <Folder
                    className="h-20 w-full shrink-0 text-slate-400 dark:text-slate-500"
                    strokeWidth={1}
                    aria-hidden
                />
            )}
            <span className="mt-1 w-full truncate text-xs font-medium text-slate-600 dark:text-slate-300">
                {name}
            </span>
        </button>
    );
}
