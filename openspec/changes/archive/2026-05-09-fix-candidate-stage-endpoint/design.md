## Context

The frontend service `positionKanbanService.ts` was implemented with an incorrect URL for the candidate stage update call: `PUT /candidates/:id/stage`. The real backend endpoint is `PUT /candidates/:id`. This mistake was also carried forward into Cypress test intercepts and into the OpenSpec specs for both the `position-kanban` and `component-testing` capabilities.

## Goals / Non-Goals

**Goals:**
- Correct the URL in `positionKanbanService.ts` (one character change: remove `/stage`)
- Align all Cypress `cy.intercept` patterns in `KanbanBoard.cy.tsx` with the real endpoint
- Update `openspec/specs/position-kanban/spec.md` to reference `PUT /candidates/:id`
- Update `openspec/specs/component-testing/spec.md` to reference `PUT /candidates/:id`

**Non-Goals:**
- Changes to backend code (the backend is already correct)
- Any behavioural change to the drag-and-drop feature
- Refactoring of the service or component layer beyond the URL fix

## Decisions

### Decision: Fix all occurrences atomically

Update source code and specs in a single change so there is no intermediate state where the code and specs disagree.

**Alternative considered**: Fix only the source code first and update specs later. Rejected because it leaves the specs as a misleading source of truth.

### Decision: No request body changes

The `PUT /candidates/:id` endpoint accepts the same `{ applicationId, currentInterviewStep }` body as was being sent before. No changes to the request shape are needed.

## Risks / Trade-offs

- **[Low] Cypress intercept pattern `**/candidates/*` is broader** than `**/candidates/*/stage`. It would match any `PUT` to a candidate URL (e.g. a future `PUT /candidates/:id/notes`). → Mitigation: Cypress intercepts are scoped to `PUT` method and the tests set up explicit aliases; collisions are unlikely with the current API surface.

## Migration Plan

1. Update `positionKanbanService.ts` URL
2. Update `KanbanBoard.cy.tsx` intercept patterns
3. Update both OpenSpec main spec files (done via delta specs in this change)
4. Run `npm test` (Cypress CT headless) — all tests must pass
5. No backend deploy or data migration required
