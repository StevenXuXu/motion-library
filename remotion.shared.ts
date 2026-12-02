import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {Config} from '@remotion/cli/config';
import type {Compiler} from 'webpack';

export const configureVideoProject = () => {
  // Remotion executes each config with its video project as the working directory.
  const projectDirectory = process.cwd();
  const repositoryRoot = path.resolve(projectDirectory, '../..');
  const cacheDirectory = path.join(
    repositoryRoot,
    'node_modules/.cache/webpack',
    path.basename(projectDirectory),
  );

  // Config files are synchronous; ensureBrowser runs in a separate Node process
  // so downloads use the repository root without changing the CLI's working directory.
  const browserExecutable = execFileSync(
    process.execPath,
    [path.join(repositoryRoot, 'scripts/ensure-browser.mjs')],
    {cwd: repositoryRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit']},
  ).trim();

  Config.setBrowserExecutable(browserExecutable);
  Config.setVideoImageFormat('jpeg');
  Config.setOverwriteOutput(true);
  Config.overrideWebpackConfig((configuration) => ({
    ...configuration,
    resolve: {
      ...configuration.resolve,
      alias: {
        ...configuration.resolve?.alias,
        '@vibe-motion/motion-library': path.join(repositoryRoot, 'src'),
      },
    },
    plugins: [
      ...(configuration.plugins ?? []),
      {
        apply(compiler: Compiler) {
          // Remotion replaces `cache` after the config override. Set its location
          // here, before Webpack initializes its filesystem cache plugins.
          const {cache} = compiler.options;
          if (cache && cache.type === 'filesystem') {
            cache.cacheDirectory = cacheDirectory;
            cache.cacheLocation = path.join(cacheDirectory, cache.name ?? 'default');
          }
        },
      },
    ],
  }));
};
