import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';

const packRoot = process.cwd();
const sourceRoot = path.join(packRoot, 'skills');
const namePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function usage() {
  console.log(`Usage: node scripts/install.mjs [options]

Install DSH Portable Skill Pack skills into a DSH discovery root.

Options:
  --project [path]  Install to <path>/.agents/skills (default: current directory).
  --user            Install to $DSH_HOME/skills (default: ~/.dsh/skills).
  --skill <name>    Install one skill. Repeat to select multiple skills.
  --all             Install every skill (default when --skill is omitted).
  --force           Replace an existing selected skill directory.
  --dry-run         Print planned changes without writing files.
  --help            Show this help.`);
}

function fail(message) {
  console.error(`Error: ${message}`);
  process.exitCode = 1;
}

function getAvailableSkills() {
  if (!fs.existsSync(sourceRoot)) {
    throw new Error('Missing packaged skills directory. Run this command from the pack repository root.');
  }

  return fs.readdirSync(sourceRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => fs.existsSync(path.join(sourceRoot, name, 'SKILL.md')))
    .sort();
}

function parseArgs(args) {
  const options = { project: process.cwd(), skills: [], force: false, dryRun: false, user: false };

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (argument === '--help') return { help: true };
    if (argument === '--user') {
      options.user = true;
      continue;
    }
    if (argument === '--force') {
      options.force = true;
      continue;
    }
    if (argument === '--dry-run') {
      options.dryRun = true;
      continue;
    }
    if (argument === '--all') continue;
    if (argument === '--project') {
      const next = args[index + 1];
      if (next && !next.startsWith('--')) {
        options.project = path.resolve(next);
        index += 1;
      }
      continue;
    }
    if (argument === '--skill') {
      const name = args[index + 1];
      if (!name || name.startsWith('--')) throw new Error('--skill requires a skill name.');
      options.skills.push(name);
      index += 1;
      continue;
    }
    throw new Error(`Unknown option: ${argument}`);
  }

  if (options.user && options.project !== process.cwd()) {
    throw new Error('--user and --project cannot be used together.');
  }
  return options;
}

try {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    usage();
  } else {
    const available = getAvailableSkills();
    const selected = options.skills.length === 0 ? available : [...new Set(options.skills)].sort();
    const unknown = selected.filter((name) => !available.includes(name) || !namePattern.test(name));
    if (unknown.length > 0) throw new Error(`Unknown skill: ${unknown.join(', ')}`);

    const targetRoot = options.user
      ? path.join(process.env.DSH_HOME || path.join(os.homedir(), '.dsh'), 'skills')
      : path.join(options.project, '.agents', 'skills');
    const conflicts = selected.filter((name) => fs.existsSync(path.join(targetRoot, name)));
    if (conflicts.length > 0 && !options.force) {
      throw new Error(`Refusing to overwrite existing skill(s): ${conflicts.join(', ')}. Re-run with --force to replace them.`);
    }

    for (const name of selected) {
      const source = path.join(sourceRoot, name);
      const target = path.join(targetRoot, name);
      console.log(`${options.dryRun ? 'would install' : 'installing'} ${name} -> ${target}`);
      if (!options.dryRun) {
        fs.mkdirSync(targetRoot, { recursive: true });
        fs.rmSync(target, { recursive: true, force: true });
        fs.cpSync(source, target, { recursive: true });
      }
    }

    console.log(options.dryRun ? 'No files were changed.' : 'Installation complete. Start a new DSH session to load the skills.');
  }
} catch (error) {
  fail(error.message);
}
