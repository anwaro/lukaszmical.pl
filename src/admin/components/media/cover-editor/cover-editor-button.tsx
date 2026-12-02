'use client';

import React, {useRef, useState} from 'react';

import {Wand2} from 'lucide-react';

import {Button} from '@/admin/components/button/button';
import {CoverEditorModal} from '@/admin/components/media/cover-editor/cover-editor-modal';
import {MEDIA_ACCEPT} from '@/admin/components/media/use-media-upload';

type Props = {
    onCreated: (url: string) => void;
};

// Picks a local photo, then opens the cropper/overlay editor for it; the
// result is uploaded as a new media asset and handed back by its url.
export function CoverEditorButton({onCreated}: Props) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [file, setFile] = useState<File | null>(null);
    // Remounts the editor fresh (crop/overlay reset) for every newly picked
    // file, including picking the same filename again after a cancel.
    const [fileId, setFileId] = useState(0);
    const [open, setOpen] = useState(false);

    return (
        <>
            <input
                ref={inputRef}
                type="file"
                accept={MEDIA_ACCEPT}
                className="hidden"
                onChange={(event) => {
                    const picked = event.target.files?.[0] ?? null;
                    event.target.value = '';
                    if (picked) {
                        setFile(picked);
                        setFileId((current) => current + 1);
                        setOpen(true);
                    }
                }}
            />
            <Button
                type="button"
                variant="secondary"
                size="sm"
                icon={Wand2}
                onClick={() => inputRef.current?.click()}
            >
                Utwórz okładkę z tekstury
            </Button>
            <CoverEditorModal
                key={fileId}
                open={open}
                file={file}
                onClose={() => setOpen(false)}
                onCreated={onCreated}
            />
        </>
    );
}
