# Positions Kanban — User Story & Work Tickets

---

## US-01: View and manage candidates on a position Kanban board

**As a** recruiter,
**I want to** see all candidates for a hiring position arranged by interview stage on a Kanban board and drag them between stages,
**so that** I can track pipeline progress and advance candidates without leaving the current screen.

### Acceptance criteria

**Scenario 1 — Happy path:** Recruiter opens the Kanban board and moves a candidate to the next stage
- **Given** a position with an interview flow containing at least two stages and candidates assigned to those stages
- **When** the recruiter navigates to `/positions/:id/kanban` and drags a candidate card from one column to another
- **Then** the card appears in the destination column immediately, and the change is persisted via `PUT /candidates/:id/stage` returning 200

**Scenario 2 — Error / failure:** The stage-update API call fails after the card is dropped
- **Given** the recruiter has dropped a candidate card into a new stage column
- **When** the `PUT /candidates/:id/stage` request returns a non-2xx response or network error
- **Then** the card is rolled back to its original column, an error message is displayed to the recruiter, and no data is permanently changed

**Scenario 3 — Edge case:** A stage has no candidates
- **Given** a position whose interview flow contains a stage with zero candidates assigned
- **When** the recruiter opens the Kanban board for that position
- **Then** an empty column labelled with the stage name is rendered and accepts drops from other columns

### INVEST checklist
- [x] **Independent** — frontend-only; all API endpoints are already implemented
- [x] **Negotiable** — UI layout and drag library choice are left open
- [x] **Valuable** — gives recruiters a single-screen view and one-action stage progression
- [x] **Estimable** — bounded API surface and known stack
- [x] **Small** — 8 story points; fits within one sprint (see justification below)
- [x] **Testable** — each acceptance criterion is objectively verifiable

### Story points: 8
*Justification: The feature spans API integration, two compound components, drag-and-drop with optimistic update + rollback, responsive layout, and accessibility — each a non-trivial concern, together reaching the 8-point ceiling.*

### Priority: Must Have
*Rationale: Core recruiter workflow; without it candidates can only be tracked by switching between detail screens.*

---

## TICKET-1: API client functions for interviewFlow, candidates, and updateStage

**Type:** Feature
**Parent US:** US-01: View and manage candidates on a position Kanban board
**Layer:** Frontend
**Story points:** 2

### Problem
There is no service module for the three Kanban API endpoints. Existing services (`candidateService.js`) use a hardcoded `http://localhost:3010` base URL and inconsistently mix `axios` and `fetch`. The Kanban feature needs typed, testable API functions before any UI work can begin.

### Proposed solution
Create `frontend/src/services/positionKanbanService.ts` (TypeScript, `.tsx` naming not required for a pure service file). Use `axios` (already a project dependency) with the same hardcoded base URL `http://localhost:3010` to stay consistent with `candidateService.js`.

Export three async functions:

```ts
// Maps to the InterviewStep entity: id, name, orderIndex are the fields used for kanban column ordering.
export interface InterviewStep { id: number; name: string; orderIndex: number; }
export interface InterviewFlowResponse { positionName: string; interviewFlow: { interviewSteps: InterviewStep[] }; }
export const getInterviewFlow = (positionId: number): Promise<InterviewFlowResponse>
  => axios.get(`/positions/${positionId}/interviewFlow`).then(r => r.data);

// fullName is a server-side computed field derived from Candidate.firstName + ' ' + Candidate.lastName.
// currentInterviewStep is the Application.currentInterviewStep FK (an InterviewStep.id), not a field on Candidate itself.
// averageScore is the mean of Interview.score values for all Interview records linked to this candidate's Application for the position.
export interface Candidate { id: number; fullName: string; currentInterviewStep: number; averageScore: number; }
export const getCandidates = (positionId: number): Promise<Candidate[]>
  => axios.get(`/positions/${positionId}/candidates`).then(r => r.data);

// Updates Application.currentInterviewStep (the current pipeline stage FK) for the given applicationId.
// candidateId is included in the URL path for routing convention; the actual persisted change is on the Application record.
export const updateCandidateStage = (candidateId: number, applicationId: number, currentInterviewStep: number): Promise<void>
  => axios.put(`/candidates/${candidateId}/stage`, { applicationId, currentInterviewStep }).then(() => undefined);
```

Configure the axios instance with `baseURL: 'http://localhost:3010'` at the top of the file (matching existing pattern).

