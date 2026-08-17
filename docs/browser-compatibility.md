# Browser Automation Compatibility

`dsh-webapp-testing` is tool-neutral. It requires an enabled browser automation
capability only when a task needs rendered browser evidence. This document
records a reproducible Windows evaluation of one candidate plugin; it is not an
endorsement or a bundled dependency.

## Candidate: `@anweat/dsh-browser`

- Source: <https://github.com/anweat/dsh-browser>
- Reviewed revision: `570ac8b54bd152b3f1be26cc0cc068f1a4eeb001`
- Package version: `0.1.3`
- License: MIT
- Backend: Playwright Chromium or the installed Microsoft Edge channel.
- Documented tools: `browser_open`, `browser_click`, `browser_type`,
  `browser_scroll`, `browser_read`, `browser_screenshot`, `browser_close`,
  `browser_status`, and `browser_install`.

## Windows Evaluation

Tested on Windows with Node `24.19.0`, pnpm `9.15.9`, and DSH
`0.1.0-rc.6`, using an isolated `DSH_HOME` directory.

| Check | Result | Evidence |
| --- | --- | --- |
| Source build | Passed | `pnpm install --frozen-lockfile` and `pnpm run build` succeeded. |
| Plugin manifest | Passed | `package.json` declares `dsh.bundle.patch` and dependencies compatible with DSH `0.1.0-rc.6`. |
| Isolated Headless registration | Passed | `dsh --profile headless --dump-config` listed `@anweat/dsh-browser` with a `browser` entry. |
| Browser runtime calls | Not completed | The isolated DSH profile had no `DEEPSEEK_API_KEY`, so DSH rejected the Headless task before the Agent could call `browser_status`. |
| Rendered page, screenshot, and cleanup | Not completed | Requires a separately configured non-production DeepSeek credential in the isolated profile. |

The host had 64-bit Microsoft Edge available at the usual Windows location.
The plugin supports `channel: msedge`, which avoids downloading Playwright
Chromium. Its shipped patch defaults to `channel: chromium`; override the
plugin config deliberately when choosing Edge.

## Installation Notes

Review the plugin source before installing third-party code. In the observed
DSH `0.1.0-rc.6` and pnpm `9.15.9` combination, plugin addition required pnpm's
workspace-root flag:

```powershell
dsh plugin --profile headless add --workspace-root @anweat/dsh-browser
```

Use an isolated `DSH_HOME` for evaluation. A standard documented install may
be appropriate on other pnpm versions:

```powershell
dsh plugin --profile headless add @anweat/dsh-browser
```

`browser_install` downloads a Playwright Chromium runtime. Prefer an existing
Microsoft Edge channel only after verifying the plugin configuration for the
target profile. Do not point `storageStatePath` at a personal or production
browser session when validating the plugin.

## Completion Plan

Before adding a plugin-specific adapter Skill, run these checks with a dedicated
non-production credential and an isolated DSH Home:

1. Configure `channel: msedge`, `headless: true`, and a temporary snapshot
   directory.
2. Run `browser_status` and verify the selected channel.
3. Open `https://example.com`, verify its title and rendered text with
   `browser_read`, then verify the screenshot path from `browser_screenshot`.
4. Use a public non-sensitive form page to verify click and type behavior.
5. Run `browser_close`, then confirm the next open uses a fresh page.
6. Record DSH, plugin, Node, pnpm, Edge, and Windows versions with the result.
