export function formatDate(iso: string | undefined | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}

export function formatDateTime(iso: string | undefined | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(d);
}

function parseDay(day: string): [number, number, number] | null {
  const parts = day.split('-');
  if (parts.length !== 3) return null;
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  const d = Number(parts[2]);
  if (![y, m, d].every((n) => Number.isFinite(n))) return null;
  return [y, m, d];
}

export function formatDayLong(day: string): string {
  const p = parseDay(day);
  if (!p) return day;
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(p[0], p[1] - 1, p[2]));
}

export function formatDayShort(day: string): string {
  const p = parseDay(day);
  if (!p) return day;
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(p[0], p[1] - 1, p[2]));
}

export function pluralise(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

export function titleCase(val: string): string {
  return val
    .trim()
    .split(/\s+/)
    .map((w) => (w ? `${w[0]?.toUpperCase() ?? ''}${w.slice(1).toLowerCase()}` : ''))
    .join(' ');
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? '';
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(Math.max(n, min), max);
}
