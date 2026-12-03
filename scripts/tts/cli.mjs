import {readFile} from 'node:fs/promises';
import {parseArgs} from 'node:util';
import {createTtsClient} from './index.mjs';

try {
  const {values} = parseArgs({
    options: {
      text: {type: 'string'},
      'text-file': {type: 'string'},
      out: {type: 'string'},
      voice: {type: 'string'},
      language: {type: 'string'},
      help: {type: 'boolean', short: 'h'},
    },
  });
  if (values.help) {
    console.log('用法：npm run tts -- --text "你好" --out proj/study-math/public/demo.wav\n'
      + '或：npm run tts -- --text-file narration.txt --out output.wav\n'
      + '可选：--voice Cherry --language Chinese\n配置：仓库根目录 .env.tts（进程环境变量优先）');
  } else {
    if (Boolean(values.text) === Boolean(values['text-file']) || !values.out) {
      throw new Error('请指定 --text 或 --text-file（只能选一个），并指定 --out <file.wav>。');
    }
    const text = values['text-file'] ? await readFile(values['text-file'], 'utf8') : values.text;
    const result = await createTtsClient().synthesizeToFile(text, values.out, {
      voice: values.voice,
      language: values.language,
    });
    console.log(`TTS 已生成：${result.outputPath}`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
