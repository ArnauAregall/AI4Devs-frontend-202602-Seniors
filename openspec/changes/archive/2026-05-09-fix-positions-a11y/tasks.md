## 1. Fix `Positions.tsx` — Heading

- [x] 1.1 Change `<h2 className="text-center mb-4">Posiciones</h2>` to `<h1 className="text-center mb-4 h2">Posiciones</h1>` (CSS class `h2` preserves visual size; tag becomes `h1`)

## 2. Fix `Positions.tsx` — Main Landmark

- [x] 2.1 Add `as="main"` to the top-level `<Container className="mt-5">` so it renders as `<main class="container mt-5">`

## 3. Fix `Positions.tsx` — Filter Labels

- [x] 3.1 Add `<Form.Label htmlFor="title-filter" className="visually-hidden">Buscar por título</Form.Label>` immediately before the title `<Form.Control>` and add `id="title-filter"` to that control
- [x] 3.2 Add `<Form.Label htmlFor="status-filter" className="visually-hidden">Filtrar por estado</Form.Label>` immediately before the status `<Form.Control>` and add `id="status-filter"` to that control

## 4. Fix `Positions.tsx` — Badge Contrast

- [x] 4.1 In `STATUS_LABELS`, change `Open: { label: 'Abierto', badge: 'bg-warning' }` to `Open: { label: 'Abierto', badge: 'bg-warning text-dark' }` (removes implicit white text, achieves ≥4.5:1 contrast)

## 5. Fix `Positions.tsx` — Filter Live Region

- [x] 5.1 Add a visually-hidden `aria-live="polite"` `<div>` inside the `<Container>` that outputs `{filtered.length} posición{filtered.length !== 1 ? 'es' : ''} encontrada{filtered.length !== 1 ? 's' : ''}` (rendered at all times so the live region is always mounted)

## 6. Fix `KanbanBoard.tsx` — Main Landmark

- [x] 6.1 Add `as="main"` to `<Container id="kanban-board" className="mt-4">` so it renders as `<main id="kanban-board" class="container mt-4">`

## 7. Update `Positions.cy.tsx` — Test Assertions

- [x] 7.1 In the loading test: add assertion `cy.get('main').should('exist')`
- [x] 7.2 In the filter test: change any `h2` selector to `h1`; add assertion that the `aria-live` region contains "1 posición encontrada" after filtering to "Front"
- [x] 7.3 In the navigation test: add `cy.get('h1').should('contain', 'Posiciones')` assertion

## 8. Verification

- [x] 8.1 Run `npm test` from `frontend/` — all 15 Cypress CT tests pass with exit code 0
- [x] 8.2 Run `/ui-a11y` — zero Critical or Major findings on `/positions` and `/positions/:id/kanban`
