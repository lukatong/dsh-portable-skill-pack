# Skill Evaluations

These fixtures define the routing boundary and non-negotiable behavior of each
skill. They are deliberately deterministic: `npm run evals` verifies fixture
shape, target Skill existence, trigger coverage, and behavior-rule references
in the corresponding `SKILL.md`. They do not use an LLM as a test oracle.

Each Skill must have:

- at least two positive prompts that should route to it;
- at least one near-miss prompt that should not route to it; and
- behavior assertions for rules that must not regress.

When updating a Skill, change these fixtures in the same pull request if its
routing or behavior contract changes. Use observed DSH session traces to add
future end-to-end routing evaluations once the harness exposes stable selection
telemetry.
