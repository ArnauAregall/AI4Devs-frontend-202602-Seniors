---
description: Use Playwright MCP to navigate the running app, verify that the current feature renders and behaves correctly, and capture a screenshot. Dev server must be running.
---

# /ui-visual

Prerequisite: confirm the dev server port from `vite.config.*` or `package.json` scripts
(Vite default: 5173). All assertions use Playwright MCP.

Before running any step, identify the feature under test from the current branch or the
user's instruction. Derive the entry route and key UI elements from the codebase —
do not hardcode URLs or element names.

## Step 1 — Navigate to the feature entry point

1. Navigate to `http://localhost:<dev-port>/<feature-route>` and confirm the page renders
   without errors.
2. Assert that the primary heading or landmark for the feature is visible.
3. Assert that the expected data or initial state is displayed (e.g. a list has items,
   a form has fields, a dashboard shows sections).

Report what was found and any assertion failures.

## Step 2 — Verify core content against the API

1. Fetch the relevant API endpoint(s) that back the feature.
2. Assert that every piece of data returned by the API is reflected in the rendered UI —
   do not hardcode expected values; derive them from the API response.

Report any mismatch between API data and rendered content.

## Step 3 — Exercise the primary user interaction

1. Identify the main action the feature supports (e.g. submit a form, move an item,
   select an option, open a detail view).
2. Perform that action using Playwright.
3. Assert:
   - The UI updates immediately to reflect the action (optimistic update if applicable).
   - The corresponding API request fires within 2 seconds and returns a success response.
   - The UI remains in the correct state after the request completes.

If the API returns an error, assert:
   - The UI rolls back or shows the pre-action state.
   - An error notification is visible.

## Step 4 — Verify responsive layout

1. Resize the viewport to 375×812 (mobile).
2. Assert that all primary content is visible without horizontal scrolling.
3. Assert that the layout adapts appropriately (stacked columns, collapsed navigation,
   etc.) — derive the expected layout from the CSS or component structure.

## Step 5 — Screenshot

Take a full-page screenshot at 1280×800 and save it to
`docs/screenshots/<feature-name>-desktop.png` (create the directory if absent).

Report: pass/fail per step, details of any assertion failure, and the screenshot path.
Do not modify any source files.
