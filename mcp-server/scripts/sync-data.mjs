// Copy the site's canonical museum data into the MCP package.
//
// `npm run sync:data` refreshes the copy.
// `npm run sync:data:check` fails when the copy drifted (CI / pre-commit).

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = resolve(HERE, '../../data/museum.json');
const DEST = resolve(HERE, '../data/museum.json');
const CHECK = process.argv.includes('--check');

if (!existsSync(SOURCE)) {
  console.error(`Source museum data not found: ${SOURCE}`);
  process.exit(1);
}

const sourceText = readFileSync(SOURCE, 'utf8');

if (CHECK) {
  if (!existsSync(DEST)) {
    console.error('The MCP data copy is missing. Run "npm run sync:data".');
    process.exit(1);
  }
  if (readFileSync(DEST, 'utf8') !== sourceText) {
    console.error('The MCP data copy drifted from data/museum.json. Run "npm run sync:data".');
    process.exit(1);
  }
  console.log('MCP data copy is in sync with data/museum.json.');
  process.exit(0);
}

mkdirSync(dirname(DEST), { recursive: true });
writeFileSync(DEST, sourceText);
console.log(`Copied museum data to ${DEST}`);
