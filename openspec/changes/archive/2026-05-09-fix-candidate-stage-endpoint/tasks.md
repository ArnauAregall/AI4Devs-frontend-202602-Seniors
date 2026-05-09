## 1. Fix Source Code

- [x] 1.1 In `frontend/src/services/positionKanbanService.ts`, change the `axios.put` URL from `` `${API_BASE_URL}/candidates/${candidateId}/stage` `` to `` `${API_BASE_URL}/candidates/${candidateId}` ``

## 2. Fix Cypress Component Tests

- [x] 2.1 In `frontend/src/components/KanbanBoard.cy.tsx`, change all four `cy.intercept('PUT', '**/candidates/*/stage', ...)` patterns to `cy.intercept('PUT', '**/candidates/*', ...)`

## 3. Verification

- [x] 3.1 Run `npm test` (headless Cypress CT) from `frontend/` — all tests pass with exit code 0
