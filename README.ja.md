# Acupoint JS

経穴の識別・検索・データ連携を目的とする、実行時の依存パッケージ不要の JavaScript ライブラリ。14経脈361経穴のコード、日本語名、かな、ピンインを収録しています。

[English README](README.md) · [データ出典](DATA_SOURCES.md)

**教育・用語整理の開発者向けツールです。** 取穴部位、刺鍼手技、適応、治療効果、診断・施術の提案は提供しません。

## 導入

Node.js 18 以上、ES Modules に対応します。GitHubから直接導入できます（npm レジストリには未公開）。

```sh
npm install github:nikotarodesu/acupoint-js
```

```js
import { getPoint, normalizeCode, lookup, search, listPoints, resolvePoint, resolveCodes } from '@nikotarodesu/acupoint-js';

getPoint('LI4'); // 合谷
normalizeCode('SJ5'); // TE5
search('ごうこく'); // 合谷
search('ゴウコク'); // 合谷
search('hé gǔ'); // 合谷
lookup('内関'); // PC6 の配列
listPoints({ meridian: 'LU' }); // 肺経11穴
resolvePoint('Futu'); // LI18 と ST32 の候補（曖昧）
resolvePoint('Futu', { meridian: 'ST' }); // ST32 に一意に解決
resolveCodes(['SJ5', 'LU12']); // TE5、範囲外
```

## 特徴

- 正式コードの検証と、限定的な互換表記の変換（SJ・TB・TH → TE など）
- 日本語・かな・ピンインで検索、完全一致と部分一致の区別
- 経脈フィルター、結果件数指定
- 曖昧な名前を明示する完全一致解決、一括コード検証（[導入例](examples/integration.md)）
- TypeScript型定義、JSONデータ、CLI、ブラウザサンプル
- 通信不要・実行時依存ゼロ

表記の正確性に関する指摘は出典を添えてIssueからお知らせください。361件の構造検証と検索テストは実施済みですが、各名称の独立した全件照合は未実施です。

`npm run check` でローカル検証できます。`npm run check:package` では実際のnpm配布用tarballを一時プロジェクトへオフライン導入し、公開ESM・JSONのエクスポート、型定義ファイルの同梱、CLIを確認します。開発用の `npm ci --prefix scripts/typecheck` 実行後に `npm run check:package -- --types` を実行すれば、実際にインストールしたパッケージに対するNodeNext・Bundler両方式の厳密なTypeScript型チェックもできます。実行時依存は引き続きゼロです。ライセンスはMITで、別プロジェクトであるはり太郎のサイトや有料教材には適用されません。
