// Push kod, cipta/kemas kini deployment Web App, dan tulis URL ke web/js/config.js.
import { readFileSync, writeFileSync } from 'node:fs';
import { clasp, hasProject } from './clasp.mjs';

const DESC = 'Sampul Raya API';
const CONFIG = 'web/js/config.js';

if (!hasProject()) { console.error('✗ Tiada .clasp.json. Jalankan dahulu:  npm run setup'); process.exit(1); }

console.log('→ Push kod ke Apps Script…');
clasp(['push', '-f']);

const list = clasp(['list-deployments'], { json: true });
const existing = list.find((d) => d.versionNumber && (d.description || '').startsWith(DESC));
const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
let id;
if (existing) {
  console.log('→ Mengemas kini deployment sedia ada (URL kekal sama)…');
  id = clasp(['create-deployment', '-i', existing.deploymentId, '-d', `${DESC} ${stamp}`], { json: true }).deploymentId || existing.deploymentId;
} else {
  console.log('→ Mencipta deployment Web App baharu…');
  id = clasp(['create-deployment', '-d', `${DESC} ${stamp}`], { json: true }).deploymentId;
}
const url = `https://script.google.com/macros/s/${id}/exec`;

const cfg = readFileSync(CONFIG, 'utf8');
const next = cfg.replace(/export const APPS_SCRIPT_URL = '.*?';/, `export const APPS_SCRIPT_URL = '${url}';`);
if (next !== cfg) { writeFileSync(CONFIG, next); console.log(`✓ ${CONFIG} dikemas kini.`); }

console.log(`
✓ Web App aktif: ${url}
  Uji di browser: buka pautan di atas, sepatutnya keluar {"ok":true,...}

  Jika ini deployment pertama, commit & push config.js supaya laman GitHub Pages guna backend ini:
    git add ${CONFIG} && git commit -m "Sambung backend" && git push
`);
