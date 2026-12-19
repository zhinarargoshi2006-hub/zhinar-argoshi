import type { CefrLevel, DictionaryCategory, PartOfSpeech } from '../types/index.ts';

// Compact 15-language tuple order:
// [en, ku, badini, ar, tr, fa, de, fr, ru, zh, ja, ko, it, es, pt]
export type Lang15Tuple = readonly [
  string, string, string, string, string,
  string, string, string, string, string,
  string, string, string, string, string
];

// [id, cefr, category, pos, phoneticEn, svgKind, synonymsCsv, antonymsCsv, collocationEn, lang15Tuple]
export type DictRow = readonly [
  string,
  CefrLevel,
  DictionaryCategory,
  PartOfSpeech,
  string,
  string,
  string,
  string,
  string,
  Lang15Tuple
];