### Acceptance criteria

**Scenario 1 — Happy path:** `getInterviewFlow` returns structured data
- **Given** the backend returns a valid `interviewFlow` payload for position `1`
- **When** `getInterviewFlow(1)` is called
- **Then** the returned object contains `positionName` (string) and `interviewFlow.interviewSteps` (array with `id`, `name`, `orderIndex`)

**Scenario 2 — Error / failure:** `updateCandidateStage` receives a non-2xx response
- **Given** the backend returns HTTP 500
- **When** `updateCandidateStage(7, 3, 2)` is called
- **Then** the returned Promise rejects, allowing the caller to handle rollback

**Scenario 3 — Edge case:** `getCandidates` returns an empty array
- **Given** a position exists but has no applications
- **When** `getCandidates(positionId)` is called
- **Then** the function resolves with `[]` without throwing

### Technical notes
- **Dependencies:** None (first ticket — no UI dependency)
- **External services:** Backend REST API at `http://localhost:3010`
- **Security / RBAC:** No auth layer in the current app; none added here
- **Performance:** No pagination required by the given API contract

### Out of scope
- Centralising the base URL into an environment variable (existing codebase does not do this)
- Error normalisation / retry logic

---

## TICKET-2: KanbanBoard + KanbanColumn components — layout, position title, back-link

**Type:** Feature
**Parent US:** US-01: View and manage candidates on a position Kanban board
**Layer:** Frontend
**Story points:** 3

### Problem
No Kanban board view exists. Recruiters have no single screen that shows all candidates grouped by interview stage for a given position.

### Proposed solution
Add a new route `/positions/:id/kanban` in `frontend/src/App.js` (or `App.tsx` if converted). Create two components in `frontend/src/components/`:

**`KanbanBoard.tsx`** — page-level component:
- Reads `:id` from `useParams()` (React Router v6).
- Calls `getInterviewFlow(id)` and `getCandidates(id)` in a `useEffect`. Stores state with `useState`.
- Renders a `<Container fluid>` (react-bootstrap) with:
  - A heading row: position title on the left, a `<Link to="/positions">← Back to Positions</Link>` on the right.
  - A horizontally scrollable row of `<KanbanColumn>` components, one per `interviewStep` ordered by `orderIndex`.
- Shows a Bootstrap `<Spinner>` while loading; a `<Alert variant="danger">` on fetch error.

**`KanbanColumn.tsx`** — column component:
- Props: `step: InterviewStep`, `candidates: Candidate[]`, `onDrop: (candidateId, stepId) => void`.
- Renders a `<Col>` with a `<Card>` header showing the step name and a candidate count badge.
- Lists `CandidateCard` components (implemented in TICKET-3) inside a scrollable `<div>`.
- Styled with Bootstrap utility classes: `bg-light`, `rounded`, `p-2`, `min-vh-50`.

### Acceptance criteria

**Scenario 1 — Happy path:** Board renders all columns with the position title
- **Given** `getInterviewFlow` and `getCandidates` both resolve successfully
- **When** the recruiter navigates to `/positions/1/kanban`
- **Then** the page displays the position name, a back-link to `/positions`, and one column per interview step in ascending `orderIndex` order

**Scenario 2 — Error / failure:** API call fails on mount
- **Given** `getInterviewFlow` rejects (network error)
- **When** the component mounts
- **Then** a Bootstrap `<Alert variant="danger">` is shown and no columns are rendered

**Scenario 3 — Edge case:** Position has a single interview step
- **Given** the interview flow has exactly one step
- **When** the board renders
- **Then** a single column is rendered and the layout does not break

### Technical notes
- **Dependencies:** TICKET-1 (service functions must exist)
- **External services:** Backend REST API
- **Security / RBAC:** None
- **Performance:** No pagination; all candidates for the position are fetched in one call

### Out of scope
- Drag-and-drop wiring (TICKET-3)
- Mobile responsive stacking (TICKET-4)

---

## TICKET-3: CandidateCard + drag-and-drop with optimistic update and error rollback

**Type:** Feature
**Parent US:** US-01: View and manage candidates on a position Kanban board
**Layer:** Frontend
**Story points:** 5

### Problem
Candidates are displayed as static cards with no way to move them between stages. The feature brief requires drag-and-drop with immediate persistence and rollback on failure.

