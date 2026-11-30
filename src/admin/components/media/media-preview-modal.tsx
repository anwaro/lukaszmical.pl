'use client';

import React, {useEffect, useState} from 'react';

import {Modal} from '@/admin/components/modal/modal';
import {isImageAsset} from '@/admin/components/media/media-file-kind';
import {MediaPreviewActions} from '@/admin/components/media/media-preview-actions';
import {MediaPreviewDetails} from '@/admin/components/media/media-preview-details';
import {MediaPreviewStage} from '@/admin/components/media/media-preview-stage';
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
        if (!isImageAsset(asset)) {
            return;
        }
        let active = true;
        loadImageDimensions(asset.url).then(
            (value) => active && setDimensions(value),
            () => undefined,
        );
        return () => {
            active = false;
        };
    }, [asset]);

    return (
        <Modal open onClose={onClose} title={asset.key} size="lg">
            <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_17rem]">
                <MediaPreviewStage asset={asset} />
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
