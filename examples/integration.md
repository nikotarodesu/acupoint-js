# Integrating with an existing educational catalog

Keep existing educational content and use canonical identifiers for interoperability. This example does not perform clinical evaluation.

```js
import { resolveCodes, resolvePoint } from '@nikotarodesu/acupoint-js';

const catalog = [{ code: 'SJ5', sourceId: 'legacy-1' }, { code: 'LI4', sourceId: 'legacy-2' }];
const validation = resolveCodes(catalog.map(row => row.code));

const joined = catalog.map((row, i) => {
  const result = validation[i];
  return result.status === 'match'
    ? { ...row, canonicalCode: result.point.code }
    : { ...row, issue: 'Unknown code; review manually' };
});
console.log(joined);
```

When converting user-entered names, branch on the discriminated result:

```js
const result = resolvePoint('Futu');
switch (result.status) {
  case 'match': console.log(result.point.code); break;
  case 'ambiguous': console.log(result.candidates.map(p => p.code)); break;
  case 'not-found': console.log('No exact match'); break;
}
```

Do not automatically select the first candidate. Both LI18 and ST32 share this romanized name in the dataset. A meridian filter can be used if the user selects one. Preserve your original record identifiers and audit changes before updating a live database.

## 日本語

既存の教材データを置き換えず、コードだけを正規化・照合できます。名前が複数の経穴に一致するときは自動で一つに決めず、明示的な選択や確認を行ってください。
