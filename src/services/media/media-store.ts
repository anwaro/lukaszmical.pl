import {unstable_cache} from 'next/cache';

import {MediaService} from '@/services/media/media-service';
import {MediaLibrary} from '@/types/media';

// Cache tag for the media library; the upload/delete actions expire it.
// Safe to cache aggressively: only this admin's own actions touch the bucket.
export const MEDIA_TAG = 'media-library';

// Kept on `unstable_cache` rather than `use cache`: it's read from the fully
// dynamic (logged-in) admin layout on every request, and a `use cache`
// function there gets eagerly warmed at build time — making the build
// depend on R2 being reachable for no benefit, since this route is never
// prerendered anyway.
const getCachedMediaLibrary = unstable_cache(
    () => new MediaService().list(),
    ['media-library'],
    {tags: [MEDIA_TAG]},
);

export async function getMediaLibrary(): Promise<MediaLibrary> {
    return getCachedMediaLibrary();
}
