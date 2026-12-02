import {ensureBrowser} from '@remotion/renderer';
import {fileURLToPath} from 'node:url';

// Remotion stores browser downloads relative to the current package.
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const browser = await ensureBrowser({logLevel: 'error'});

if (!('path' in browser)) {
  throw new Error('Could not install the shared Remotion browser.');
}

process.stdout.write(browser.path);
