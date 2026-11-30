'use client';

import React from 'react';

import {Download, FolderInput, Trash2} from 'lucide-react';

import {Button} from '@/admin/components/button/button';
import {MediaCopyUrlButton} from '@/admin/components/media/media-copy-url-button';
import {MediaDeleteConfirm} from '@/admin/components/media/media-delete-confirm';
import {isImageAsset} from '@/admin/components/media/media-file-kind';
import {MediaMoveForm} from '@/admin/components/media/media-move-form';
import {MediaPreviewPanel} from '@/admin/components/media/media-preview-model';
import {MediaAsset} from '@/types/media';

type Props = {
    asset: MediaAsset;
    folders: string[];
    panel: MediaPreviewPanel;
    onPanel: (panel: MediaPreviewPanel) => void;
    onMoved: (asset: MediaAsset) => void;
    onDeleted: () => void;
};

// Copy URL always; move and delete unfold inline in place of their buttons.
export function MediaPreviewActions({
    asset,
    folders,
    panel,
    onPanel,
    onMoved,
    onDeleted,
}: Props) {
    return (
        <div className="mt-auto flex flex-col gap-2">
            <MediaCopyUrlButton url={asset.url} />
            {!isImageAsset(asset) && (
                <Button
                    variant="secondary"
                    icon={Download}
                    href={asset.url}
                    target="_blank"
                >
                    Pobierz plik
                </Button>
            )}
            {panel === 'details' && (
                <div className="grid grid-cols-2 gap-2">
                    <Button
                        variant="secondary"
                        icon={FolderInput}
                        onClick={() => onPanel('move')}
                    >
                        Przenieś
                    </Button>
                    <Button
                        variant="secondary"
                        icon={Trash2}
                        className="text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                        onClick={() => onPanel('delete')}
                    >
                        Usuń
                    </Button>
                </div>
            )}
            {panel === 'move' && (
                <MediaMoveForm
                    asset={asset}
                    folders={folders}
                    onCancel={() => onPanel('details')}
                    onMoved={onMoved}
                />
            )}
            {panel === 'delete' && (
                <MediaDeleteConfirm
                    asset={asset}
                    onCancel={() => onPanel('details')}
                    onDeleted={onDeleted}
                />
            )}
        </div>
    );
}
