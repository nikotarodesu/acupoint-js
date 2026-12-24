import rawPoints from './data.js';

const channelRows = [
  ['LU', 'Lung', '肺経', 11, []],
  ['LI', 'Large Intestine', '大腸経', 20, []],
  ['ST', 'Stomach', '胃経', 45, []],
  ['SP', 'Spleen', '脾経', 21, []],
  ['HT', 'Heart', '心経', 9, []],
  ['SI', 'Small Intestine', '小腸経', 19, []],
  ['BL', 'Bladder', '膀胱経', 67, ['UB']],
  ['KI', 'Kidney', '腎経', 27, ['KD']],
  ['PC', 'Pericardium', '心包経', 9, []],
  ['TE', 'Triple Energizer', '三焦経', 23, ['SJ', 'TB', 'TH']],
  ['GB', 'Gallbladder', '胆経', 44, []],
  ['LR', 'Liver', '肝経', 14, ['LV']],
  ['GV', 'Governor Vessel', '督脈', 28, ['DU']],
  ['CV', 'Conception Vessel', '任脈', 24, ['REN']]
];
export const meridians = Object.freeze(channelRows.map(([code, nameEn, nameJa, count, aliases]) =>
  Object.freeze({code, nameEn, nameJa, count, aliases: Object.freeze(aliases)})));
const channelMap = new Map();
for (const channel of meridians) {
  for (const key of [channel.code, ...channel.aliases]) channelMap.set(key, channel);
}
const points = Object.freeze(rawPoints.map(([code, nameJa, kana, pinyin]) =>
  Object.freeze({code, meridian: code.slice(0, 2), number: Number(code.slice(2)), nameJa, kana, pinyin})));
const byCode = new Map(points.map(point => [point.code, point]));

function key(value) {
  if (typeof value !== 'string') return '';
  return value.normalize('NFKC').toLowerCase()
    .normalize('NFD').replace(/([a-z])[\u0300-\u036f]+/gu, '$1').normalize('NFC')
    .replace(/[\u30a1-\u30f6]/gu, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60))
    .replace(/[\s\p{Dash_Punctuation}・･'’._]+/gu, '');
}
export function getMeridian(code) {
  if (typeof code !== 'string') return undefined;
  return channelMap.get(code.normalize('NFKC').trim().toUpperCase());
}
export function normalizeCode(input) {
  if (typeof input !== 'string') return undefined;
  const match = input.normalize('NFKC').trim().toUpperCase().match(/^([A-Z]{2,3})[\s\p{Dash_Punctuation}]*([0-9]+)$/u);
  if (!match) return undefined;
  const channel = getMeridian(match[1]);
  const number = Number(match[2]);
  if (!channel || !Number.isSafeInteger(number) || number < 1 || number > channel.count) return undefined;
  const code = channel.code + number;
  return byCode.has(code) ? code : undefined;
}
export function getPoint(code) {
  return byCode.get(normalizeCode(code));
}
function options(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new TypeError('options must be an object');
  const {meridian, limit = points.length} = value;
  const channel = meridian === undefined ? undefined : getMeridian(meridian);
  if (meridian !== undefined && !channel) throw new RangeError('Unknown meridian code');
  if (!Number.isSafeInteger(limit) || limit < 0 || limit > points.length) throw new RangeError('limit must be an integer from 0 to 361');
  return {channel, limit};
}
export function listPoints(opts = {}) {
  const {channel, limit} = options(opts);
  return points.filter(point => !channel || point.meridian === channel.code).slice(0, limit);
}
const indexed = points.map(point => ({
  point,
  names: [point.nameJa, point.kana, point.pinyin].map(key),
  codes: [point.meridian, ...channelMap.get(point.meridian).aliases].map(code => key(code + point.number))
}));
export function lookup(query, opts = {}) {
  const {channel, limit} = options(opts);
  const q = key(query);
  if (!q || !limit) return [];
  const canonical = normalizeCode(query);
  return indexed.filter(({point, names}) => (!channel || channel.code === point.meridian) &&
    (point.code === canonical || names.includes(q))).slice(0, limit).map(item => item.point);
}
export function search(query, opts = {}) {
  const {channel, limit} = options(opts);
  const q = key(query);
  if (!q || !limit) return [];
  const canonical = normalizeCode(query);
  // Code-like queries containing a complete valid code should only return that exact point.
  if (canonical) return lookup(query, opts);
  const exactChannel = getMeridian(query);
  if (exactChannel) {
    if (channel && channel.code !== exactChannel.code) return [];
    return listPoints({meridian: exactChannel.code, limit});
  }
  // A malformed or out-of-range complete code must not be silently changed.
  if (/^[a-z]{2,3}[0-9]+$/u.test(q)) return [];
  const hits = [];
  for (let i = 0; i < indexed.length; i++) {
    const {point, names, codes} = indexed[i];
    if (channel && channel.code !== point.meridian) continue;
    let rank;
    if (names.includes(q)) rank = 0;
    else if (codes.some(code => code.startsWith(q))) rank = 1;
    else if (names.some(name => name.startsWith(q))) rank = 2;
    else if (names.some(name => name.includes(q))) rank = 3;
    else continue;
    hits.push({point, rank, i});
  }
  return hits.sort((a,b) => a.rank-b.rank || a.i-b.i).slice(0, limit).map(hit => hit.point);
}
/**
 * Resolve exact identifiers or names without hiding ambiguous matches.
 * Unlike search(), this never chooses a candidate from a partial match.
 */
export function resolvePoint(query, opts = {}) {
  const {channel} = options(opts);
  if ('limit' in opts) throw new TypeError('resolvePoint does not accept limit');
  const matches = lookup(query, channel ? {meridian: channel.code} : {});
  if (matches.length === 1) return {status: 'match', point: matches[0]};
  if (matches.length > 1) return {status: 'ambiguous', candidates: matches};
  return {status: 'not-found'};
}
/**
 * Validate a list of codes in order. Duplicate inputs remain separate and
 * invalid inputs are reported rather than dropped or guessed.
 */
export function resolveCodes(inputs) {
  if (!Array.isArray(inputs)) throw new TypeError('inputs must be an array');
  return Array.from(inputs, input => {
    const point = getPoint(input);
    return point ? {input, status: 'match', point} : {input, status: 'not-found'};
  });
}
export const count = points.length;
