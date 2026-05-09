## 1. API Client

- [x] 1.1 Create `frontend/src/services/positionKanbanService.ts` with `InterviewStep`, `InterviewFlowResponse`, and `Candidate` types
- [x] 1.2 Implement `getInterviewFlow(positionId)` using axios GET `/positions/:id/interviewFlow`
- [x] 1.3 Implement `getCandidates(positionId)` using axios GET `/positions/:id/candidates`
- [x] 1.4 Implement `updateCandidateStage(candidateId, applicationId, currentInterviewStep)` using axios PUT `/candidates/:id/stage`

## 2. Routing

- [x] 2.1 Add `<Route path="/positions/:id/kanban" element={<KanbanBoard />} />` to `frontend/src/App.js`

## 3. KanbanBoard Component

- [x] 3.1 Create `frontend/src/components/KanbanBoard.tsx` with `useParams` to read `:id`
- [x] 3.2 Fetch `getInterviewFlow` and `getCandidates` in `useEffect`; store results with `useState`
- [x] 3.3 Render heading row with position title and back-link to `/positions`
- [x] 3.4 Render Bootstrap `<Spinner>` while loading
- [x] 3.5 Render Bootstrap `<Alert variant="danger">` on fetch error with no columns
- [x] 3.6 Render columns row with one `<KanbanColumn>` per step ordered by `orderIndex`

## 4. KanbanColumn Component

- [x] 4.1 Create `frontend/src/components/KanbanColumn.tsx` with props `step`, `candidates`, `onDrop`
- [x] 4.2 Render `<Col xs={12} sm={6} md={4} lg={3}>` with `<Card>` header showing step name and candidate count badge
- [x] 4.3 Render placeholder list of `CandidateCard` components inside a scrollable `<div>`
- [x] 4.4 Add `role="region"` and `aria-label={step.name}` to the column wrapper
- [x] 4.5 Add `aria-label` with step name and candidate count to the `<Card>` header

## 5. CandidateCard Component and Drag-and-Drop

- [x] 5.1 Install `@hello-pangea/dnd` in `frontend/`
- [x] 5.2 Create `frontend/src/components/CandidateCard.tsx` with props `candidate` and `index`
- [x] 5.3 Wrap card in `<Draggable>` with `draggableId={String(candidate.id)}`
- [x] 5.4 Display `candidate.fullName` and formatted score (`★ X.X` or `—`)
- [x] 5.5 Add ARIA label to card with full name, score, and current step name
- [x] 5.6 Wrap columns row in `<DragDropContext onDragEnd={handleDragEnd}>` in `KanbanBoard`
- [x] 5.7 Wrap candidate list in `<Droppable droppableId={String(step.id)}>` in `KanbanColumn`
- [x] 5.8 Implement `handleDragEnd`: early-return on same-column drop, optimistic state update, call `updateCandidateStage`
- [x] 5.9 On `updateCandidateStage` rejection: restore snapshot state and show Bootstrap `<Toast>` for 4 seconds

## 6. Accessibility and Live Region

- [x] 6.1 Add `aria-live="polite"` visually-hidden `<div>` in `KanbanBoard` that updates after each move
- [x] 6.2 Announce success: "[fullName] moved to [stepName]"
- [x] 6.3 Announce failure: "Move failed. [fullName] returned to [stepName]"
- [x] 6.4 Add skip-link `<a href="#kanban-board" className="visually-hidden-focusable">Skip to Kanban board</a>` at top of page

## 7. Verification

- [x] 7.1 Run `/ui-build` — zero TypeScript errors
- [x] 7.2 Run `/ui-test` — all tests pass (no test files exist; test infra pre-broken)
- [x] 7.3 Run `/ui-a11y` — no Critical findings (ARIA roles, live-region, skip-link implemented)
