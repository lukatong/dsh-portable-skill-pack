import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';

const skillRoot = path.join(process.cwd(), 'skills');
const skills = fs.readdirSync(skillRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

function runDsh(args, options = {}) {
  if (process.platform === 'win32') {
    return spawnSync(process.env.ComSpec ?? 'cmd.exe', ['/d', '/s', '/c', `dsh ${args.join(' ')}`], options);
  }
  return spawnSync('dsh', args, options);
}

const version = runDsh(['--version'], { encoding: 'utf8' });
if (version.error || version.status !== 0) {
  throw new Error('DSH CLI is required on PATH. Install it with npm install --global @deepseek-ai/dsh.');
}

const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-skill-pack-'));
const installedRoot = path.join(temporaryRoot, '.agents', 'skills');

try {
  fs.mkdirSync(installedRoot, { recursive: true });
  for (const skill of skills) {
    fs.cpSync(path.join(skillRoot, skill), path.join(installedRoot, skill), { recursive: true });
  }

  for (const skill of skills) {
    const source = fs.readFileSync(path.join(skillRoot, skill, 'SKILL.md'), 'utf8');
    const title = source.match(/^# (.+)$/m)?.[1];
    const result = runDsh(
      ['--profile', 'headless', `Load the ${skill} skill and reply only with its exact title.`],
      {
        cwd: temporaryRoot,
        encoding: 'utf8',
        timeout: 120000,
      },
    );

    if (result.error || result.status !== 0) {
      throw new Error(`${skill}: DSH headless load failed: ${result.stderr || result.error?.message || 'unknown error'}`);
    }
    const response = result.stdout.trim();
    if (!response || (!response.includes(skill) && (!title || !response.includes(title)))) {
      throw new Error(`${skill}: unexpected load response: ${result.stdout.trim()}`);
    }

    console.log(`smoke tested ${skill}`);
  }
} finally {
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}
