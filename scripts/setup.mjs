// Langkah sekali sahaja: cipta Google Sheet baharu + projek Apps Script terikat, kemudian push kod.
import { readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs';
import { clasp, hasProject } from './clasp.mjs';

const DIR = 'apps-script';
const title = process.argv.slice(2).join(' ') || 'Sampul Raya - Pesanan';

if (hasProject()) {
  console.log('✓ .clasp.json sudah wujud (projek sudah dicipta). Langkau penciptaan, terus push kod.');
} else {
  // clasp create akan "pull" fail lalai ke apps-script/; simpan fail kita dahulu
  const keep = Object.fromEntries(readdirSync(DIR).map((f) => [f, readFileSync(`${DIR}/${f}`)]));
  console.log(`→ Mencipta Google Sheet "${title}" dan projek Apps Script…`);
  const out = clasp(['create-script', '--type', 'sheets', '--title', title, '--rootDir', DIR], { json: true });
  for (const f of readdirSync(DIR)) if (!(f in keep)) rmSync(`${DIR}/${f}`);
  for (const [f, buf] of Object.entries(keep)) writeFileSync(`${DIR}/${f}`, buf);
  console.log('✓ Sheet dicipta:  https://docs.google.com/spreadsheets/d/' + out.parentId);
  console.log('✓ Skrip dicipta:  https://script.google.com/d/' + out.scriptId + '/edit');
}

console.log('→ Push kod ke Apps Script…');
clasp(['push', '-f']);
console.log(`
✓ Siap. Langkah seterusnya:
  1. Buka Sheet (npm run open, atau pautan di atas) dan muat semula halaman.
  2. Menu "Sampul Raya" > "1. Sediakan Sheet", kemudian benarkan akses.
  3. Kemudian jalankan:  npm run deploy
`);