### Proposed solution
Install `@hello-pangea/dnd` (a maintained fork of `react-beautiful-dnd`, MIT licence, React 18 compatible — no additional peer-dependency conflicts) as the drag-and-drop library. No alternative drag libraries are currently installed.

**`CandidateCard.tsx`** — card component:
- Props: `candidate: Candidate`, `index: number`.
- Wrapped in `<Draggable draggableId={String(candidate.id)} index={index}>`.
- Renders a `<Card className="mb-2 shadow-sm">` showing `candidate.fullName` (server-computed from `firstName + lastName`) and `candidate.averageScore` (mean of `Interview.score` values for this application, formatted to one decimal place, e.g. `★ 4.2`; render `—` when no interviews have a score yet).

**`KanbanBoard.tsx`** changes (extends TICKET-2):
- Wrap the columns row in `<DragDropContext onDragEnd={handleDragEnd}>`.
- Implement `handleDragEnd(result)`:
  1. If `destination` is null or equals `source`, return early.
  2. Snapshot current `candidates` state.
  3. Optimistically move the candidate in local state (update `currentInterviewStep` to the destination `InterviewStep.id`).
  4. Call `updateCandidateStage(candidateId, applicationId, destinationStepId)` — this persists `Application.currentInterviewStep` on the server.
  5. On rejection: restore snapshot state, display a Bootstrap `<Toast>` error notification.

**`KanbanColumn.tsx`** changes (extends TICKET-2):
- Wrap list area in `<Droppable droppableId={String(step.id)}>`.

### Acceptance criteria

**Scenario 1 — Happy path:** Candidate dragged to a new column persists
- **Given** the board is loaded with candidates and the API is available
- **When** the recruiter drags a candidate card to a different column and releases
- **Then** the card appears in the new column immediately and `PUT /candidates/:id/stage` returns 200

**Scenario 2 — Error / failure:** API rejects the stage update
- **Given** `updateCandidateStage` rejects after the card is dropped
- **When** the async call fails
- **Then** the card returns to its original column and a `<Toast>` error message is shown for 4 seconds

**Scenario 3 — Edge case:** Candidate dropped back into the same column
- **Given** a drag starts in column A
- **When** the candidate is dropped back into column A (same `droppableId`)
- **Then** no API call is made and state is unchanged

### Technical notes
- **Dependencies:** TICKET-1, TICKET-2
- **External services:** `PUT /candidates/:id/stage`
- **Security / RBAC:** None
- **Performance:** Optimistic update avoids visible latency; no debouncing needed

### Out of scope
- Multi-card selection or batch moves
- Keyboard drag fallback (TICKET-5)

---

## TICKET-4: Mobile-responsive layout — vertical column stacking at small breakpoint

**Type:** Feature
**Parent US:** US-01: View and manage candidates on a position Kanban board
**Layer:** Frontend
**Story points:** 2

### Problem
The Kanban board renders columns horizontally, which overflows on small screens (< 576 px). The feature brief requires columns to stack vertically on mobile.

### Proposed solution
Adjust `KanbanBoard.tsx` and `KanbanColumn.tsx` using Bootstrap's responsive grid:

- In `KanbanBoard.tsx`, change the columns wrapper from a plain `<Row className="flex-nowrap overflow-auto">` to:
  ```tsx
  <Row className="g-3">
  ```
- In `KanbanColumn.tsx`, use responsive `<Col>` sizing:
  ```tsx
  <Col xs={12} sm={6} md={4} lg={3}>
  ```
  This stacks columns full-width on `xs` (< 576 px) and tiles them from `sm` upward.

- Ensure the outer `<Container fluid>` has `px-2` padding on mobile so cards do not touch the viewport edge.

- Add `overflow-x: auto` to the inner card list `<div>` in each column so very long candidate names truncate gracefully.

No new libraries are required — Bootstrap 5's grid is already the styling foundation.

### Acceptance criteria

**Scenario 1 — Happy path:** Board stacks on a 375 px viewport
- **Given** the Kanban board is loaded with multiple columns
- **When** the viewport width is ≤ 575 px (mobile)
- **Then** each column occupies the full viewport width and stacks vertically; no horizontal overflow appears on the page

**Scenario 2 — Error / failure:** Grid breaks at an intermediate breakpoint
- **Given** a viewport width of 768 px (md)
- **When** the board renders four columns
- **Then** columns tile at Bootstrap's `md` breakpoint (3-up) without overlapping or wrapping unexpectedly

