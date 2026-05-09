## Context

The frontend is a Create React App (CRA) project using `react-scripts 5.0.1` (webpack bundler, TypeScript 4.9, React 18). The existing `package.json` has `@testing-library/react`, `@types/jest`, and `@testing-library/jest-dom` installed, but the `npm test` script references a missing `jest.config.js` — so testing is completely broken today.

The key component under test is `KanbanBoard`, which uses `@hello-pangea/dnd` for drag-and-drop. This library requires real pointer/keyboard events and a working `getBoundingClientRect()` implementation. JSDOM does not provide these; a real browser runtime is required to test actual drag behaviour.

`@hello-pangea/dnd` exposes a keyboard drag API: pressing `{space}` lifts a draggable, arrow keys move it, `{space}` drops it, and `{escape}` cancels. This API is deterministic and reliable for automated testing.

All three services (`positionKanbanService.ts`, `positionService.ts`, `config.ts`) use axios for HTTP. Cypress's `cy.intercept()` can intercept at the network layer, providing realistic mocking without coupling to internal module structure.

## Goals / Non-Goals

**Goals:**
- Working `npm test` that runs Cypress Component Tests headlessly.
- Component tests for `KanbanBoard`, `KanbanColumn`, `CandidateCard`, and `Positions`.
- Real drag-and-drop tested via `@hello-pangea/dnd` keyboard API.
- API mocking via `cy.intercept()` at the network layer.
- No changes to production source code.

**Non-Goals:**
- Migrating from CRA to Vite or any other build tool.
- End-to-end (E2E) tests against a running backend.
- Testing legacy `.js` components (`RecruiterDashboard`, `AddCandidateForm`, `FileUploader`).
- Code coverage reporting (out of scope for this change).
- CI pipeline setup.

## Decisions

### Testing tool: Cypress Component Testing (not Jest/Vitest)

JSDOM cannot faithfully simulate pointer events, `getBoundingClientRect()`, or `requestAnimationFrame` — all required by `@hello-pangea/dnd`. Fixing the broken `jest.config.js` would let us test rendering and simple interactions but would require brittle workarounds for DnD, producing low-confidence tests for the feature's core behaviour. Cypress CT runs components in a real Chromium browser with the same event model as production.

The team has high experience with Cypress CT, minimising ramp-up cost.

### DnD testing strategy: keyboard API over mouse drag

`@hello-pangea/dnd`'s keyboard drag is fully deterministic and does not require calculating pixel coordinates:

```
cy.get('[data-rbd-draggable-id="1"]')
  .focus()
  .type('{space}')       // lift
  .type('{downArrow}')   // move to next droppable
  .type('{space}')       // drop
```

Mouse drag simulation with `trigger('mousedown')` / `trigger('mousemove')` is possible but fragile (depends on element positions, scroll offsets, timing). Keyboard drag is the recommended approach in `@hello-pangea/dnd`'s own testing documentation.

### Mocking strategy: `cy.intercept()` at the HTTP layer

Components depend on `positionKanbanService.ts` and `positionService.ts` which use axios. Rather than stubbing ES module imports (unreliable in CRA webpack), tests intercept at the network layer:

```ts
cy.intercept('GET', '/position/1/interviewflow', { fixture: 'interviewflow.json' })
cy.intercept('GET', '/position/1/candidates', { fixture: 'candidates.json' })
cy.intercept('PUT', '/candidates/*/stage', { statusCode: 200 }).as('updateStage')
```

Benefits: tests the full component stack including service and axios layers; verifies the correct URL is called; failure simulation is trivial (`{ statusCode: 500 }`).

### `npm test` replaces the broken Jest script

The existing `"test": "jest --config jest.config.js"` is non-functional (file missing). Replacing it with `"test": "cypress run --component"` gives a working headless test command immediately. An interactive `"test:open": "cypress open --component"` script is added for development.

### Fixture files: JSON, committed to the repo

Two fixture files provide realistic mock responses matching the exact shapes returned by the backend services:

- `cypress/fixtures/interviewflow.json` — matches `InterviewFlowResponse` type from `positionKanbanService.ts`
- `cypress/fixtures/candidates.json` — matches `Candidate[]` type from `positionKanbanService.ts`

### Test file co-location: `*.cy.tsx` alongside source

Cypress CT spec files are co-located with their component (`KanbanBoard.cy.tsx` beside `KanbanBoard.tsx`). This mirrors the RTL convention (`*.test.tsx`) and keeps test and implementation together.

## Risks / Trade-offs

- **Cypress binary size** — ~600 MB download on first `npm install`. Acceptable for local dev; CI impact is out of scope for this change.
- **`react-router-dom` in CT** — `KanbanBoard` uses `useNavigate` and `useParams`; `Positions` uses `useNavigate`. These require a `MemoryRouter` wrapper in the mount call. This is standard for React Router v6 CT.
- **`REACT_APP_API_URL` env var** — `config.ts` reads this var with a `http://localhost:3010` fallback. In CT, the real backend is not running; `cy.intercept()` intercepts requests regardless of origin, so the fallback URL is fine as long as requests are intercepted before they reach the network.
- **CRA webpack dev server in CT** — Cypress CT spins up a webpack dev server using the CRA config. This is the supported path for CRA projects and does not require ejecting.
