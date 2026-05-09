## Why

The `updateCandidateStage` API call has been using the wrong URL since it was first implemented: `PUT /candidates/:id/stage` does not exist in the backend. The correct endpoint is `PUT /candidates/:id`. This bug silently breaks drag-and-drop stage transitions in production.

## What Changes

- Fix `positionKanbanService.ts`: remove the `/stage` suffix from the `axios.put` call URL
- Fix `KanbanBoard.cy.tsx`: update all `cy.intercept` patterns from `**/candidates/*/stage` to `**/candidates/*`
- Fix `openspec/specs/position-kanban/spec.md`: correct all `PUT /candidates/:id/stage` references to `PUT /candidates/:id`
- Fix `openspec/specs/component-testing/spec.md`: correct all `PUT /candidates/:id/stage` references to `PUT /candidates/:id`

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `position-kanban`: The drag-and-drop stage transition requirement references the wrong endpoint URL (`PUT /candidates/:id/stage` → `PUT /candidates/:id`)
- `component-testing`: The same-column no-op, cross-column drag, and rollback requirements all reference the wrong endpoint URL

## Impact

- **`frontend/src/services/positionKanbanService.ts`** — one-line URL fix
- **`frontend/src/components/KanbanBoard.cy.tsx`** — four `cy.intercept` pattern fixes
- **`openspec/specs/position-kanban/spec.md`** — three requirement scenario fixes
- **`openspec/specs/component-testing/spec.md`** — five requirement scenario fixes
- No dependency changes, no schema changes, no breaking API contract changes (the fix aligns the client with the real backend contract)
