## Why

Recruiters need to visualize and manage candidates across interview stages for a position without navigating away from the current screen. A Kanban board view per position enables pipeline tracking and stage advancement via drag-and-drop in a single interaction.

## What Changes

- New `/positions/:id/kanban` route in the React app.
- New API client service (`positionKanbanService.ts`) for interviewFlow, candidates, and stage-update endpoints.
- New `KanbanBoard`, `KanbanColumn`, and `CandidateCard` React components.
- Drag-and-drop via `@hello-pangea/dnd` (new dependency).
- Optimistic UI updates with rollback on API failure.
- Mobile-responsive column layout (Bootstrap grid).
- Accessibility: ARIA roles, keyboard drag support, screen-reader live-region announcements.
- New backend endpoint `GET /position` to list all positions.
- `Positions.tsx` de-mocked: fetches real data, wires "Ver proceso" to the Kanban route.

## Capabilities

### New Capabilities

- `position-kanban`: Full Kanban board for a position — shows columns per interview step, candidate cards with score, drag-and-drop stage transitions with optimistic update and rollback, mobile-responsive layout, and accessibility support.

### Modified Capabilities

- `positions-list`: Positions list page now fetches real data from `GET /position`. Removed hardcoded `mockPositions` array. Added loading/error states. "Ver proceso" button navigates to `/positions/:id/kanban`. Status values mapped from English (`Open`/`Draft`/`Filled`/`Closed`) to Spanish display labels. Manager filter removed (field not present in the Position model).

## Impact

- **Frontend dependencies**: adds `axios` and `@hello-pangea/dnd` to `frontend/package.json`.
- **New files**: `frontend/src/services/positionKanbanService.ts`, `frontend/src/components/KanbanBoard.tsx`, `frontend/src/components/KanbanColumn.tsx`, `frontend/src/components/CandidateCard.tsx`.
- **Modified files**: `frontend/src/App.js` (new route), `frontend/src/components/Positions.tsx` (real data, kanban link).
- **Backend changes**: new `GET /position` list endpoint added to `positionRoutes.ts`, `positionController.ts`, and `positionService.ts`.
- **Backend APIs consumed**: `GET /position`, `GET /position/:id/interviewflow`, `GET /position/:id/candidates`, `PUT /candidates/:id/stage`.
