## Why

A WCAG 2.2 AA audit of the `positions` and `positions/:id/kanban` pages revealed 2 Critical and 4 Major violations that prevent screen reader users and keyboard-only users from navigating and understanding the UI. These must be fixed before the feature branch can be considered production-ready.

## What Changes

- **`Positions.tsx`**: Change primary heading from `<h2>` to `<h1>` (visual style unchanged via CSS class)
- **`Positions.tsx`**: Add visually-hidden `<label>` elements for the title-filter input and status-filter select
- **`Positions.tsx`**: Add `as="main"` to the top-level `<Container>` to create a `<main>` landmark
- **`Positions.tsx`**: Replace `text-white` with `text-dark` on the `bg-warning` badge in `STATUS_LABELS` (fixes Critical contrast failure ~1.07:1 → ≥4.5:1)
- **`Positions.tsx`**: Add a visually-hidden `aria-live="polite"` region that announces the filtered result count when filters change
- **`KanbanBoard.tsx`**: Add `as="main"` to the `<Container id="kanban-board">` to create a `<main>` landmark

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `position-kanban`: The positions list and kanban board pages now require `<main>` landmark, labelled form controls, a correct heading hierarchy, accessible badge contrast, and a live region for filter result counts
- `component-testing`: The Positions and KanbanBoard component tests must assert the new semantic elements (main landmark, h1, labelled inputs, result count live region)

## Impact

- **`frontend/src/components/Positions.tsx`** — 5 changes (heading, labels, landmark, badge contrast, live region)
- **`frontend/src/components/KanbanBoard.tsx`** — 1 change (main landmark)
- **`frontend/src/components/Positions.cy.tsx`** — test assertions updated for new heading tag and labelled inputs
- No API changes, no new dependencies, no routing changes
