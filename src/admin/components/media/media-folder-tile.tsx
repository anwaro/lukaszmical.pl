import React, {DOMAttributes} from 'react';

import Image from 'next/image';
import {Folder} from 'lucide-react';

import {MediaFileIcon} from '@/admin/components/media/media-file-icon';
import {isImageAsset} from '@/admin/components/media/media-file-kind';
import {
    folderHiddenCount,
    folderMosaicClassName,
    folderMosaicItemClassName,
    mediaFolderTileClassName,
} from '@/admin/components/media/media-folder-tile-model';
import {MediaAsset} from '@/types/media';

type Props = {
    name: string;
    // The folder's newest assets, laid out to fill the thumbnail; with
    // none, the tile falls back to a plain folder icon.
    previews: MediaAsset[];
    // Every asset in the folder — the rest shows as a "+N" counter.
    total: number;
    isDragOver: boolean;
    onOpen: () => void;
    dropTargetProps: DOMAttributes<HTMLButtonElement>;
};

export function MediaFolderTile({
    name,
    previews,
    total,
    isDragOver,
    onOpen,
    dropTargetProps,
}: Props) {
    const hidden = folderHiddenCount(total);

    return (
        <button
            type="button"
            className={mediaFolderTileClassName(isDragOver)}
            onClick={onOpen}
            {...dropTargetProps}
        >
            {previews.length > 0 ? (
                <div className={folderMosaicClassName(previews.length)}>
                    {previews.map((asset, index) =>
                        isImageAsset(asset) ? (
                            <Image
                                key={asset.key}
                                src={asset.url}
                                alt=""
                                width={120}
                                height={90}
                                className={folderMosaicItemClassName(
                                    previews.length,
                                    index,
                                )}
                                unoptimized={asset.key.endsWith('.svg')}
                            />
                        ) : (
                            <MediaFileIcon
                                key={asset.key}
                                asset={asset}
                                className={folderMosaicItemClassName(
                                    previews.length,
                                    index,
                                )}
                            />
                        ),
                    )}
                    {hidden > 0 && (
                        <span className="pointer-events-none absolute right-0 bottom-0 grid size-[calc(50%-1px)] place-items-center bg-slate-950/60 text-sm font-semibold text-white tabular-nums">
                            +{hidden}
                        </span>
                    )}
                </div>
            ) : (
                <Folder
                    className="h-20 w-full shrink-0 text-slate-400 dark:text-slate-500"
                    strokeWidth={1}
                    aria-hidden
                />
            )}
            <span className="mt-1 flex w-full min-w-0 items-center justify-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                <Folder
                    className="size-3.5 shrink-0 text-slate-400 dark:text-slate-500"
                    strokeWidth={1.8}
                    aria-hidden
                />
                <span className="truncate">{name}</span>
            </span>
        </button>
    );
}
