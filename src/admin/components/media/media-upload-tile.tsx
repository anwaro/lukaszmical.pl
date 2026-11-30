import React from 'react';

import {ImagePlus} from 'lucide-react';

import {mediaUploadTileClassName} from '@/admin/components/media/media-grid-model';
import {MEDIA_ACCEPT} from '@/admin/components/media/use-media-upload';

type Props = {
    multiple: boolean;
    onFiles: (files: File[]) => void;
};

// The last tile of the grid: opens the file dialog (files can also be
// dropped anywhere on the grid).
export function MediaUploadTile({multiple, onFiles}: Props) {
    return (
        <label className={mediaUploadTileClassName()}>
            <ImagePlus className="size-7" strokeWidth={1.4} aria-hidden />
            Dodaj plik
            <span className="text-[11px] font-normal">lub upuść tutaj</span>
            <input
                type="file"
                multiple={multiple}
                accept={MEDIA_ACCEPT}
                className="sr-only"
                onChange={(event) => {
                    const files = Array.from(event.currentTarget.files ?? []);
                    event.currentTarget.value = '';
                    if (files.length > 0) {
                        onFiles(files);
                    }
                }}
            />
        </label>
    );
}
