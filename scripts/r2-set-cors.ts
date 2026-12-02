// One-off: lets the browser load a media-library image into a canvas (the
// cover editor's crop/overlay export) without the canvas being tainted by
// cross-origin pixels — the bucket's public domain sends no CORS headers by
// default, so reading one back out via toBlob()/getImageData() would fail.
//
// Usage:
//   pnpm r2:set-cors

import {R2Client} from '@/services/r2/r2-client';

const ALLOWED_ORIGINS = ['https://lukaszmical.pl', 'http://localhost:3000'];

async function main() {
    await new R2Client().putCors(ALLOWED_ORIGINS);
    console.log('R2 CORS policy applied for:', ALLOWED_ORIGINS.join(', '));
}

main();
