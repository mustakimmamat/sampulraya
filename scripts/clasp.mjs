// Pembantu kecil untuk menjalankan clasp yang dipasang dalam projek ini.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function claspBin() {
  const bin = fileURLToPath(new URL('../node_modules/@google/clasp/build/src/index.js', import.meta.url));
  if (!existsSync(bin)) { console.error('\n✗ clasp belum dipasang. Jalankan dahulu:  npm install\n'); process.exit(1); }
  return bin;
}

/** Jalankan clasp. json=true akan pulangkan output JSON yang telah dihuraikan. */
export function clasp(args, { json = false, quiet = false } = {}) {
  const r = spawnSync(process.execPath, [claspBin(), ...(json ? ['--json'] : []), ...args], {
    encoding: 'utf8', stdio: json || quiet ? ['inherit', 'pipe', 'pipe'] : 'inherit',
  });
  if (r.status !== 0) {
    if (json || quiet) process.stderr.write((r.stdout || '') + (r.stderr || ''));
    const hint = /not enabled|User has not enabled the Apps Script API/i.test((r.stdout || '') + (r.stderr || ''))
      ? '\n→ Hidupkan Apps Script API di https://script.google.com/home/usersettings kemudian cuba semula.' : '';
    console.error(`\n✗ Gagal: clasp ${args.join(' ')}${hint}\n`);
    process.exit(1);
  }
  if (!json) return r.stdout;
  const out = r.stdout.trim();
  const start = out.search(/[[{]/);
  return JSON.parse(out.slice(start));
}

export const hasProject = () => existsSync('.clasp.json');
