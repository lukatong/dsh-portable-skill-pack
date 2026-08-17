import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = path.join(process.cwd(), 'skills');
const namePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

if (!fs.existsSync(root)) {
  throw new Error('Missing skills directory.');
}

const directories = fs.readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

if (directories.length === 0) {
  throw new Error('The skills directory is empty.');
}

for (const directory of directories) {
  const file = path.join(root, directory, 'SKILL.md');
  if (!fs.existsSync(file)) {
    throw new Error(`${directory}: missing SKILL.md`);
  }

  const content = fs.readFileSync(file, 'utf8');
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!match) {
    throw new Error(`${directory}: missing opening YAML frontmatter`);
  }

  const fields = Object.fromEntries(match[1].split(/\r?\n/).flatMap((line) => {
    const field = line.match(/^([A-Za-z][A-Za-z0-9_-]*):\s*(.*)$/);
    return field ? [[field[1], field[2].trim()]] : [];
  }));

  if (!fields.name || !fields.description) {
    throw new Error(`${directory}: name and description are required`);
  }
  if (!namePattern.test(fields.name)) {
    throw new Error(`${directory}: invalid name ${fields.name}`);
  }
  if (fields.name !== directory) {
    throw new Error(`${directory}: directory must match frontmatter name ${fields.name}`);
  }

  console.log(`validated ${directory}`);
}
