import {build} from 'esbuild';
import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';

const asset = (relative) => new URL(relative, import.meta.url);
const [template, css, compiled] = await Promise.all([
  readFile(asset('index.html'), 'utf8'),
  readFile(asset('style.css'), 'utf8'),
  build({
    entryPoints: [fileURLToPath(asset('app.ts'))],
    bundle: true,
    format: 'iife',
    target: 'es2022',
    minify: true,
    write: false,
  }),
]);

const script = compiled.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = template
  .replace('<!-- styles -->', () => `<style>\n${css}\n</style>`)
  .replace('<!-- application -->', () => `<script>\n${script}\n</script>`);
await mkdir(asset('dist/'), {recursive: true});
await writeFile(asset('dist/index.html'), html);

if (process.argv.includes('--serve')) {
  const port = Number(process.env.BAIT_BALL_WEB_PORT || 4177);
  const server = createServer(async (request, response) => {
    if (request.url !== '/' && request.url !== '/index.html') {
      response.writeHead(404).end('Not found');
      return;
    }
    try {
      const latest = await readFile(asset('dist/index.html'));
      response.writeHead(200, {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store'}).end(latest);
    } catch {
      response.writeHead(503).end('Build output unavailable');
    }
  });
  server.listen(port, '127.0.0.1', () => console.log(`Local: http://127.0.0.1:${port}`));
} else {
  console.log(`Built ${fileURLToPath(asset('dist/index.html'))}`);
}
