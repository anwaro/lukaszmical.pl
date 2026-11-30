import React from 'react';

import Image from 'next/image';

import {MediaFileIcon} from '@/admin/components/media/media-file-icon';
import {
    mediaFileKind,
    mediaPreviewKind,
} from '@/admin/components/media/media-file-kind';
import {MediaAsset} from '@/types/media';

type Props = {
    asset: MediaAsset;
};

// The big panel in the preview modal: the file itself for a kind that can
// be shown inline, otherwise its kind icon.
export function MediaPreviewStage({asset}: Props) {
    switch (mediaPreviewKind(asset)) {
        case 'image':
            return (
                <div className="grid min-h-56 place-items-center rounded-xl bg-slate-100 bg-[conic-gradient(var(--color-slate-200)_25%,transparent_0_50%,var(--color-slate-200)_0_75%,transparent_0)] bg-size-[16px_16px] p-4 md:min-h-96 dark:bg-slate-950 dark:bg-[conic-gradient(var(--color-slate-900)_25%,transparent_0_50%,var(--color-slate-900)_0_75%,transparent_0)]">
                    <Image
                        src={asset.url}
                        alt=""
                        width={640}
                        height={640}
                        className="max-h-[60vh] w-auto max-w-full object-contain"
                        unoptimized={asset.key.endsWith('.svg')}
                    />
                </div>
            );
        case 'video':
            return (
                <div className="grid min-h-56 place-items-center rounded-xl bg-slate-950 p-4 md:min-h-96">
                    {/* eslint-disable-next-line jsx-a11y/media-has-caption -- library assets carry no caption file */}
                    <video
                        src={asset.url}
                        controls
                        className="max-h-[60vh] w-auto max-w-full"
                    />
                </div>
            );
        case 'audio':
            return (
                <div className="flex min-h-56 flex-col items-center justify-center gap-4 rounded-xl bg-slate-50 p-4 md:min-h-96 dark:bg-slate-950">
                    <MediaFileIcon
                        asset={asset}
                        className="size-28 rounded-2xl"
                        iconSize="lg"
                    />
                    {/* eslint-disable-next-line jsx-a11y/media-has-caption -- library assets carry no caption file */}
                    <audio src={asset.url} controls className="w-full max-w-sm" />
                </div>
            );
        case 'other':
            return (
                <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-xl bg-slate-50 p-4 md:min-h-96 dark:bg-slate-950">
                    <MediaFileIcon
                        asset={asset}
                        className="size-28 rounded-2xl"
                        iconSize="lg"
                    />
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        {mediaFileKind(asset).label} — bez podglądu
                    </p>
                </div>
            );
    }
}
