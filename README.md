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

Install the individual skill directories into a DSH discovery root. For a
repository-local install:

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

## Verify

Requires Node.js 20 or later. Run the static validation everywhere:

```sh
npm run validate
```

Run the DSH load smoke tests when `dsh` is available on `PATH`:

```sh
npm run smoke
```

The smoke test copies each source skill to a temporary `.agents/skills` root,
then asks DSH Headless to load it. It does not modify user or project skills.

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

MIT. See the repository root [LICENSE](../LICENSE).
