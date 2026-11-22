export const toKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const fromKey = (k: string) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const todayKey = () => toKey(new Date());

/** Consecutive finished days ending today (or yesterday, if today isn't done yet). */
export function computeStreak(doneKeys: Set<string>, now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!doneKeys.has(toKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (doneKeys.has(toKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** Stable integer per calendar day, used for daily seeds. */
export const dayNumber = (k: string) => Math.floor(Date.UTC(...(k.split('-').map(Number) as [number, number, number])) / 86400000);
