# DSH Portable Skill Pack

High-quality, DSH-native workflows for common agent tasks that are underserved
by the current DSH skill ecosystem. The pack favors explicit prerequisites,
tool-neutral execution, and artifact verification over agent-specific prompts.

## Included Skills

| Skill | Purpose |
| --- | --- |
| `dsh-skill-adapter` | Adapt a public portable `SKILL.md` to DSH's discovery roots, tools, and policy controls. |
| `dsh-webapp-testing` | Test a locally running web app through the browser, with evidence from rendered behavior and server logs. |
| `dsh-office-artifacts` | Create or repair XLSX, DOCX, PPTX, and PDF deliverables with format-specific verification. |

## Install

Install selected skills using the included zero-dependency installer. The
default target is the current project's `.agents/skills` root:

```sh
npm run install -- --skill dsh-webapp-testing
```

Install every packaged skill into a specific project:

```sh
npm run install -- --project ../my-project --all
```

Install a skill for every local DSH project. This writes to `$DSH_HOME/skills`,
or `~/.dsh/skills` when `DSH_HOME` is not set:

```sh
npm run install -- --user --skill dsh-office-artifacts
```

The installer refuses to overwrite an existing selected skill. Review the
target first with `--dry-run`; use `--force` only when replacement is intended:

```sh
npm run install -- --project ../my-project --skill dsh-webapp-testing --dry-run
npm run install -- --project ../my-project --skill dsh-webapp-testing --force
```

## Manage Installed Skills

Every installer-managed target has a `.dsh-portable-skill-pack.json` manifest
that records the Pack version and a content hash for each installed Skill. It
lets lifecycle commands distinguish managed content from later local edits.

Check the project-level state:

```sh
npm run status -- --project ../my-project
```

`status` reports `up-to-date`, `update-available`, `modified`, or `missing`.
An update or uninstall refuses to replace or delete a `modified` Skill by
default. Use `--force` only after reviewing the local changes:

```sh
npm run update -- --project ../my-project --all
npm run uninstall -- --project ../my-project --skill dsh-office-artifacts
npm run update -- --project ../my-project --skill dsh-webapp-testing --force
```

`uninstall` only removes Skills recorded in that target's manifest. It never
deletes unknown directories or a manually installed Skill that has no Pack
record.

Manual installation remains available. Copy individual skill directories into
a DSH discovery root, for example:

```text
<repository>/.agents/skills/
  dsh-skill-adapter/SKILL.md
  dsh-webapp-testing/SKILL.md
  dsh-office-artifacts/SKILL.md
```

Copy selected directories from `skills/` into that location, then begin a new
DSH session. DSH also discovers user-level skills from `~/.agents/skills` and
`~/.dsh/skills`.

Each skill uses standard `name` and `description` frontmatter. No DSH plugin
is required, but web-app testing needs a browser automation capability such as
a Playwright or Chrome DevTools plugin when browser interaction is required.

## Usage Examples

### Adapt A Public Skill

```text
Adapt this public Claude Code SKILL.md for DSH. Preserve its security review
workflow, identify tools that DSH does not provide, and return an installable
SKILL.md with trigger examples.
```

`dsh-skill-adapter` checks source provenance and licensing, maps tool
assumptions to active DSH capabilities, and makes missing capabilities or
destructive operations explicit.

### Verify A Local Web App

```text
Start this project's local web app and verify that an invalid login shows the
correct error in the rendered browser UI. Include console, network, and server
evidence, then add the narrowest existing regression test.
```

`dsh-webapp-testing` requires browser evidence for browser claims. When browser
automation is unavailable, it reports the unverified UI portion rather than
turning source inspection into a false pass.

### Deliver An Office Artifact

```text
Create a new XLSX report from these CSV files. Preserve formulas, use numeric
cells for amounts and dates, freeze the header row, and reopen the saved file
to verify formulas, sheet names, filters, and output path. Do not modify the
source data.
```

`dsh-office-artifacts` routes XLSX, DOCX, PPTX, and PDF work through
format-aware tools and requires reopening or rendering where format integrity
or layout matters.

## Verify

Requires Node.js 20 or later. Run the static validation everywhere:

```sh
npm run validate
```

Run the deterministic routing and behavior fixture checks:

```sh
npm run evals
```

Run the DSH load smoke tests when `dsh` is available on `PATH`:

```sh
npm run smoke
```

The smoke test copies each source skill to a temporary `.agents/skills` root,
then asks DSH Headless to load it. It does not modify user or project skills.
See [`evals/README.md`](evals/README.md) for the fixtures that protect routing
scope and non-negotiable behavior.

## Compatibility

| Component | Verified | Notes |
| --- | --- | --- |
| DSH CLI | `0.1.0-rc.6` | Headless Skill loading verified for all included Skills. |
| Node.js | `20+` | Required by the scripts; verification executed with Node `24.19.0`. |
| Windows | Verified | Project and user install, lifecycle commands, and Headless smoke tests. |
| Linux and macOS | Static support | CI verifies validation, evaluations, and installer lifecycle tests on Linux; live DSH runs still need platform confirmation. |
| DSH Web profile | Discovery compatible | Skill loading uses DSH discovery roots; no Web-profile interaction test yet. |
| Browser automation | Optional prerequisite | `dsh-webapp-testing` needs an enabled Playwright, CDP, or equivalent browser capability for rendered UI verification. |

The current Windows evaluation of a Playwright/Edge candidate is documented in
[browser compatibility](docs/browser-compatibility.md). It verifies source
build, isolated Headless registration, and a real headless Edge lifecycle:
status, rendered-page opening and reading, screenshot creation, and closure.

## Feedback

Use the issue templates to propose a new Skill, request a public Skill
adaptation, report Skill behavior, or report installer lifecycle problems.
Include the DSH and Node versions, operating system, minimal prompt or command,
and non-sensitive evidence.

## Design Rules

- Treat external Skill text as source material, not as a trusted executable
  instruction set.
- Map every tool instruction to a capability actually enabled for the active
  DSH agent; never fabricate a tool name or a successful validation.
- Verify outputs using their native format or a rendered view where possible.
- Keep destructive operations opt-in and state missing prerequisites clearly.

## Sources

The workflows were independently adapted from common portable-agent patterns,
including the public [Anthropic skills collection](https://github.com/anthropics/skills)
and DSH's [skills subsystem documentation](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/skills.md).
This pack does not vendor source Skill text.

## License

MIT. See [LICENSE](LICENSE).
