# Contributing

## Before Adding A Skill

Open an issue or include a short proposal explaining the user outcome, target
trigger prompts, existing DSH alternatives, required DSH tools or plugins, and
how the output can be verified. A source repository alone is not sufficient
reason to add a skill.

Do not copy external Skill text unless its license permits it and attribution
requirements are met. Prefer an independently written adaptation that credits
the source workflow in the Skill or pull request.

## Skill Requirements

Each contribution must live at `skills/<kebab-name>/SKILL.md` and include
frontmatter with `name` and `description`. The directory name and `name` must
match. Descriptions must name the user intent, rather than vaguely claiming to
improve coding or productivity.

Every skill must document:

- prerequisites and unavailable-capability behavior;
- side effects requiring confirmation;
- a clear output contract; and
- verification criteria appropriate for the artifact or action.

## Validation

Run the following before opening a pull request:

```sh
npm run validate
npm run smoke
```

`npm run smoke` requires `dsh` on `PATH` and executes read-only DSH Headless
skill-load checks. State any platform-specific limitations in the pull request.
