export type MeridianCode = 'LU' | 'LI' | 'ST' | 'SP' | 'HT' | 'SI' | 'BL' | 'KI' | 'PC' | 'TE' | 'GB' | 'LR' | 'GV' | 'CV';
export type PointCode = `${MeridianCode}${number}`;
export interface Acupoint {
  readonly code: PointCode;
  readonly meridian: MeridianCode;
  readonly number: number;
  readonly nameJa: string;
  readonly kana: string;
  /** Romanized Mandarin name without required tone marks. */
  readonly pinyin: string;
}
export interface Meridian {
  readonly code: MeridianCode;
  readonly nameEn: string;
  readonly nameJa: string;
  readonly count: number;
  readonly aliases: readonly string[];
}
export interface QueryOptions {
  /** Canonical meridian code or supported alias. */
  meridian?: string;
  /** Integer between 0 and 361; default 361. */
  limit?: number;
}
export const count: number;
export const meridians: readonly Meridian[];
export function getMeridian(code: string): Meridian | undefined;
export function normalizeCode(input: string): PointCode | undefined;
export function getPoint(code: string): Acupoint | undefined;
export function listPoints(opts?: QueryOptions): Acupoint[];
export function lookup(query: string, opts?: QueryOptions): Acupoint[];
export function search(query: string, opts?: QueryOptions): Acupoint[];
export type PointResolution =
  | { status: 'match'; point: Acupoint }
  | { status: 'ambiguous'; candidates: Acupoint[] }
  | { status: 'not-found' };
export type CodeResolution =
  | { input: unknown; status: 'match'; point: Acupoint }
  | { input: unknown; status: 'not-found' };
export function resolvePoint(query: string, opts?: Pick<QueryOptions, 'meridian'>): PointResolution;
export function resolveCodes(inputs: readonly unknown[]): CodeResolution[];
