import { readFileSync } from 'node:fs';

// Each raia call carries only the rules file for its own task: raia/tasks/<name>.md.
// vercel.json lists raia/tasks/** under includeFiles so these files ship with the functions.
const cache = {};

export function taskRules(name) {
  if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`Bad task name: ${name}`);
  if (!(name in cache)) cache[name] = readFileSync(new URL(`../raia/tasks/${name}.md`, import.meta.url), 'utf8').trim();
  return cache[name];
}
