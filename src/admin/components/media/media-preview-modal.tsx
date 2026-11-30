'use client';

import React, {useEffect, useState} from 'react';

import Image from 'next/image';

import {Modal} from '@/admin/components/modal/modal';
import {MediaPreviewActions} from '@/admin/components/media/media-preview-actions';
import {MediaPreviewDetails} from '@/admin/components/media/media-preview-details';
import {
    loadImageDimensions,
    MediaDimensions,
    MediaPreviewPanel,
} from '@/admin/components/media/media-preview-model';
import {MediaAsset} from '@/types/media';

type Props = {
    asset: MediaAsset;
    folders: string[];
    onClose: () => void;
    // After a move the preview follows the file to its new key.
    onMoved: (asset: MediaAsset) => void;
};

// A file opened from the library: the image on a checkerboard (so
// transparency shows), details and actions in the side panel. Mount it
// keyed by the asset's key so a moved file starts from fresh state.
export function MediaPreviewModal({asset, folders, onClose, onMoved}: Props) {
    const [panel, setPanel] = useState<MediaPreviewPanel>('details');
    const [dimensions, setDimensions] = useState<MediaDimensions | null>(null);

    useEffect(() => {
        let active = true;
        loadImageDimensions(asset.url).then(
            (value) => active && setDimensions(value),
            () => undefined,
        );
        return () => {
            active = false;
        };
    }, [asset.url]);

    return (
        <Modal open onClose={onClose} title={asset.key} size="lg">
            <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_17rem]">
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
                <div className="flex min-w-0 flex-col gap-4">
                    <MediaPreviewDetails asset={asset} dimensions={dimensions} />
                    <MediaPreviewActions
                        asset={asset}
                        folders={folders}
                        panel={panel}
                        onPanel={setPanel}
                        onMoved={onMoved}
                        onDeleted={onClose}
                    />
                </div>
            </div>
        </Modal>
    );
}
