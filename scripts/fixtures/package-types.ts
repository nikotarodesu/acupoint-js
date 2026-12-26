// Compiled, never executed, from the temporary installed-package consumer.
// A type regression must fail even if the runtime tests still pass.
import {
  count, meridians, getMeridian, normalizeCode, getPoint, listPoints,
  lookup, search, resolvePoint, resolveCodes,
  type Acupoint, type Meridian, type MeridianCode, type PointCode,
  type QueryOptions, type PointResolution, type CodeResolution
} from '@nikotarodesu/acupoint-js';

const total: number = count;
const channels: readonly Meridian[] = meridians;
const channel: Meridian | undefined = getMeridian('SJ');
const code: PointCode | undefined = normalizeCode('SJ5');
const point: Acupoint | undefined = code && getPoint(code);
const options: QueryOptions = { meridian: 'TE', limit: 2 };
const found: Acupoint[] = listPoints(options);
const exact: Acupoint[] = lookup('内関');
const matches: Acupoint[] = search('ごうこく', options);
const member: MeridianCode = 'TE';

const resolution: PointResolution = resolvePoint('Futu', { meridian: 'ST' });
switch (resolution.status) {
  case 'match': {
    const value: Acupoint = resolution.point;
    const identifier: PointCode = value.code;
    // @ts-expect-error A unique match cannot expose ambiguous candidates.
    resolution.candidates;
    break;
  }
  case 'ambiguous': {
    const values: Acupoint[] = resolution.candidates;
    // @ts-expect-error An ambiguous result has no chosen point.
    resolution.point;
    break;
  }
  case 'not-found':
    // @ts-expect-error A missing result has no point.
    resolution.point;
    break;
  default: {
    // Exhaustive discriminant checking protects consumers against silent changes.
    const exhaustive: never = resolution;
  }
}
const originalInputs = ['SJ5', 'LU12', null, 42] as const;
const batch: CodeResolution[] = resolveCodes(originalInputs);
for (const row of batch) {
  const input: unknown = row.input;
  if (row.status === 'match') {
    const item: Acupoint = row.point;
  } else {
    // @ts-expect-error A missing result must be handled before accessing point.
    row.point;
  }
}

// @ts-expect-error An unsupported channel is not a canonical MeridianCode.
const invalidMeridian: MeridianCode = 'SJ';
// @ts-expect-error Canonical point code types never contain alias prefixes.
const invalidCode: PointCode = 'SJ5';
// @ts-expect-error Public API expects a string query.
search(42);
// @ts-expect-error Limit is deliberately excluded to preserve ambiguity.
resolvePoint('Futu', { limit: 1 });
// @ts-expect-error The collection must be an array.
resolveCodes('LI4');
// @ts-expect-error Records are immutable.
found[0].code = 'LU1';
// @ts-expect-error The channel collection is immutable.
channels.push(channels[0]);
// @ts-expect-error Channel alias lists are immutable.
channels[0].aliases.push('ZZ');
