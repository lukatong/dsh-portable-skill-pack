import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';

const packRoot = process.cwd();
const sourceRoot = path.join(packRoot, 'skills');
const packageInfo = JSON.parse(fs.readFileSync(path.join(packRoot, 'package.json'), 'utf8'));
const manifestName = '.dsh-portable-skill-pack.json';
const namePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const commands = new Set(['install', 'status', 'uninstall', 'update']);

function usage() {
  console.log(`Usage: node scripts/install.mjs [command] [options]

Manage DSH Portable Skill Pack skills in a DSH discovery root.

Commands:
  install     Copy selected skills and register their content hashes (default).
  status      Report registered skills as up-to-date, modified, missing, or update-available.
  update      Replace registered skills when source content changed.
  uninstall   Remove only registered, unmodified skills.

Options:
  --project [path]  Target <path>/.agents/skills (default: current directory).
  --user            Target $DSH_HOME/skills (default: ~/.dsh/skills).
  --skill <name>    Select one skill. Repeat to select multiple skills.
  --all             Select all packaged skills for install, or all managed skills for update/uninstall/status.
  --force           Permit replacing or deleting a modified selected skill.
  --dry-run         Print planned changes without writing files.
  --help            Show this help.`);
}

function getAvailableSkills() {
  if (!fs.existsSync(sourceRoot)) throw new Error('Missing packaged skills directory. Run this command from the pack repository root.');
  return fs.readdirSync(sourceRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(sourceRoot, entry.name, 'SKILL.md')))
    .map((entry) => entry.name)
    .sort();
}

function parseArgs(args) {
  const options = { command: 'install', project: process.cwd(), skills: [], force: false, dryRun: false, user: false };
  let index = 0;
  if (commands.has(args[0])) {
    options.command = args[0];
    index = 1;
  }

  for (; index < args.length; index += 1) {
    const argument = args[index];
    if (argument === '--help') return { help: true };
    if (argument === '--user') options.user = true;
    else if (argument === '--force') options.force = true;
    else if (argument === '--dry-run') options.dryRun = true;
    else if (argument === '--all') continue;
    else if (argument === '--project') {
      const next = args[index + 1];
      if (next && !next.startsWith('--')) {
        options.project = path.resolve(next);
        index += 1;
      }
    } else if (argument === '--skill') {
      const name = args[index + 1];
      if (!name || name.startsWith('--')) throw new Error('--skill requires a skill name.');
      options.skills.push(name);
      index += 1;
    } else throw new Error(`Unknown option: ${argument}`);
  }

  if (options.user && options.project !== process.cwd()) throw new Error('--user and --project cannot be used together.');
  return options;
}

function directoryHash(directory) {
  const files = [];
  function visit(current) {
    for (const entry of fs.readdirSync(current, { withFileTypes: true }).sort((left, right) => left.name.localeCompare(right.name))) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) visit(fullPath);
      else if (entry.isFile()) files.push([path.relative(directory, fullPath).split(path.sep).join('/'), fs.readFileSync(fullPath)]);
    }
  }
  visit(directory);
  const hash = crypto.createHash('sha256');
  for (const [relativePath, content] of files) hash.update(`${relativePath}\0`).update(content).update('\0');
  return hash.digest('hex');
}

function readManifest(targetRoot) {
  const file = path.join(targetRoot, manifestName);
  if (!fs.existsSync(file)) return { format: 1, pack: packageInfo.name, skills: {} };
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    throw new Error(`Cannot parse ${file}. Fix or remove it before managing skills.`);
  }
  if (parsed.format !== 1 || parsed.pack !== packageInfo.name || !parsed.skills || typeof parsed.skills !== 'object') {
    throw new Error(`Unsupported manifest format in ${file}.`);
  }
  return parsed;
}

