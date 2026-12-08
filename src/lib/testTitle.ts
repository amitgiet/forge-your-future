// Test titles come from the database and still carry an old brand name. Show the current one without touching the data.
export const displayTestTitle = (value: unknown): string =>
  String(value ?? '')
    .replace(/brahmastra/gi, 'Astra')
    .replace(/\bFLT\b/g, 'Full Test')
    .replace(/\s{2,}/g, ' ')
    .trim();
