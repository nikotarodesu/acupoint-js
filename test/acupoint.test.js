import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {count,meridians,getMeridian,normalizeCode,getPoint,listPoints,lookup,search,resolvePoint,resolveCodes} from '../src/index.js';

const expected = {LU:11,LI:20,ST:45,SP:21,HT:9,SI:19,BL:67,KI:27,PC:9,TE:23,GB:44,LR:14,GV:28,CV:24};
test('exactly 361 unique points in 14 meridians, no gaps',()=>{
  assert.equal(count,361);
  assert.equal(meridians.length,14);
  assert.equal(new Set(listPoints().map(p=>p.code)).size,361);
  for(const [code,n] of Object.entries(expected)) {
    assert.equal(getMeridian(code).count,n);
    const found = listPoints({meridian:code});
    assert.equal(found.length,n);
    assert.deepEqual(found.map(p=>p.number),Array.from({length:n},(_,i)=>i+1));
    for (const p of found) {
      assert.equal(p.code,code+p.number);
      assert.equal(p.meridian,code);
      assert.ok(p.nameJa&&p.kana&&p.pinyin);
      assert.deepEqual(Object.keys(p),['code','meridian','number','nameJa','kana','pinyin']);
    }
  }
});
test('all points can round-trip in each supported name field',()=>{
  for (const p of listPoints()) {
    assert.equal(getPoint(p.code),p);
    assert.equal(normalizeCode(p.code.toLowerCase()),p.code);
    for(const name of [p.nameJa,p.kana,p.pinyin]){
      assert.ok(lookup(name).includes(p),p.code+' lookup '+name);
      assert.ok(search(name).includes(p),p.code+' search '+name);
    }
  }
});
test('alternate channel codes map without inventing points',()=>{
  for(const c of meridians) for(const alias of c.aliases) {
    assert.equal(getMeridian(alias),c);
    for (const p of listPoints({meridian:c.code})) {
      assert.equal(normalizeCode(alias+p.number),p.code);
      assert.equal(getPoint(alias+p.number),p);
    }
  }
  assert.equal(getPoint('sj-05').code,'TE5');
  assert.equal(getPoint('ＬＩ－４').nameJa,'合谷');
  assert.equal(getPoint(' REN 12 ').code,'CV12');
  assert.equal(getPoint('UB23').code,'BL23');
});
test('invalid, empty and out-of-range codes',()=>{
  for(const code of ['LU0','LU12','TE24','CV-999','LI-4a','LI.4','LI 4.0','LU 1 0','foo','LU-000','ZZ4','',null,42]) {
    assert.equal(normalizeCode(code),undefined,String(code));
    assert.equal(getPoint(code),undefined);
  }
  assert.deepEqual(search('LU12'),[]);
  assert.deepEqual(search('  '),[]);
  assert.deepEqual(lookup('unknown'),[]);
});
test('known points and Unicode matching',()=>{
  const cases = [['LI4','合谷','Hegu'],['ST36','足三里','Zusanli'],['PC6','内関','Neiguan'],['GV20','百会','Baihui'],['TE5','外関','Waiguan']];
  for(const [code,name,pinyin] of cases){
    const p=getPoint(code);
    assert.equal(p.nameJa,name);
    assert.equal(p.pinyin,pinyin);
    assert.equal(search(name)[0],p);
  }
  assert.equal(search('ゴウコク')[0].code,'LI4');
  assert.equal(search('hé gǔ')[0].code,'LI4');
  assert.equal(search('ＧＯＵＫＯＫＵ').length,0);
  assert.equal(search('SJ5')[0].code,'TE5');
  assert.equal(search('hegu')[0].code,'LI4');
});
test('prefix, substring, filters and limit',()=>{
  assert.equal(search('lu').length,11);
  assert.equal(search('SJ').length,23);
  assert.equal(search('gou',{limit:0}).length,0);
  assert.equal(search('三里',{meridian:'ST'})[0].code,'ST36');
  assert.equal(search('三里',{meridian:'LI'})[0].code,'LI10');
  assert.deepEqual(search('三里',{meridian:'LU'}),[]);
  assert.equal(listPoints({meridian:'TB',limit:2}).length,2);
  for(const opts of [{limit:-1},{limit:1.2},{limit:362},{meridian:'XX'},null]) assert.throws(()=>listPoints(opts));
});
test('immutable records and fresh result arrays',()=>{
  assert.throws(()=>{getPoint('LU1').nameJa='bad'});
  assert.throws(()=>{meridians[0].aliases.push('bad')});
  const a=listPoints();a.pop();assert.equal(listPoints().length,361);
});
test('JSON artifact matches public API',()=>{
  const json=JSON.parse(readFileSync(new URL('../data/acupoints.json',import.meta.url),'utf8'));
  assert.deepEqual(json,listPoints());
});
test('CLI JSON, not-found status and invalid arguments',()=>{
  const cli = fileURLToPath(new URL('../bin/acupoint.js',import.meta.url));
  const run=(...args)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8'});
  const ok=run('get','SJ5');assert.equal(ok.status,0);assert.equal(JSON.parse(ok.stdout).code,'TE5');
  const matches=run('search','内関');assert.equal(JSON.parse(matches.stdout)[0].code,'PC6');
  assert.equal(run('get','LR99').status,1);
  assert.equal(run('list','ZZ').status,2);
});

test('resolvePoint exposes ambiguity rather than guessing',()=>{
  assert.deepEqual(resolvePoint('Futu').candidates.map(p=>p.code), ['LI18','ST32']);
  assert.equal(resolvePoint('Futu').status,'ambiguous');
  assert.equal(resolvePoint('Futu',{meridian:'ST'}).point.code,'ST32');
  assert.equal(resolvePoint('SJ5').point.code,'TE5');
  for(const query of ['Fut','LU','LU12','',null]) assert.deepEqual(resolvePoint(query),{status:'not-found'});
  assert.throws(()=>resolvePoint('Futu',{limit:1}),TypeError);
  for(const p of listPoints()) assert.equal(resolvePoint(p.code).point,p);
});
test('batch validation preserves inputs, order, duplicates and invalid entries',()=>{
  const input=['SJ5','ＬＩ－４','LU12','SJ5',null,42,''];
  const result=resolveCodes(input);
  assert.deepEqual(result.map(r=>r.input),input);
  assert.deepEqual(result.map(r=>r.status),['match','match','not-found','match','not-found','not-found','not-found']);
  assert.deepEqual(result.filter(r=>r.status==='match').map(r=>r.point.code),['TE5','LI4','TE5']);
  assert.deepEqual(resolveCodes([]),[]);
  assert.deepEqual(resolveCodes(Array(1)),[{input:undefined,status:'not-found'}]);
  assert.throws(()=>resolveCodes('LU1'),TypeError);
});
test('CLI resolve and batch validation return explicit statuses',()=>{
  const run=(...args)=>spawnSync(process.execPath,[fileURLToPath(new URL('../bin/acupoint.js',import.meta.url)),...args],{encoding:'utf8'});
  const unique=run('resolve','内関'); assert.equal(unique.status,0); assert.equal(JSON.parse(unique.stdout).point.code,'PC6');
  const ambiguous=run('resolve','Futu'); assert.equal(ambiguous.status,1); assert.equal(JSON.parse(ambiguous.stdout).status,'ambiguous');
  const mixed=run('validate','SJ5','LU12'); assert.equal(mixed.status,1); assert.deepEqual(JSON.parse(mixed.stdout).map(r=>r.status),['match','not-found']);
  assert.equal(run('validate','SJ5','LI4').status,0);
});
