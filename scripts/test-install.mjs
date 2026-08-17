import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-skill-pack-install-'));
const projectRoot = path.join(temporaryRoot, 'project');
const dshHome = path.join(temporaryRoot, 'dsh-home');

function run(args, environment = {}) {
  return spawnSync(process.execPath, ['scripts/install.mjs', ...args], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, ...environment },
  });
}

function expectSuccess(result, label) {
  if (result.status !== 0) throw new Error(`${label} failed: ${result.stderr}`);
}

function expectFailure(result, label) {
  if (result.status === 0) throw new Error(`${label} unexpectedly succeeded.`);
}

try {
  expectSuccess(run(['--project', projectRoot, '--skill', 'dsh-skill-adapter']), 'project install');
  if (!fs.existsSync(path.join(projectRoot, '.agents', 'skills', 'dsh-skill-adapter', 'SKILL.md'))) {
    throw new Error('Project install did not copy the selected skill.');
  }

  expectFailure(run(['--project', projectRoot, '--skill', 'dsh-skill-adapter']), 'overwrite protection');
  expectSuccess(run(['--project', projectRoot, '--skill', 'dsh-skill-adapter', '--force']), 'forced replacement');
  expectSuccess(run(['--user', '--skill', 'dsh-office-artifacts'], { DSH_HOME: dshHome }), 'user install');
  if (!fs.existsSync(path.join(dshHome, 'skills', 'dsh-office-artifacts', 'SKILL.md'))) {
    throw new Error('User install did not respect DSH_HOME.');
  }

  const dryRun = run(['--project', path.join(temporaryRoot, 'dry-run'), '--skill', 'dsh-webapp-testing', '--dry-run']);
  expectSuccess(dryRun, 'dry run');
  if (fs.existsSync(path.join(temporaryRoot, 'dry-run'))) {
    throw new Error('Dry run created a target directory.');
  }

  expectFailure(run(['--project', projectRoot, '--skill', 'not-a-skill']), 'unknown skill rejection');
  console.log('installer tests passed');
} finally {
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}
