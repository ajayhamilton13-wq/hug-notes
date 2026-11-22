import { dayNumber } from './dates';

export type QType = 'text' | 'feeling' | 'selfcare';
export type Question = { id: string; type: QType };

const SHUFFLED: Question[] = [
  { id: 'happened', type: 'text' },
  { id: 'feeling', type: 'feeling' },
  { id: 'did', type: 'text' },
  { id: 'smile', type: 'text' },
  { id: 'better', type: 'text' },
  { id: 'wish', type: 'text' },
  { id: 'selfcare', type: 'selfcare' },
  { id: 'proud', type: 'text' },
];
const LAST: Question = { id: 'tomorrow', type: 'text' };

export const FEELINGS = [
  { id: 'happy', emoji: '😊' },
  { id: 'calm', emoji: '😌' },
  { id: 'okay', emoji: '😐' },
  { id: 'sad', emoji: '😔' },
  { id: 'stressed', emoji: '😣' },
  { id: 'tired', emoji: '😴' },
];

export const SELFCARE = ['water', 'food', 'move', 'rest', 'talk', 'outside', 'reflect'];

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Questions 1–8 in a random order that is stable for the whole day; question 9 always last. */
export function questionsFor(dateKey: string): Question[] {
  const rand = mulberry32(dayNumber(dateKey));
  const list = [...SHUFFLED];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return [...list, LAST];
}
