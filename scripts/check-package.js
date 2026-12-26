// Install the actual npm tarball in an isolated, dependency-free consumer.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync, existsSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const npmCli = process.env.npm_execpath;
if (!npmCli) throw new Error('Run this check through npm run check:package');
const typeCheck = process.argv.slice(2).includes('--types');
const workspace = mkdtempSync(join(tmpdir(), 'acupoint-js-package-'));
function run(args, cwd, expectedStatus = 0) {
  const result = spawnSync(process.execPath, args, {
    cwd, encoding: 'utf8', timeout: 90_000, maxBuffer: 2 * 1024 * 1024
  });
  if (result.error) throw result.error;
  assert.equal(result.status, expectedStatus, [result.stdout, result.stderr].join('\n'));
  return result.stdout;
}
function npm(args, cwd, expectedStatus) {
  return run([npmCli, ...args], cwd, expectedStatus);
}
try {
  // The source tests run separately; skip lifecycle hooks here so pack output
  // is machine-readable and the smoke check cannot recurse.
  const [packed] = JSON.parse(npm(['pack', '--json', '--ignore-scripts',
    '--pack-destination', workspace], root));
  assert.equal(packed.name, manifest.name);
  assert.equal(packed.version, manifest.version);
  const paths = new Set(packed.files.map(file => file.path));
  for (const required of [
    'package.json', 'LICENSE', 'README.md', 'README.ja.md', 'DATA_SOURCES.md',
    'src/index.js', 'src/index.d.ts', 'src/data.js', 'bin/acupoint.js',
    'data/acupoints.json', 'examples/integration.md'
  ]) assert.ok(paths.has(required), 'Missing packaged file: '+required);
  const tarball = join(workspace, packed.filename);
  assert.ok(existsSync(tarball));
  writeFileSync(join(workspace, 'package.json'), JSON.stringify({private:true, type:'module'}));
  npm(['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund',
    '--no-package-lock', tarball], workspace);
  const installed = join(workspace, 'node_modules', ...manifest.name.split('/'));
  const installedManifest = JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8'));
  assert.equal(installedManifest.version, manifest.version);
  assert.deepEqual(installedManifest.dependencies ?? {}, {}, 'Unexpected runtime dependencies');
  assert.ok(existsSync(join(installed, installedManifest.types)), 'Missing TypeScript declarations');
  assert.equal(installedManifest.types, installedManifest.exports['.'].types);

  // Test public package specifiers as a consumer, not relative imports from src.
  const specifier = JSON.stringify(manifest.name);
  const dataSpecifier = JSON.stringify(manifest.name + '/data.json');
  writeFileSync(join(workspace, 'consumer.mjs'), `
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {count, meridians, getPoint, normalizeCode, getMeridian,
  listPoints, lookup, search, resolvePoint, resolveCodes} from ${specifier};
const data = createRequire(import.meta.url)(${dataSpecifier});
assert.equal(count,361);
assert.equal(meridians.length,14);
assert.deepEqual(data,listPoints());
assert.equal(getPoint('LI4').nameJa,'合谷');
assert.equal(normalizeCode('SJ5'),'TE5');
assert.equal(getMeridian('TB').code,'TE');
assert.equal(lookup('内関')[0].code,'PC6');
assert.equal(search('hé gǔ')[0].code,'LI4');
assert.equal(resolvePoint('Futu').status,'ambiguous');
assert.deepEqual(resolveCodes(['SJ5','LU12']).map(r=>r.status),['match','not-found']);
`);
  run(['consumer.mjs'], workspace);
  if (typeCheck) {
    const compiler = join(root, 'scripts', 'typecheck', 'node_modules', 'typescript', 'bin', 'tsc');
    assert.ok(existsSync(compiler), 'Install the pinned compiler with npm ci --prefix scripts/typecheck first');
    copyFileSync(join(root, 'scripts', 'fixtures', 'package-types.ts'), join(workspace, 'consumer.ts'));
    run([compiler, '--strict', '--noEmit', '--module', 'NodeNext', '--moduleResolution',
      'NodeNext', '--target', 'ES2022', 'consumer.ts'], workspace);
    run([compiler, '--strict', '--noEmit', '--module', 'ESNext', '--moduleResolution',
      'Bundler', '--target', 'ES2022', 'consumer.ts'], workspace);
    console.log('Installed package TypeScript NodeNext and Bundler type checks passed.');
  }
  // Check the shim exists before invoking npm exec; never fall back to another package.
  const bin = join(workspace, 'node_modules', '.bin', process.platform === 'win32' ? 'acupoint.cmd' : 'acupoint');
  assert.ok(existsSync(bin), 'Missing installed CLI shim');
  // npm exec resolves the installed binary, including Windows command shims.
  const good = npm(['exec', '--offline', '--', 'acupoint', 'get', 'SJ5'], workspace);
  const bad = npm(['exec', '--offline', '--', 'acupoint', 'validate', 'LU12'], workspace, 1);
  assert.equal(JSON.parse(good).code, 'TE5');
  assert.equal(JSON.parse(bad)[0].status, 'not-found');
  console.log('Packed installation, ESM exports, JSON export, declaration presence, and CLI checks passed.');
} finally {
  rmSync(workspace, {recursive:true, force:true});
}
