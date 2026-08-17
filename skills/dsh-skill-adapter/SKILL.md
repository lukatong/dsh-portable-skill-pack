---
name: dsh-skill-adapter
description: Adapt a public portable SKILL.md, Codex skill, Claude skill, or other agent workflow into a DSH-native skill with correct discovery, tool mapping, safety controls, and validation. Use when asked to port, import, convert, adapt, or evaluate an agent skill for DeepSeek Harness.
whenToUse: A user provides a public skill, a repository URL, or a local SKILL.md and wants a DSH-compatible version instead of a verbatim copy.
metadata:
  author: dsh-portable-skill-pack
  version: 0.1.0
---

# DSH Skill Adapter

Convert portable workflows into small, dependable DSH skills. Preserve the
source workflow's useful decision rules and quality checks, but replace all
agent-specific assumptions with capabilities that exist in the active DSH
session.

## Intake

Collect the source skill, its license, source URL and revision, intended user
tasks, required files, external services, commands, and tools. Inspect the
source rather than relying on its README summary.

Do not port a skill verbatim when its license, provenance, or permitted reuse
is unclear. Summarize the underlying workflow independently in that case.

## Adaptation Procedure

1. Extract the task trigger, required inputs, decision points, tool actions,
   safety constraints, output contract, and verification steps.
2. Delete role-play, repeated behavioral instructions, unverifiable claims,
   and rules that merely restate the host agent's system prompt.
3. Map each tool instruction to the active DSH capability:
   - files: filesystem read, edit, and search tools;
   - commands: the configured shell, normally PowerShell on Windows;
   - research: available web-search capability or user-provided sources;
   - browser: only an enabled Playwright, CDP, or browser plugin;
   - delegation: DSH subagents only when they are enabled.
4. Replace unavailable capabilities with a clear prerequisite or a safe manual
   handoff. Never claim a replacement tool ran when it did not.
5. Write a new `SKILL.md` with DSH-compatible kebab-case `name` and a precise
   `description`. Include `whenToUse` when it improves routing.
6. Make side effects explicit. Require confirmation before deleting data,
   publishing, deploying, sending external messages, or modifying credentials.
7. Add a concise input contract, procedure, failure behavior, deliverables,
   and verification criteria. Keep tool syntax out unless it is required for
   the workflow.

## DSH Packaging

Place each skill in one of these forms:

```text
.agents/skills/<skill-name>/SKILL.md
.dsh/skills/<skill-name>/SKILL.md
~/.agents/skills/<skill-name>/SKILL.md
~/.dsh/skills/<skill-name>/SKILL.md
```

Use repository-local `.agents/skills` for project-specific workflows. Use a
user-level root only for workflows intended across repositories. DSH does not
recursively discover arbitrary nested `SKILL.md` files, so do not bury skills
under category directories unless the category itself is a configured skill
root.

## Required Frontmatter

```yaml
---
name: lower-case-kebab-name
description: One precise routing sentence with user intent and scope.
whenToUse: Optional routing guidance for ambiguous tasks.
metadata:
  author: organization-or-project
  version: 0.1.0
---
```

Use `disable-model-invocation: true` only for skills that must be invoked
directly by the user. Use `user-invocable: false` only for internal supporting
skills that should not appear as direct user commands.

## Acceptance Tests

Before delivery, verify all of the following:

- The name matches `^[a-z0-9]+(?:-[a-z0-9]+)*$`.
- `name` and `description` are present and accurately route the task.
- Every referenced command, file, and tool is available or labeled as a
  prerequisite.
- The skill gives an explicit response for missing credentials, unavailable
  browser access, unsupported file formats, and failed verification.
- It contains no secrets, local absolute paths, unlicensed copied text, or
  claims tied to another agent's private tools.
- A realistic trigger prompt selects the skill without unintentionally
  matching unrelated coding work.

## Delivery Format

Return:

1. The source and license assessment.
2. The DSH capability map and any gaps.
3. The proposed installation path.
4. The complete adapted `SKILL.md`.
5. Two trigger prompts and one near-miss prompt that should not select it.
