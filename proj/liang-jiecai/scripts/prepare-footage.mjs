import {access, mkdir, rename, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const directory = fileURLToPath(new URL('../public/footage/', import.meta.url));
const commons = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/';
const photos = {
  'brooklyn-bridge': '4/47/Brooklyn_Bridge%2C_New_York.jpg/1280px-Brooklyn_Bridge%2C_New_York.jpg',
  'fort-hamilton-d-train': '1/14/R68_D_Train_007.jpg/1280px-R68_D_Train_007.jpg',
  'fort-hamilton-vertical': '4/48/Fort_Hamilton_Parkway_Station_View_006.jpg/500px-Fort_Hamilton_Parkway_Station_View_006.jpg',
  'd-train-interior': 'a/ad/R68_D_Train_Interior.jpg/1280px-R68_D_Train_Interior.jpg',
  'fort-hamilton-view': '8/8e/Fort_Hamilton_Parkway_Station_View_002.jpg/1280px-Fort_Hamilton_Parkway_Station_View_002.jpg',
  'trump-portrait': '1/16/Official_Presidential_Portrait_of_President_Donald_J._Trump_%282025%29.jpg/960px-Official_Presidential_Portrait_of_President_Donald_J._Trump_%282025%29.jpg',
};

await mkdir(directory, {recursive: true});
await Promise.all(Object.entries(photos).map(async ([name, url]) => {
  const file = path.join(directory, `${name}.jpg`);
  if (await access(file).then(() => true, () => false)) return;
  const response = await fetch(commons + url, {signal: AbortSignal.timeout(30000)});
  if (!response.ok || !response.headers.get('Content-Type')?.startsWith('image/jpeg')) {
    throw new Error(`无法恢复资料图 ${name}（HTTP ${response.status}）。`);
  }
  const temporary = `${file}.${process.pid}.tmp`;
  try {
    await writeFile(temporary, Buffer.from(await response.arrayBuffer()));
    await rename(temporary, file);
  } finally {
    await rm(temporary, {force: true});
  }
}));
