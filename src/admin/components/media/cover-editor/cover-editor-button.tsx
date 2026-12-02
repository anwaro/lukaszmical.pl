'use client';

import React, {useState} from 'react';

import {Wand2} from 'lucide-react';

import {Button} from '@/admin/components/button/button';
import {CoverEditorModal} from '@/admin/components/media/cover-editor/cover-editor-modal';
import {CoverSize} from '@/admin/components/media/cover-editor/cover-editor-modal-model';
import {MediaPickerModal} from '@/admin/components/media/media-picker-modal';

type Props = {
    size: CoverSize;
    // What's being created — shown on the button and as the editor's title.
    label: string;
    onCreated: (url: string) => void;
};

// Picks a photo from the media library, then opens the cropper/overlay
// editor for it; the result is uploaded as a new media asset and handed
// back by its url.
export function CoverEditorButton({size, label, onCreated}: Props) {
    const [sourceUrl, setSourceUrl] = useState<string | null>(null);
    // Remounts the editor fresh (crop/overlay reset) for every newly picked
    // photo, including picking the same one again after a cancel.
    const [sourceId, setSourceId] = useState(0);
    const [picking, setPicking] = useState(false);
    const [editing, setEditing] = useState(false);

    return (
        <>
            <Button
                type="button"
                variant="secondary"
                size="sm"
                icon={Wand2}
                onClick={() => setPicking(true)}
            >
                {label}
            </Button>
            <MediaPickerModal
                open={picking}
                onClose={() => setPicking(false)}
                onSelect={(asset) => {
                    setSourceUrl(asset.url);
                    setSourceId((current) => current + 1);
                    setEditing(true);
                }}
            />
            <CoverEditorModal
                key={sourceId}
                open={editing}
                sourceUrl={sourceUrl}
                size={size}
                title={label}
                onClose={() => setEditing(false)}
                onCreated={onCreated}
            />
        </>
    );
}
