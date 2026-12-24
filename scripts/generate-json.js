import {readFileSync,writeFileSync} from 'node:fs';
import { listPoints } from '../src/index.js';
const location = new URL('../data/acupoints.json',import.meta.url);
const json = JSON.stringify(listPoints(), null, 2)+'\n';
if (process.argv.includes('--check')) {
  if (readFileSync(location, 'utf8') !== json) {
    console.error('JSON snapshot is stale; run npm run generate:data');
    process.exitCode = 1;
  }
} else writeFileSync(location,json,'utf8');
