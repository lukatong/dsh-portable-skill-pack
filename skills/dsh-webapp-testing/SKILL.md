---
name: dsh-webapp-testing
description: Verify a local web application through its rendered browser behavior, network and server evidence, and focused regression checks. Use when asked to test, debug, validate, or capture evidence for a web UI running locally.
whenToUse: The task requires real browser interaction, visual inspection, or end-to-end verification beyond unit tests.
metadata:
  author: dsh-portable-skill-pack
  version: 0.1.0
---

# DSH Web App Testing

Test the behavior a user can actually observe. Inspect the application and its
existing test tooling before choosing commands or automation.

## Preconditions

Confirm the project location, package manager, supported start command, target
URL, test account or fixture requirements, and whether browser automation is
enabled for the active DSH agent.

Use an existing browser test framework first. If none exists, browser testing
requires an enabled Playwright, CDP, or equivalent DSH browser plugin. Do not
pretend shell output, HTTP status codes, or source inspection prove rendered
browser behavior.

## Workflow

1. Read the relevant application route, components, API boundary, and existing
   tests. Identify the narrow user behavior to verify.
2. Start the app using its documented development or test command. Reuse an
   already-running server only after confirming its URL and current code.
3. Record the initial browser state: viewport, URL, visible controls, console
   errors, failed network requests, and relevant server logs.
4. Perform the smallest realistic user journey that covers the requested
   behavior. Prefer stable selectors, accessible roles, labels, and visible
   text over fragile DOM paths.
5. Verify the observable result and the backing effect when relevant:
   persisted data, request payload, response, navigation, error state, or
   emitted notification.
6. Exercise one meaningful negative or boundary case when the change affects
   validation, permissions, loading, retry, or error handling.
7. Add or update the narrowest appropriate automated regression test when the
   project has a compatible test suite. Do not add a framework solely for a
   one-off visual check without user approval.
8. Stop only processes started for the task, unless the user asks to keep the
   server running.

## Evidence Standard

For each verified scenario, record:

- setup or fixture state;
- actions taken;
- expected and actual result;
- browser console or network failures, if any;
- test command and result, if an automated test exists;
- screenshot path only when visual state materially affects correctness.

Screenshot evidence must show the actual application state at a useful viewport.
Do not use placeholder, mocked, or unrelated images as proof.

## Failure Handling

- If the server does not start, report the exact command, error, runtime
  version, and the smallest next diagnostic step.
- If browser automation is unavailable, complete source and API checks that
  are possible, then state that rendered UI behavior remains unverified.
- If authentication blocks testing, use documented local fixtures or ask for
  a non-production test path. Never request or expose production secrets.
- If a test is flaky, preserve its evidence, identify the synchronization or
  isolation cause, and do not call it a passing regression check.

## Completion Criteria

Do not declare success until the intended interaction has been observed in the
browser or clearly marked as unverified due to a missing prerequisite. Report
tested behaviors first, then remaining coverage and risks.
