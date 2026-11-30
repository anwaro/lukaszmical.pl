'use client';

import React, {useMemo, useState} from 'react';

import {Modal} from '@/admin/components/modal/modal';
import {MediaGrid} from '@/admin/components/media/media-grid';
import {MediaUploadButton} from '@/admin/components/media/media-upload-button';
import {useMediaLibrary} from '@/admin/media/media-library-provider';
import {allFolders} from '@/services/media/media-path';
import {MediaAsset} from '@/types/media';

type Props = {
    open: boolean;
    onClose: () => void;
    onSelect: (asset: MediaAsset) => void;
};

// A gallery of the whole media library: pick an existing asset, or upload a
// new one into the folder being browsed — it's selected and the modal
// closes as soon as it's ready.
export function MediaPickerModal({open, onClose, onSelect}: Props) {
    const {assets, folders: keptFolders} = useMediaLibrary();
    const folders = useMemo(
        () => allFolders(assets, keptFolders),
        [assets, keptFolders],
    );
    const [folder, setFolder] = useState<string | null>(null);

    const select = (asset: MediaAsset) => {
        onSelect(asset);
        onClose();
    };

    return (
        <Modal open={open} onClose={onClose} title="Biblioteka mediów" size="lg">
            <MediaUploadButton
                className="mb-4"
                folder={folder}
                onUploaded={select}
            />
            <MediaGrid
                assets={assets}
                folders={folders}
                mode="pick"
                folder={folder}
                onFolderChange={setFolder}
                onSelect={select}
            />
        </Modal>
    );
}
