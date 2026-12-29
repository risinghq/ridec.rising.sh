const MONTHS_FRESH = 12;

/** `asOf` is "2026" or "2026-12". A year alone counts from its January, and no date is old. */
export function isFresh(asOf: string | undefined, today = new Date()): boolean {
  if (!asOf) return false;

  const [year, month = 1] = asOf.split("-").map(Number);
  const age = (today.getUTCFullYear() - year) * 12 + today.getUTCMonth() + 1 - month;

  return age <= MONTHS_FRESH;
}
