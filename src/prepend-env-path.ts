import envPathKey from 'env-path-key';
import Module from 'module';
import path from 'path';
import prepend from 'path-string-prepend';
import url from 'url';
import type { PrependResult, WhichOptions } from './types.ts';

// `node -e`, `node -p` and stdin scripts define require and __filename as globals, so a typeof check alone
// sends the ESM build down the CJS branch there; only the CJS build has module-scoped bindings that differ from the globals.
const _require = typeof require !== 'undefined' && require !== global.require ? require : Module.createRequire(import.meta.url);
const __dirname = path.dirname(typeof __filename !== 'undefined' && __filename !== global.__filename ? __filename : url.fileURLToPath(import.meta.url));
const binPath = path.join(__dirname, '..', '..', 'node_modules', '.bin');
const modulePaths = _require('./module-paths.cjs');

export default function prependPath(options: WhichOptions = {}): PrependResult {
  const env = options.env || process.env;
  const pathKey = envPathKey({ env }) || '';

  let envPath: string = env[pathKey] || '';
  const paths = modulePaths();
  for (let i = 1; i < paths.length; i++) {
    envPath = prepend(envPath, path.join(paths[i], '.bin')) as string;
  }
  envPath = prepend(envPath, binPath) as string;

  return { envPath, pathKey };
}
