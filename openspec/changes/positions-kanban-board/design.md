## Context

The recruiter app already has a Positions list page. Clicking a position should now open a Kanban view showing each interview step as a column, with candidate cards that can be dragged between columns to update their stage.

The backend exposes the following endpoints (note: all under `/position`, singular):
- `GET /position` — returns a list of all positions (`id`, `title`, `status`, `applicationDeadline`, `location`). **Added as part of this change** — was not present before.
- `GET /position/:id/interviewflow` — returns position name and ordered interview steps.
- `GET /position/:id/candidates` — returns candidates with their current step and average score. Each candidate record includes `applicationId`, resolving the coupling risk noted during planning.
- `PUT /candidates/:id/stage` — updates a candidate's current interview step (body: `{ applicationId, currentInterviewStep }`).

The frontend uses React 18, React Router v6, React Bootstrap, and axios. No state management library is in use; local `useState` + `useEffect` is the established pattern.

## Goals / Non-Goals

**Goals:**
- New `/positions/:id/kanban` route and page.
- Columns per interview step, ordered by `orderIndex`.
- Candidate cards with name and average score.
- Drag-and-drop stage transitions with optimistic update and error rollback.
- Mobile-responsive layout (Bootstrap grid).
- Accessibility: ARIA roles, keyboard drag, screen-reader live regions.
- De-mock `Positions.tsx`: fetch real positions from backend, wire "Ver proceso" to the Kanban route.

**Non-Goals:**
- Filtering, searching, or sorting candidates within a column.
- Bulk operations or multi-select drag.
- Persistent drag-and-drop animations or custom themes.

## Decisions

### Drag-and-drop library: `@hello-pangea/dnd`

The plan specifies `@hello-pangea/dnd`, the maintained MIT fork of `react-beautiful-dnd`. It is React 18-compatible and provides built-in keyboard support and accessible live-region announcements out of the box. The alternative (`dnd-kit`) would require more manual accessibility wiring and is not specified in the plan.

### Optimistic update pattern

On `onDragEnd`, update local `candidates` state immediately before the API call. If the call rejects, restore the previous snapshot and show a Bootstrap `<Toast>` for 4 seconds. This keeps the UI responsive and avoids a loading flicker on every move.

### State location: KanbanBoard only

All data-fetching state (`interviewSteps`, `candidates`, loading, error) lives in `KanbanBoard`. `KanbanColumn` and `CandidateCard` are pure presentational components receiving props. This avoids prop-drilling complexity while keeping the component tree simple.

### API service: separate `positionKanbanService.ts`

Rather than extending `candidateService.js`, the three Kanban-specific functions are grouped in a new TypeScript file. This keeps concerns separated and avoids touching existing JS files unnecessarily.

### Mobile layout: Bootstrap grid wrapping

At mobile (`xs`), each `KanbanColumn` uses `<Col xs={12}>` so columns stack vertically. At wider viewports (`sm={6}`, `md={4}`, `lg={3}`) columns tile. This requires no CSS custom code beyond Bootstrap utility classes.

### Backend route prefix: `/position` (singular)

The backend mounts position routes under `/position` (singular), not `/positions`. All frontend API calls use `/position` accordingly. The `interviewflow` sub-route is also all-lowercase.

### Positions list: drop `manager` field

The `Position` DB model has no manager field. The previous mock used hardcoded recruiter names. This field is dropped; `location` is shown instead. Status values are mapped from English (`Open`, `Draft`, `Filled`, `Closed`) to Spanish display labels at the UI layer.

## Risks / Trade-offs

- **Stale candidate list after drag** — `getCandidates` is fetched once on mount. If another recruiter moves a candidate concurrently, the board will be out of date until refresh. Mitigation: out of scope; real-time sync is a follow-up.
- **`@hello-pangea/dnd` SSR incompatibility** — not applicable here (CRA, browser-only), but worth noting for future SSR migration.
- **Bootstrap `<Toast>` z-index** — default Toast positioning may overlap column headers on small screens. Mitigation: position Toast fixed at top-right with `position="top-end"`.

## Migration Plan

No data migrations required. The new Kanban route is additive. The `GET /position` list endpoint is additive — no existing routes were changed. `Positions.tsx` now requires the backend to be running (no graceful fallback to mock data).

Rollback: remove the Kanban route from `App.js`, delete the four new frontend files, remove the `GET /position` route and its service/controller additions.
