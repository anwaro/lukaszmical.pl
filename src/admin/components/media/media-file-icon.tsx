import React from 'react';

import {clsx} from 'clsx';

import {
    fileExtension,
    mediaFileKind,
} from '@/admin/components/media/media-file-kind';
import {MediaAsset} from '@/types/media';

type Props = {
    asset: MediaAsset;
    // Sizing and rounding of the plate — matches the <Image> it stands in for.
    className: string;
    iconSize?: 'sm' | 'lg';
};

// Stands in for the thumbnail of a file that isn't an image: a colour-coded
// plate with an icon for its kind and its extension in the corner.
export function MediaFileIcon({asset, className, iconSize = 'sm'}: Props) {
    const kind = mediaFileKind(asset);
    const Icon = kind.icon;
    const extension = fileExtension(asset.key);

    return (
        <span
            className={clsx(
                'relative flex items-center justify-center overflow-hidden',
                kind.plateClassName,
                className,
            )}
        >
            <Icon
                className={clsx(
                    iconSize === 'lg' ? 'size-8' : 'size-7',
                    kind.iconClassName,
                )}
                strokeWidth={1.5}
                aria-hidden
            />
            {extension && (
                <span
                    className={clsx(
                        'absolute right-1 bottom-1 rounded border px-1 py-0.5 font-mono text-[9px] font-semibold tracking-wide uppercase',
                        kind.badgeClassName,
                    )}
                >
                    {extension}
                </span>
            )}
        </span>
    );
}
