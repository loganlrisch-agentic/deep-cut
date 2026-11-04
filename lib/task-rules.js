import { readFileSync } from 'node:fs';

// Each raia call carries only the rules file for its own task.
// vercel.json lists raia/tasks/** under includeFiles so these files ship with the functions.
const FILES = {
  judge: new URL('../raia/tasks/judge.md', import.meta.url),
  generate: new URL('../raia/tasks/generate.md', import.meta.url),
  examples: new URL('../raia/tasks/examples.md', import.meta.url),
};
const cache = {};

export function taskRules(name) {
  if (!(name in cache)) cache[name] = readFileSync(FILES[name], 'utf8').trim();
  return cache[name];
}
