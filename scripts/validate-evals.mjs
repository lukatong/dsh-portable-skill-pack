import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const fixturePath = path.join(root, 'evals', 'skills.json');
const fixtures = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
const skillNames = Object.keys(fixtures).sort();
const normalizeWhitespace = (value) => value.replace(/\s+/g, ' ').trim();

if (skillNames.length === 0) {
  throw new Error('No skill evaluation fixtures found.');
}

for (const skill of skillNames) {
  const fixture = fixtures[skill];
  const sourcePath = path.join(root, 'skills', skill, 'SKILL.md');
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`${skill}: fixture has no matching skill directory`);
  }
  if (!Array.isArray(fixture.shouldMatch) || fixture.shouldMatch.length < 2) {
    throw new Error(`${skill}: provide at least two positive routing prompts`);
  }
  if (!Array.isArray(fixture.shouldNotMatch) || fixture.shouldNotMatch.length < 1) {
    throw new Error(`${skill}: provide at least one near-miss prompt`);
  }
  if (!Array.isArray(fixture.requiredPhrases) || fixture.requiredPhrases.length < 1) {
    throw new Error(`${skill}: provide at least one required behavior phrase`);
  }

  const source = normalizeWhitespace(fs.readFileSync(sourcePath, 'utf8'));
  for (const phrase of fixture.requiredPhrases) {
    if (typeof phrase !== 'string' || !source.includes(normalizeWhitespace(phrase))) {
      throw new Error(`${skill}: missing required behavior phrase: ${phrase}`);
    }
  }

  console.log(`evaluated ${skill}`);
}
