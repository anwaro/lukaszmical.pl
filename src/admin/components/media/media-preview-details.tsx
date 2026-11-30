import React from 'react';

import {Folder, House} from 'lucide-react';

import {
    MediaDimensions,
    mediaDetails,
    mediaFolderLabel,
} from '@/admin/components/media/media-preview-model';
import {folderOf} from '@/services/media/media-path';
import {MediaAsset} from '@/types/media';

type Props = {
    asset: MediaAsset;
    dimensions: MediaDimensions | null;
};

export function MediaPreviewDetails({asset, dimensions}: Props) {
    const FolderIcon = folderOf(asset.key) ? Folder : House;

    return (
        <>
            <p className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                <FolderIcon
                    className="size-4 shrink-0"
                    strokeWidth={1.8}
                    aria-hidden
                />
                {mediaFolderLabel(asset)}
            </p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
                {mediaDetails(asset, dimensions).map(({label, value}) => (
                    <React.Fragment key={label}>
                        <dt className="text-slate-500 dark:text-slate-400">
                            {label}
                        </dt>
                        <dd className="text-right text-slate-700 tabular-nums dark:text-slate-200">
                            {value}
                        </dd>
                    </React.Fragment>
                ))}
            </dl>
            <p className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 font-mono text-xs break-all text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                {asset.url}
            </p>
        </>
    );
}
