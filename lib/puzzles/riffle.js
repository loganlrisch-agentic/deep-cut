// Riffle: guess the day's music word. Words run from 4 to 8 letters, and you get as many guesses as letters.
const clip = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '');

// The length for each day of a week-long cycle, so the week mixes short and long words.
const CYCLE = [5, 4, 6, 7, 5, 8, 6];
export function lengthFor(date) {
  const day = Math.floor(Date.parse(`${date}T12:00:00Z`) / 86400000);
  return CYCLE[((day % CYCLE.length) + CYCLE.length) % CYCLE.length];
}

export default {
  id: 'riffle',
  name: 'Riffle',
  task: 'riffle',
  launch: '2026-11-04',
  recentDays: 365,
  // Guesses used (1 up to the word's length), or length + 1 for not solved. Lengths run 4 to 8.
  scores: [1, 2, 3, 4, 5, 6, 7, 8, 9],

  recentOf: (record) => [record.puzzle.word],

  buildPrompt(date, recent, rules) {
    return [
      ...(rules ? [rules, '', '---', ''] : []),
      'TASK: RIFFLE',
      `Date: ${date}`,
      `Letters: ${lengthFor(date)}`,
      recent.length ? `Recent words (do not use these): ${recent.slice(0, 365).join(', ')}` : 'Recent words: none yet.',
    ].join('\n');
  },

  parse(o, { recent = [], date } = {}) {
    const word = String(o.word ?? '').trim().toUpperCase();
    const want = date ? lengthFor(date) : word.length;
    if (!/^[A-Z]+$/.test(word)) throw new Error(`"word" must use only the letters A to Z, but it was "${o.word}"`);
    if (word.length !== want) throw new Error(`"word" must be exactly ${want} letters, but ${word} has ${word.length}`);
    if (recent.includes(word)) throw new Error(`${word} was used recently`);
    const hint = clip(o.hint, 80);
    if (!hint) throw new Error('"hint" is missing');
    return { word, length: word.length, guesses: word.length, hint, fact: clip(o.fact, 200) };
  },
};
