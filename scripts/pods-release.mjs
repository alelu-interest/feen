/**
 * Puts the prebuilt frameworks of the Pods in their Release version before Xcode builds (20/12/2026).
 *
 * React Native and Expo ship each framework twice, Debug and Release, and a script phase of the Pods swaps them the
 * first time a configuration is built: it deletes the folder and unpacks the other tarball. On this Mac something
 * writes a .DS_Store (and a FinderInfo) into every new folder under the Desktop, even inside «.nosync», while the
 * folder is being deleted, and the delete stops with ENOTEMPTY: the build fails («Replace React Native Dependencies
 * for the right configuration»). Here the same scripts run with the same arguments, read from the Pods project, and
 * one that fails is run again: each writes its own `.last_build_configuration`, and Xcode then skips them.
 *
 * Safe to run any number of times (a script already on Release returns at once): `node scripts/pods-release.mjs`.
 * `npm run nativo`, `iphone` and `simulatore` run it by themselves. FEEN is always built in Release (§10).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pods = join(root, 'ios', 'Pods');
const project = join(pods, 'Pods.xcodeproj', 'project.pbxproj');
const TRIES = 5;

if (!existsSync(project)) {
  console.log('pods: non ci sono ancora (prima `npm run nativo`), niente da fare');
  process.exit(0);
}

const podsRoot = realpathSync(pods);
const rnPath = realpathSync(join(root, 'node_modules', 'react-native'));
const text = readFileSync(project, 'utf8');

// every script phase that swaps a framework for "$CONFIG"
const swaps = [];
for (const m of text.matchAll(/shellScript = "((?:[^"\\]|\\.)*)";/g)) {
  const script = JSON.parse(`"${m[1]}"`);
  const line = script.split('\n').map((l) => l.trim()).find((l) => l.startsWith('"$NODE_BINARY"') && l.includes('-c "$CONFIG"'));
  if (!line) continue;
  const config = /CONFIG="release"/.test(script) ? 'release' : 'Release';
  const command = line
    .replaceAll('$NODE_BINARY', process.execPath)
    .replaceAll('$REACT_NATIVE_PATH', rnPath)
    .replaceAll('$PODS_ROOT', podsRoot)
    .replaceAll('$CONFIG', config);
  const name = (line.match(/-m "([^"]+)"/) || line.match(/\/(replace[^/"]+)\.js/))[1];
  swaps.push({ name, command });
}

if (swaps.length === 0) {
  console.error('pods: nessuno scambio trovato nel progetto dei Pods: è cambiato il modo in cui React Native e Expo li fanno?');
  process.exit(1);
}

let failed = 0;
for (const { name, command } of swaps) {
  let ok = false;
  for (let i = 1; i <= TRIES && !ok; i++) {
    const r = spawnSync('/bin/sh', ['-c', command], { cwd: podsRoot, encoding: 'utf8' });
    ok = r.status === 0;
    if (!ok) {
      const why = (r.stderr || r.stdout || '').match(/code: '(\w+)'|Error: [^\n]+/)?.[0] ?? `uscita ${r.status}`;
      console.log(`pods: ${name}, tentativo ${i} non riuscito (${why})`);
      spawnSync('/bin/sleep', ['1']);
    }
  }
  console.log(`pods: ${name} ${ok ? 'in Release' : 'NON riuscito'}`);
  if (!ok) failed++;
}
process.exit(failed ? 1 : 0);
