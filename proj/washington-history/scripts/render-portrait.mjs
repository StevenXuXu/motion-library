import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(project, 'out/washington-history.mp4');
const silent = path.join(project, 'out/washington-history-portrait-silent.mp4');
const pending = path.join(project, 'out/washington-history-portrait-pending.mp4');
const output = path.join(project, 'out/washington-history-portrait.mp4');
const qa = path.join(project, 'out/qa/portrait');
const run = (command, args, capture = false) => {
  const result = spawnSync(command, args, {cwd: project, encoding: 'utf8', stdio: capture ? 'pipe' : 'inherit'});
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} failed (${result.status}): ${result.stderr ?? ''}`);
  return result.stdout?.trim();
};
const probe = file => JSON.parse(run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file], true));
const audioHash = file => run('ffmpeg', ['-v', 'error', '-i', file, '-map', '0:a:0', '-c:a', 'copy', '-f', 'hash', '-hash', 'sha256', '-'], true);

if (!existsSync(source)) throw new Error('请先提供已完成的横版 out/washington-history.mp4；竖版直接复用它的音轨。');
const sourceInfo = probe(source);
const sourceVideo = sourceInfo.streams.find(s => s.codec_type === 'video');
if (sourceVideo?.nb_frames !== '1920' || sourceVideo?.avg_frame_rate !== '30/1' || Number(sourceVideo?.duration) !== 64 || !sourceInfo.streams.some(s => s.codec_type === 'audio')) {
  throw new Error('横版成片必须是原时间线：64 秒、30fps、1920 帧且含音轨。');
}
mkdirSync(qa, {recursive: true});
const sourceAudioHash = audioHash(source);
try {
  run('npx', ['remotion', 'render', 'WashingtonHistoryPortrait', silent, '--gl=angle', '--concurrency=2', '--muted']);
  run('ffmpeg', ['-v', 'error', '-y', '-i', silent, '-i', source, '-map', '0:v:0', '-map', '1:a:0', '-c', 'copy', '-movflags', '+faststart', pending]);
  const result = probe(pending);
  const video = result.streams.find(s => s.codec_type === 'video');
  const resultAudioHash = audioHash(pending);
  if (video.width !== 1080 || video.height !== 1920 || video.nb_frames !== '1920' || video.avg_frame_rate !== '30/1' || Number(result.format.duration) !== 64) throw new Error('竖版尺寸或时间线校验失败。');
  if (sourceAudioHash !== resultAudioHash || audioHash(source) !== sourceAudioHash) throw new Error('音轨一致性校验失败。');
  renameSync(pending, output);
  writeFileSync(path.join(qa, 'media-validation.json'), JSON.stringify({source, output, sourceAudioHash, outputAudioHash: resultAudioHash, audioStreamIdentical: true, media: result}, null, 2) + '\n');
  console.log(`竖版已导出，音轨 SHA-256 与横版完全一致：${output}`);
} finally {
  rmSync(silent, {force: true});
  rmSync(pending, {force: true});
}
