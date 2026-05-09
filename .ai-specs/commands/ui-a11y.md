---
description: Audit the current feature's UI against WCAG 2.2 AA via static source analysis and live DOM inspection with Playwright MCP. Dev server must be running.
---

# /ui-a11y

Run two passes. Merge and deduplicate findings. Report each with severity
(Critical / Major / Minor), the element or component affected, and the suggested fix.

## Pass 1 — Static source analysis

Find the components and pages added or modified in the current branch.
Audit source code for:

1. **Keyboard navigation** — are all interactive elements reachable by Tab? Is focus
   visible on every focusable element? If the feature includes complex pointer interactions
   (e.g. drag-and-drop, canvas, map), is there a keyboard-accessible alternative?
2. **ARIA roles and labels** — do landmark regions, lists, and widgets use appropriate
   roles? Are icon-only buttons and controls labelled with `aria-label` or
   `aria-labelledby`? Are live regions (`aria-live`) used where content updates
   dynamically without a page reload?
3. **Semantic HTML** — is there exactly one `<h1>` per page? Are interactive elements
   `<button>` or `<a>`, not `<div onClick>` or `<span onClick>`?
4. **Dynamic announcements** — if the feature involves state changes (item moved, form
   submitted, toast shown), are those changes announced to screen readers via
   `aria-live` or `role="status"`?

## Pass 2 — Live DOM inspection via Playwright MCP

Navigate to the page(s) touched by the current feature.

1. **Accessibility tree** — take a snapshot of the accessibility tree for the main
   interactive region. Verify that all landmarks, headings, lists, and controls are
   present with correct roles and accessible names.
2. **Colour contrast** — check computed colour values of all text elements against their
   backgrounds. Flag any pair below 4.5:1 (normal text) or 3:1 (large text / UI
   components).
3. **Focus order** — tab through the page. Confirm focus moves in a logical reading
   order and no interactive element is skipped or unreachable.
4. **Network verification** — if the feature triggers a data mutation on user action,
   confirm the corresponding API request fires and returns a success response.

Output: merged, deduplicated findings sorted by severity. Do not modify any source files.
