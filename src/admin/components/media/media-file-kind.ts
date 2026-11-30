import {Archive, Box, File, FileText, LucideIcon, Music, Video} from 'lucide-react';

import {baseName} from '@/services/media/media-path';
import {MediaAsset} from '@/types/media';

// How a non-image file is told apart in the grid, the folder mosaic and the
// preview: an icon plate plus an extension badge, colour-coded by kind.
export type MediaFileKind = {
    icon: LucideIcon;
    label: string;
    plateClassName: string;
    iconClassName: string;
    badgeClassName: string;
};

const MODEL_KIND: MediaFileKind = {
    icon: Box,
    label: 'Model 3D',
    plateClassName: 'bg-indigo-50 dark:bg-indigo-500/10',
    iconClassName: 'text-indigo-500 dark:text-indigo-300',
    badgeClassName:
        'border-indigo-200 bg-white text-indigo-600 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300',
};

const AUDIO_KIND: MediaFileKind = {
    icon: Music,
    label: 'Audio',
    plateClassName: 'bg-violet-50 dark:bg-violet-500/10',
    iconClassName: 'text-violet-500 dark:text-violet-300',
    badgeClassName:
        'border-violet-200 bg-white text-violet-600 dark:border-violet-800 dark:bg-slate-900 dark:text-violet-300',
};

const VIDEO_KIND: MediaFileKind = {
    icon: Video,
    label: 'Wideo',
    plateClassName: 'bg-orange-50 dark:bg-orange-500/10',
    iconClassName: 'text-orange-500 dark:text-orange-300',
    badgeClassName:
        'border-orange-200 bg-white text-orange-600 dark:border-orange-800 dark:bg-slate-900 dark:text-orange-300',
};

const DOCUMENT_KIND: MediaFileKind = {
    icon: FileText,
    label: 'Dokument',
    plateClassName: 'bg-rose-50 dark:bg-rose-500/10',
    iconClassName: 'text-rose-500 dark:text-rose-300',
    badgeClassName:
        'border-rose-200 bg-white text-rose-600 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-300',
};

const ARCHIVE_KIND: MediaFileKind = {
    icon: Archive,
    label: 'Archiwum',
    plateClassName: 'bg-amber-50 dark:bg-amber-500/10',
    iconClassName: 'text-amber-500 dark:text-amber-300',
    badgeClassName:
        'border-amber-200 bg-white text-amber-600 dark:border-amber-800 dark:bg-slate-900 dark:text-amber-300',
};

const OTHER_KIND: MediaFileKind = {
    icon: File,
    label: 'Plik',
    plateClassName: 'bg-slate-100 dark:bg-slate-800/60',
    iconClassName: 'text-slate-400 dark:text-slate-500',
    badgeClassName:
        'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400',
};

// What the uploader accepts — R2's object listing doesn't return a content
// type, so once an asset is listed instead of just uploaded, this is the
// only way left to tell an image apart from everything else.
const IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg']);
const VIDEO_EXTENSIONS = new Set(['mp4', 'webm', 'mov']);
const AUDIO_EXTENSIONS = new Set(['mp3', 'wav', 'ogg']);

const KIND_BY_EXTENSION: Record<string, MediaFileKind> = {
    obj: MODEL_KIND,
    fbx: MODEL_KIND,
    glb: MODEL_KIND,
    gltf: MODEL_KIND,
    stl: MODEL_KIND,
    mp3: AUDIO_KIND,
    wav: AUDIO_KIND,
    ogg: AUDIO_KIND,
    mp4: VIDEO_KIND,
    webm: VIDEO_KIND,
    mov: VIDEO_KIND,
    pdf: DOCUMENT_KIND,
    doc: DOCUMENT_KIND,
    docx: DOCUMENT_KIND,
    zip: ARCHIVE_KIND,
    rar: ARCHIVE_KIND,
    '7z': ARCHIVE_KIND,
};

export function fileExtension(key: string): string {
    const name = baseName(key);
    const index = name.lastIndexOf('.');
    return index === -1 ? '' : name.slice(index + 1).toLowerCase();
}

export function isImageAsset(asset: MediaAsset): boolean {
    if (asset.contentType) {
        return asset.contentType.startsWith('image/');
    }
    return IMAGE_EXTENSIONS.has(fileExtension(asset.key));
}

export function isVideoAsset(asset: MediaAsset): boolean {
    if (asset.contentType) {
        return asset.contentType.startsWith('video/');
    }
    return VIDEO_EXTENSIONS.has(fileExtension(asset.key));
}

export function isAudioAsset(asset: MediaAsset): boolean {
    if (asset.contentType) {
        return asset.contentType.startsWith('audio/');
    }
    return AUDIO_EXTENSIONS.has(fileExtension(asset.key));
}

// What the preview panel can actually show for the file, in one call —
// keeps the modal from chaining the three isXAsset checks itself.
export type MediaPreviewKind = 'image' | 'video' | 'audio' | 'other';

export function mediaPreviewKind(asset: MediaAsset): MediaPreviewKind {
    if (isImageAsset(asset)) {
        return 'image';
    }
    if (isVideoAsset(asset)) {
        return 'video';
    }
    if (isAudioAsset(asset)) {
        return 'audio';
    }
    return 'other';
}

export function mediaFileKind(asset: MediaAsset): MediaFileKind {
    return KIND_BY_EXTENSION[fileExtension(asset.key)] ?? OTHER_KIND;
}
