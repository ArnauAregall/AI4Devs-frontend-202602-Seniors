## Context

A WCAG 2.2 AA audit (static + Playwright live DOM) found 2 Critical and 4 Major violations across `Positions.tsx` and `KanbanBoard.tsx`. The fixes are small, isolated, and do not require new dependencies or architectural change. All changes are confined to JSX markup and one CSS class string.

## Goals / Non-Goals

**Goals:**
- Resolve all Critical and Major findings from the audit (contrast, heading hierarchy, form labels, landmarks, filter live region)
- Keep visual appearance identical except for the `bg-warning text-dark` badge (yellow with dark text rather than white text)
- Update Cypress CT assertions to match the corrected semantics

**Non-Goals:**
- Full design-system refactor or component library migration
- Fixing pre-existing issues in `RecruiterDashboard.js`, `AddCandidateForm.js`, or `FileUploader.js`
- Adding automated axe-core tooling (a future change)

## Decisions

### Decision: `as="main"` on Bootstrap `<Container>` rather than a wrapping `<main>` in `App.js`

React-Bootstrap's `<Container>` accepts an `as` prop that changes the rendered HTML element. Using `as="main"` keeps the change co-located in the component that owns the content, avoids touching `App.js`, and requires no structural refactoring. Each page component is responsible for its own landmark.

**Alternative considered**: Adding `<main>` wrapper in `App.js` around each `<Route>`. Rejected because it couples the layout to the router and would require a global layout component refactor.

### Decision: Visually-hidden `<label>` elements (not `aria-label` on the input)

Using a `<label htmlFor>` association is the most robust approach — it works across all browsers and assistive technologies, supports click-to-focus, and is preferred by WCAG Technique H44. `aria-label` is an acceptable alternative but removes the click affordance.

**Alternative considered**: `placeholder` alone. Rejected — WCAG explicitly states placeholder is not a substitute for a label (Technique H65 is advisory, not sufficient).

### Decision: `text-dark` on `bg-warning` badge

Bootstrap's `bg-warning` (#ffc107) with white text yields ~1.07:1 contrast. Switching to Bootstrap's `text-dark` class (near-black #212529) achieves ~13.9:1 — well above the 4.5:1 AA threshold. No custom colour or CSS variable required.

### Decision: `aria-live="polite"` with result count in a visually-hidden `<div>`

The filter result count is a status message (WCAG 4.1.3). A `role="status"` / `aria-live="polite"` region that reflects `filtered.length` on every render will announce changes without interrupting the user. The region is always in the DOM (avoids ARIA live region mount issues) and visually hidden with Bootstrap's `visually-hidden` class.

## Risks / Trade-offs

- **[Low] `text-dark` on yellow changes badge visual appearance** → The yellow + dark-text combination is the standard Bootstrap pattern for `bg-warning` and is visually clear. Stakeholders should be informed the "Abierto" badge will now show dark text.
- **[Low] Visually-hidden labels add DOM nodes** → No measurable performance impact; screen readers require them.
- **[Low] Cypress CT tests for `/positions` assert heading tag** → `Positions.cy.tsx` currently finds content by text, not by tag. If any test asserts `h2` explicitly it must be updated to `h1`.
