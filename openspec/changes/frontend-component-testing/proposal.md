## Why

The `positions-kanban-board` feature ships drag-and-drop stage transitions via `@hello-pangea/dnd`. This interaction depends on real pointer/keyboard events and `getBoundingClientRect()` — none of which JSDOM implements faithfully. The existing test infrastructure is broken (the `npm test` script references a `jest.config.js` that does not exist) and there are zero test files. Shipping the DnD feature without tests is unacceptable; the risk of silent regressions in the optimistic-update/rollback path is high.

## What Changes

- Install Cypress 13 as a `devDependency`.
- Add `cypress.config.ts` configured for React component testing against the existing CRA (webpack) build.
- Add Cypress support files and JSON fixtures for the position kanban endpoints.
- Replace the broken `npm test` script with `cypress run --component`.
- Add co-located `*.cy.tsx` component test files for every new component introduced by `positions-kanban-board`: `KanbanBoard`, `KanbanColumn`, `CandidateCard`, and `Positions`.

## Capabilities

### New Capabilities

- `component-testing`: Cypress Component Testing infrastructure that mounts React components in a real Chromium browser, intercepts HTTP at network level via `cy.intercept()`, and exercises keyboard-driven drag-and-drop via `@hello-pangea/dnd`'s built-in keyboard API.

### Modified Capabilities

- `positions-kanban-board`: All four components introduced by this feature (`KanbanBoard`, `KanbanColumn`, `CandidateCard`, `Positions`) gain component-level test coverage for rendering, loading/error states, filtering, navigation, drag-and-drop transitions, optimistic update, and rollback.

## Impact

- **New dev dependency**: `cypress@^13` — adds ~600 MB browser binary to local dev setup (not shipped to production).
- **New files**: `cypress.config.ts`, `cypress/support/component.ts`, `cypress/support/commands.ts`, `cypress/fixtures/interviewflow.json`, `cypress/fixtures/candidates.json`, `src/components/KanbanBoard.cy.tsx`, `src/components/KanbanColumn.cy.tsx`, `src/components/CandidateCard.cy.tsx`, `src/components/Positions.cy.tsx`.
- **Modified files**: `frontend/package.json` — replace broken `test` script with `cypress run --component`; add `test:open` script for interactive mode.
- **No production code changes** — all changes are dev-only.
- **Backend APIs exercised by tests** (intercepted, not real): `GET /position/:id/interviewflow`, `GET /position/:id/candidates`, `PUT /candidates/:id/stage`, `GET /position`.
