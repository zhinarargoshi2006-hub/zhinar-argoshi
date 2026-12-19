import type { ShortStoryItem } from '../types/index.ts';
import { STORIES_A1 } from './storiesA1';
import { STORIES_A2 } from './storiesA2';
import { STORIES_B1 } from './storiesB1';
import { STORIES_B2 } from './storiesB2';
import { STORIES_C1 } from './storiesC1';
import { STORIES_C2 } from './storiesC2';

export const SHORT_STORIES_60: ShortStoryItem[] = [
  ...STORIES_A1,
  ...STORIES_A2,
  ...STORIES_B1,
  ...STORIES_B2,
  ...STORIES_C1,
  ...STORIES_C2,
];

export { STORIES_A1, STORIES_A2, STORIES_B1, STORIES_B2, STORIES_C1, STORIES_C2 };
