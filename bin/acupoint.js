#!/usr/bin/env node
import {getPoint,search,listPoints,meridians} from '../src/index.js';
const [command,...args] = process.argv.slice(2);
function print(value) { console.log(JSON.stringify(value,null,2)); }
function usage() {
  console.log('acupoint get <code>\nacupoint search <name or code>\nacupoint list [meridian]\nacupoint meridians');
}
try {
  if (!command || ['--help','-h','help'].includes(command)) usage();
  else if (command==='get' && args.length) {
    const result = getPoint(args.join(' '));
    if (!result) { console.error('Unknown point code'); process.exitCode=1; }
    else print(result);
  } else if (command==='search' && args.length) print(search(args.join(' ')));
  else if (command==='list' && args.length<=1) print(listPoints(args.length ? {meridian:args[0]} : {}));
  else if (command==='meridians' && !args.length) print(meridians);
  else { usage(); process.exitCode=2; }
} catch(error) { console.error(error.message); process.exitCode=2; }
