export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function uid(prefix = ''): string {
  const rand = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);
  return `${prefix}${rand}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‘’'`ʻʼ]/g, '')
    .replace(/[^a-z0-9а-яёқғўҳӣӯҷүөңі]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}