**Scenario 3 — Edge case:** Single column on mobile
- **Given** a position with one interview step
- **When** viewed on a 375 px viewport
- **Then** the single column fills the width and no layout regression occurs

### Technical notes
- **Dependencies:** TICKET-2 (KanbanColumn must exist)
- **External services:** None
- **Security / RBAC:** None
- **Performance:** CSS-only layout; no JS resize listeners needed

### Out of scope
- Custom breakpoints or Sass variable overrides
- Tablet-specific layouts beyond Bootstrap's default grid

---

## TICKET-5: Accessibility — keyboard drag fallback, ARIA roles, screen-reader announcements

**Type:** Feature
**Parent US:** US-01: View and manage candidates on a position Kanban board
**Layer:** Frontend
**Story points:** 2

### Problem
Drag-and-drop is inherently inaccessible to keyboard-only users and screen readers. Without explicit ARIA roles and a keyboard fallback, recruiters using assistive technology cannot use the Kanban board.

### Proposed solution
`@hello-pangea/dnd` (installed in TICKET-3) provides built-in keyboard support (Space to pick up, arrow keys to move, Enter to drop, Escape to cancel) and live-region announcements out of the box. Confirm these are not accidentally suppressed and augment with explicit ARIA attributes:

**`KanbanColumn.tsx`**:
- Add `role="region"` and `aria-label={step.name}` to the column `<Col>` wrapper so screen readers announce the column name when focused.
- Add `aria-label={`${step.name} — ${candidates.length} candidates`}` to the `<Card>` header.

**`CandidateCard.tsx`**:
- Add `aria-label={`${candidate.fullName}, score ${candidate.averageScore != null ? candidate.averageScore.toFixed(1) : 'not yet scored'}, in ${stepName}`}` to the draggable `<Card>`.
- Ensure the drag handle has `role="button"` and a descriptive `aria-label="Drag to move candidate"`.

**`KanbanBoard.tsx`**:
- Add an `aria-live="polite"` `<div className="visually-hidden">` that updates with a human-readable announcement after each successful or failed move (e.g. *"Alice Smith moved to Technical Interview"* or *"Move failed. Alice Smith returned to Phone Screen"*).
- Use Bootstrap's `.visually-hidden` utility (equivalent to `sr-only`) so the announcement is read but not visible.

Add a visible skip-link at the top of the page:
```tsx
<a href="#kanban-board" className="visually-hidden-focusable">Skip to Kanban board</a>
```

### Acceptance criteria

**Scenario 1 — Happy path:** Keyboard user moves a candidate
- **Given** focus is on a candidate card
- **When** the user presses Space (pick up), arrow key (move to adjacent column), then Space (drop)
- **Then** the card is moved to the new column, `PUT /candidates/:id/stage` is called, and the live region announces the successful move

**Scenario 2 — Error / failure:** Keyboard drag is cancelled
- **Given** a card is picked up via keyboard
- **When** the user presses Escape
- **Then** the card returns to its original position, no API call is made, and the live region announces the cancellation

**Scenario 3 — Edge case:** Screen reader reads column and card context
- **Given** a screen reader (e.g. NVDA or VoiceOver) is active
- **When** the user tabs into the Kanban board
- **Then** each column is announced with its name and candidate count, and each card is announced with the candidate's name and score

### Technical notes
- **Dependencies:** TICKET-2, TICKET-3
- **External services:** None
- **Security / RBAC:** None
- **Performance:** `aria-live` region updates are lightweight; no performance concerns

### Out of scope
- WCAG 2.2 Level AAA compliance
- Automated axe-core integration tests (separate QA ticket)

---

## Implementation Order

```mermaid
graph LR
    T1[TICKET-1\nAPI Service]
    T2[TICKET-2\nKanbanBoard + KanbanColumn]
    T3[TICKET-3\nCandidateCard + DnD]
    T4[TICKET-4\nMobile Layout]
    T5[TICKET-5\nAccessibility]

    T1 --> T2
    T2 --> T3
    T2 --> T4
    T3 --> T5
```

---

## Total Story Points

| Ticket   | Points |
|----------|--------|
| TICKET-1 | 2      |
| TICKET-2 | 3      |
| TICKET-3 | 5      |
| TICKET-4 | 2      |
| TICKET-5 | 2      |
| **Total**| **14** |
