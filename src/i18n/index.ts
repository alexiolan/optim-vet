import { ro } from './ro.ts';
import type { Dict } from './ro.ts';
import { ru } from './ru.ts';

export type Locale = 'ro' | 'ru';
export type { Dict } from './ro.ts';
export const locales: readonly Locale[] = ['ro', 'ru'];

const dicts: Record<Locale, Dict> = { ro, ru };
export const getDict = (locale: Locale): Dict => dicts[locale];