function writeManifest(targetRoot, manifest, dryRun) {
  const file = path.join(targetRoot, manifestName);
  if (dryRun) return;
  if (Object.keys(manifest.skills).length === 0) {
    fs.rmSync(file, { force: true });
    return;
  }
  fs.mkdirSync(targetRoot, { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(manifest, null, 2)}\n`);
}

function selectedNames(options, available, manifest) {
  const defaults = options.command === 'install' ? available : Object.keys(manifest.skills).sort();
  const selected = options.skills.length === 0 ? defaults : [...new Set(options.skills)].sort();
  const valid = options.command === 'install' ? available : Object.keys(manifest.skills);
  const unknown = selected.filter((name) => !namePattern.test(name) || !valid.includes(name));
  if (unknown.length > 0) throw new Error(`${options.command} cannot manage unknown skill(s): ${unknown.join(', ')}`);
  return selected;
}

function installedState(targetRoot, name, record, sourceHash) {
  const target = path.join(targetRoot, name);
  if (!fs.existsSync(target)) return 'missing';
  const installedHash = directoryHash(target);
  if (installedHash !== record.hash) return 'modified';
  return sourceHash && sourceHash !== record.hash ? 'update-available' : 'up-to-date';
}

function copySkill(source, target) {
  fs.rmSync(target, { recursive: true, force: true });
  fs.cpSync(source, target, { recursive: true });
}

function run(options) {
  const available = getAvailableSkills();
  const targetRoot = options.user
    ? path.join(process.env.DSH_HOME || path.join(os.homedir(), '.dsh'), 'skills')
    : path.join(options.project, '.agents', 'skills');
  const manifest = readManifest(targetRoot);
  const selected = selectedNames(options, available, manifest);

  if (options.command === 'status') {
    if (selected.length === 0) console.log(`No ${packageInfo.name} skills are registered in ${targetRoot}.`);
    for (const name of selected) {
      const source = path.join(sourceRoot, name);
      const sourceHash = fs.existsSync(source) ? directoryHash(source) : undefined;
      console.log(`${name}: ${installedState(targetRoot, name, manifest.skills[name], sourceHash)}`);
    }
    return;
  }

  for (const name of selected) {
    const target = path.join(targetRoot, name);
    const record = manifest.skills[name];
    const source = path.join(sourceRoot, name);
    const sourceHash = fs.existsSync(source) ? directoryHash(source) : undefined;
    const state = record ? installedState(targetRoot, name, record, sourceHash) : undefined;

    if (options.command === 'install') {
      if (fs.existsSync(target) && !options.force) {
        throw new Error(`Refusing to overwrite existing skill: ${name}. Re-run with --force to replace it.`);
      }
      console.log(`${options.dryRun ? 'would install' : 'installing'} ${name} -> ${target}`);
      if (!options.dryRun) {
        fs.mkdirSync(targetRoot, { recursive: true });
        copySkill(source, target);
        manifest.skills[name] = { version: packageInfo.version, hash: directoryHash(target) };
      }
    } else if (options.command === 'update') {
      if (!sourceHash) throw new Error(`Cannot update ${name}: it is no longer present in this pack version.`);
      if (state === 'missing' || state === 'modified') {
        if (!options.force) throw new Error(`Refusing to update ${name}: installed state is ${state}. Re-run with --force to replace it.`);
      }
      if (state === 'up-to-date') {
        console.log(`${name} is already up-to-date.`);
      } else {
        console.log(`${options.dryRun ? 'would update' : 'updating'} ${name} -> ${target}`);
        if (!options.dryRun) {
          fs.mkdirSync(targetRoot, { recursive: true });
          copySkill(source, target);
          manifest.skills[name] = { version: packageInfo.version, hash: directoryHash(target) };
        }
      }
    } else if (options.command === 'uninstall') {
      if (state === 'modified' && !options.force) {
        throw new Error(`Refusing to uninstall modified skill: ${name}. Re-run with --force to remove it.`);
      }
      console.log(`${options.dryRun ? 'would uninstall' : 'uninstalling'} ${name} from ${target}`);
      if (!options.dryRun) {
        fs.rmSync(target, { recursive: true, force: true });
        delete manifest.skills[name];
      }
    }
  }

  writeManifest(targetRoot, manifest, options.dryRun);
  console.log(options.dryRun ? 'No files were changed.' : `${options.command[0].toUpperCase()}${options.command.slice(1)} complete.`);
}

try {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) usage();
  else run(options);
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
}
