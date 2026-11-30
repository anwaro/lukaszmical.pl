// Uploads the heavy media of the legacy projects to R2. next.config.mjs
// proxies their old public URLs to the bucket, so the files are no longer in
// the repository. They are read from git history, so this runs from any
// checkout, also after the files were deleted.
//
// Usage:
//   pnpm assets:upload-legacy                 # read from origin/master
//   pnpm assets:upload-legacy -- --ref=<git ref>

import {execFileSync} from 'child_process';

import {R2Client} from '@/services/r2/r2-client';

const files: Array<[path: string, contentType: string]> = [
    ['projects/mp3player/songs/audio_3118cb3f2a.mp3', 'audio/mpeg'],
    ['projects/mp3player/songs/audio_7bfb8d2ab0.mp3', 'audio/mpeg'],
    ['projects/mp3player/songs/audio_9311bc02e5.mp3', 'audio/mpeg'],
    ['projects/mp3player/songs/audio_e649bbdf58.mp3', 'audio/mpeg'],
    ['projects/car3d/image/gtr_1.obj', 'text/plain'],
    ['projects/car3d/image/UV_Grid_Sm.jpg', 'image/jpeg'],
];

const refArg = process.argv.find((arg) => arg.startsWith('--ref='));
const ref = refArg ? refArg.slice('--ref='.length) : 'origin/master';

const readFromGit = (path: string) =>
    execFileSync('git', ['show', `${ref}:public/${path}`], {
        maxBuffer: 64 * 1024 * 1024,
    });

const main = async () => {
    const r2 = new R2Client();
    for (const [path, contentType] of files) {
        const body = readFromGit(path);
        await r2.upload(path, body, contentType);
        console.log(`${path} (${(body.length / 1e6).toFixed(1)} MB)`);
    }
    console.log(`Uploaded ${files.length} files to ${r2.publicDomain()}`);
};

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
