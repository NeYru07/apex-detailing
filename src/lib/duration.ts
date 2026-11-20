export interface DaysRange {
  min: number;
  max: number;
}

export function parseDuration(raw: string): DaysRange | null {
  const nums = raw
    .match(/\d+(?:[.,]\d+)?/g)
    ?.map((n) => Number(n.replace(",", ".")));
  if (!nums?.length) return null;
  const k = /час/i.test(raw) ? 1 / 8 : 1;
  return { min: Math.min(...nums) * k, max: Math.max(...nums) * k };
}

export function sumDurations(raws: string[]): DaysRange | null {
  const parsed = raws
    .map(parseDuration)
    .filter((d): d is DaysRange => d !== null);
  if (parsed.length === 0) return null;
  return {
    min: parsed.reduce((s, d) => s + d.min, 0),
    max: parsed.reduce((s, d) => s + d.max, 0),
  };
}

export function pluralDays(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "день";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "дня";
  return "дней";
}

export function formatDays(range: DaysRange): string {
  const min = Math.max(1, Math.ceil(range.min));
  const max = Math.max(min, Math.ceil(range.max));
  return min === max
    ? `${min} ${pluralDays(max)}`
    : `${min}–${max} ${pluralDays(max)}`;
}
