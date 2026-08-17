import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-skill-pack-install-'));
const projectRoot = path.join(temporaryRoot, 'project');
const skillRoot = path.join(projectRoot, '.agents', 'skills');
const dshHome = path.join(temporaryRoot, 'dsh-home');

function run(args, environment = {}) {
  return spawnSync(process.execPath, ['scripts/install.mjs', ...args], { cwd: root, encoding: 'utf8', env: { ...process.env, ...environment } });
}

function expectSuccess(result, label) {
  if (result.status !== 0) throw new Error(`${label} failed: ${result.stderr}`);
}

function expectFailure(result, label) {
  if (result.status === 0) throw new Error(`${label} unexpectedly succeeded.`);
}

function expectOutput(result, expected, label) {
  if (!result.stdout.includes(expected)) throw new Error(`${label} did not contain ${expected}: ${result.stdout}`);
}

try {
  expectSuccess(run(['--project', projectRoot, '--skill', 'dsh-skill-adapter']), 'project install');
  const adapterFile = path.join(skillRoot, 'dsh-skill-adapter', 'SKILL.md');
  if (!fs.existsSync(adapterFile) || !fs.existsSync(path.join(skillRoot, '.dsh-portable-skill-pack.json'))) throw new Error('Install did not create a skill and manifest.');
  expectOutput(run(['status', '--project', projectRoot]), 'dsh-skill-adapter: up-to-date', 'initial status');

  expectFailure(run(['--project', projectRoot, '--skill', 'dsh-skill-adapter']), 'overwrite protection');
  fs.appendFileSync(adapterFile, '\nLocal edit.\n');
  expectOutput(run(['status', '--project', projectRoot]), 'dsh-skill-adapter: modified', 'modified status');
  expectFailure(run(['update', '--project', projectRoot]), 'modified update protection');
  expectFailure(run(['uninstall', '--project', projectRoot]), 'modified uninstall protection');
  expectSuccess(run(['update', '--project', projectRoot, '--force']), 'forced update');
  expectOutput(run(['status', '--project', projectRoot]), 'dsh-skill-adapter: up-to-date', 'updated status');
  expectSuccess(run(['uninstall', '--project', projectRoot]), 'managed uninstall');
  if (fs.existsSync(path.join(skillRoot, 'dsh-skill-adapter')) || fs.existsSync(path.join(skillRoot, '.dsh-portable-skill-pack.json'))) throw new Error('Uninstall did not remove managed files.');

  expectSuccess(run(['--user', '--skill', 'dsh-office-artifacts'], { DSH_HOME: dshHome }), 'user install');
  if (!fs.existsSync(path.join(dshHome, 'skills', 'dsh-office-artifacts', 'SKILL.md'))) throw new Error('User install did not respect DSH_HOME.');
  const dryRunRoot = path.join(temporaryRoot, 'dry-run');
  expectSuccess(run(['--project', dryRunRoot, '--skill', 'dsh-webapp-testing', '--dry-run']), 'dry run');
  if (fs.existsSync(dryRunRoot)) throw new Error('Dry run created a target directory.');
  expectFailure(run(['--project', projectRoot, '--skill', 'not-a-skill']), 'unknown skill rejection');
  console.log('installer lifecycle tests passed');
} finally {
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}
