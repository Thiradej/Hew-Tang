// Today's date as YYYY-MM-DD in the user's local timezone (what <input type="date"> expects)
export function todayISO(): string {
  return daysAgoISO(0);
}

export function daysAgoISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

// '2026-09-28' -> '28 Sep'
export function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

// Newest first
export function byDateDesc<T extends { date: string; id: number }>(a: T, b: T): number {
  return b.date.localeCompare(a.date) || b.id - a.id;
}
