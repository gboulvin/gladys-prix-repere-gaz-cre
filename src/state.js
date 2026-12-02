// Last published period, kept under /data (the only writable volume) so a
// restart of the container does not fire "new price" again.

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const file = () => path.join(process.env.DATA_DIR ?? '/data', 'state.json');

export async function loadState() {
  try {
    return JSON.parse(await readFile(file(), 'utf8'));
  } catch {
    return {};
  }
}

export async function saveState(state) {
  try {
    await mkdir(path.dirname(file()), { recursive: true });
    await writeFile(file(), JSON.stringify(state));
  } catch {
    // Not fatal: the worst case is one repeated trigger after a restart.
  }
}
