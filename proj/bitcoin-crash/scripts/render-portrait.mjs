import {execFileSync} from 'node:child_process';
import {mkdtempSync, renameSync, rmSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const project = fileURLToPath(new URL('../', import.meta.url));
const source = path.join(project, 'out/bitcoin-crash.mp4');
const output = path.join(project, 'out/bitcoin-crash-portrait.mp4');
const probe = (file, stream, field) => execFileSync('ffprobe', [
  '-v', 'error', '-select_streams', stream, '-show_entries', `stream=${field}`, '-of', 'csv=p=0', file,
], {encoding: 'utf8'}).trim();

const sourceFrames = probe(source, 'v:0', 'nb_frames');
if (!/^\d+$/.test(sourceFrames) || !probe(source, 'a:0', 'codec_name')) {
  throw new Error('找不到含音轨的完整横屏原片。');
}

const staging = mkdtempSync(path.join(project, 'out/.portrait-'));
try {
  const video = path.join(staging, 'portrait-video.mp4');
  execFileSync('remotion', ['render', 'BitcoinCrashPortrait', video, '--muted', '--crf=18'], {cwd: project, stdio: 'inherit'});
  if (probe(video, 'v:0', 'nb_frames') !== sourceFrames) {
    throw new Error('横屏与竖屏帧数不一致，请先校对时间线。');
  }
  const stagedOutput = path.join(staging, 'portrait.mp4');
  execFileSync('ffmpeg', [
    '-v', 'error', '-i', video, '-i', source,
    '-map', '0:v:0', '-map', '1:a:0', '-c', 'copy', '-movflags', '+faststart', stagedOutput,
  ], {stdio: 'inherit'});
  renameSync(stagedOutput, output);
  console.log(output);
} finally {
  rmSync(staging, {recursive: true, force: true});
}
