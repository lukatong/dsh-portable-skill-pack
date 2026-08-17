# DSH Skill Gap Catalog

This catalog records the first screening pass for DSH-native skills. It ranks
workflows by cross-agent demand, current DSH coverage, fit with DSH's standard
tools, and ability to verify the resulting work.

## Selected For This Pack

| Priority | Skill | Why It Is A Gap | DSH Fit |
| --- | --- | --- | --- |
| P0 | `dsh-skill-adapter` | DSH can discover portable `SKILL.md` files, but imported skills often assume non-DSH tools or discovery rules. | Uses filesystem inspection and the active agent tool list. |
| P0 | `dsh-webapp-testing` | DSH has browser plugins, but no canonical skill that turns them into browser-evidence regression testing. | Requires an optional browser plugin plus shell and filesystem tools. |
| P1 | `dsh-office-artifacts` | Existing DSH plugins cover individual office actions; this adds a format-aware workflow and verification standard across office artifacts. | Uses installed, format-capable local tools and explicit fallback behavior. |

## Deferred Candidates

| Candidate | Reason To Defer |
| --- | --- |
| General code review | The official DSH repository already ships `dsh-code-review`; several public DSH skill packs also cover review workflows. |
| Debugging, TDD, task planning, Git, PR triage | Mature public DSH offerings already cover these common engineering flows. A new generic version would fragment routing rather than create a capability. |
| PDF only, XLSX only, DOCX only, PPTX only | The four formats share intake, preservation, and validation discipline. One routed skill is more useful until real usage shows that a format needs dedicated scripts or reference assets. |
| Design/front-end generation | The DSH ecosystem has substantial UI/UX and browser-plugin coverage. It needs ecosystem-specific evaluation before adding another generic design prompt. |

## Source Evidence

- DSH discovery contract and root precedence: [DSH skills subsystem](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/skills.md).
- DSH's official code-review and documentation skills: [official `.agents/skills` tree](https://github.com/deepseek-ai/deepseek-harness/tree/master/.agents/skills).
- Existing community coverage: [Awesome DSH Plugin Skills category](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin#skills).
- Cross-agent workflow demand and portable Skill conventions: [Anthropic public skills](https://github.com/anthropics/skills).

## Admission Criteria

Add a new Skill only when all criteria are met:

1. A common user outcome is not already well served by a maintained DSH-native
   skill or plugin.
2. The workflow maps to known DSH capabilities or declares a concrete optional
   plugin prerequisite.
3. The output has a testable acceptance condition beyond plausible prose.
4. Its routing description is specific enough not to steal unrelated requests.
5. The source workflow is independently written or has a compatible license
   and documented provenance.

## Next Evaluation Round

Collect real install and invocation data for this pack. Split the office skill
into dedicated format skills only when one format has materially different
tools, recurring failures, or enough requests to justify its own references and
tests. Evaluate browser-plugin compatibility before bundling a specific browser
provider with `dsh-webapp-testing`.
