import path from 'path';
import which from 'which';
import prependEnvPath from './prepend-env-path.ts';

const NODES = ['node', 'node.exe', 'node.cmd'];

function worker(command: string, options: WhichOptions, callback: WhichCallback) {
  if (NODES.indexOf(path.basename(command).toLowerCase()) >= 0) {
    const env = options.env || process.env;
    if (env.NODE || env.npm_node_execpath) return callback(undefined, env.NODE || env.npm_node_execpath);
  }

  // look up the full path
  const { envPath } = prependEnvPath(options);
  which(command, { path: envPath }, (err, found) => {
    err ? callback(err) : callback(undefined, found);
  });
}

import type { WhichCallback, WhichOptions } from './types.ts';

export default function moduleWhich(command: string, callback: WhichCallback): void;
export default function moduleWhich(command: string, options: WhichOptions, callback: WhichCallback): void;
export default function moduleWhich(command: string, options?: WhichOptions): Promise<string>;
export default function moduleWhich(command: string, options?: WhichOptions | WhichCallback, callback?: WhichCallback): void | Promise<string> {
  callback = typeof options === 'function' ? options : callback;
  options = typeof options === 'function' ? {} : ((options || {}) as WhichOptions);

  if (typeof callback === 'function') return worker(command, options, callback);
  return new Promise((resolve, reject) => worker(command, options, (err, restore) => (err ? reject(err) : resolve(restore as string))));
}
