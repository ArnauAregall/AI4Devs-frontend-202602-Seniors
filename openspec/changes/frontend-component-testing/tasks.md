## 1. Install and Configure Cypress

- [ ] 1.1 Install `cypress@^13` as a devDependency in `frontend/package.json`
- [ ] 1.2 Replace `"test": "jest --config jest.config.js"` with `"test": "cypress run --component"` in `frontend/package.json`
- [ ] 1.3 Add `"test:open": "cypress open --component"` script to `frontend/package.json`
- [ ] 1.4 Create `frontend/cypress.config.ts` with `component.devServer` set to `{ framework: 'create-react-app', bundler: 'webpack' }` and `specPattern: 'src/**/*.cy.{ts,tsx}'`
- [ ] 1.5 Create `frontend/cypress/support/commands.ts` (empty placeholder, required by Cypress)
- [ ] 1.6 Create `frontend/cypress/support/component.ts` importing `mount` from `cypress/react18`, adding the `cy.mount` custom command, and importing `cypress/support/commands`

## 2. Create Fixtures

- [ ] 2.1 Create `frontend/cypress/fixtures/interviewflow.json` with a realistic mock matching the `InterviewFlowResponse` shape: `positionName`, `interviewFlow.id`, `interviewFlow.description`, `interviewFlow.interviewSteps` (3 steps with `id`, `name`, `orderIndex` 1/2/3)
- [ ] 2.2 Create `frontend/cypress/fixtures/candidates.json` with a realistic mock matching `Candidate[]`: at least 2 candidates with `id`, `applicationId`, `fullName`, `currentInterviewStep` (matching step names from fixture 2.1), `averageScore` (one with a score, one with null)

## 3. CandidateCard Component Tests

- [ ] 3.1 Create `frontend/src/components/CandidateCard.cy.tsx`
- [ ] 3.2 Write test: mounts `CandidateCard` with `averageScore: 3.5` — asserts "★ 3.5" is visible
- [ ] 3.3 Write test: mounts `CandidateCard` with `averageScore: null` — asserts "—" is visible
- [ ] 3.4 Write test: mounts `CandidateCard` — asserts draggable wrapper has `aria-label` containing the candidate's `fullName` and score text

## 4. KanbanColumn Component Tests

- [ ] 4.1 Create `frontend/src/components/KanbanColumn.cy.tsx`; wrap mount in `<DragDropContext onDragEnd={() => {}}>`  (required by `@hello-pangea/dnd`)
- [ ] 4.2 Write test: mounts column with 2 candidates — asserts step name visible, badge shows "2", two `CandidateCard` elements rendered
- [ ] 4.3 Write test: mounts column with 0 candidates — asserts badge shows "0", no candidate cards rendered

## 5. KanbanBoard Component Tests

- [ ] 5.1 Create `frontend/src/components/KanbanBoard.cy.tsx`; wrap all mounts in `<MemoryRouter initialEntries={['/positions/1/kanban']}>` with the matching `<Route path="/positions/:id/kanban">` so `useParams` resolves `id: "1"`
- [ ] 5.2 Write test (loading): intercept `GET /position/1/interviewflow` with a 2-second delay — assert Spinner is visible before response arrives
- [ ] 5.3 Write test (error): intercept `GET /position/1/interviewflow` returning `{ statusCode: 500 }` — assert Alert `variant="danger"` is visible and no column regions are rendered
- [ ] 5.4 Write test (column order): intercept both endpoints with fixtures (steps at orderIndex 3, 1, 2) — assert columns appear in orderIndex ascending order (1 → 2 → 3) by checking column header text positions
- [ ] 5.5 Write test (same-column Escape): intercept both endpoints; mount board; after load, focus first draggable card, press `{space}` to lift, press `{escape}` to cancel — assert `PUT /candidates/*/stage` alias is NOT called
- [ ] 5.6 Write test (successful drag): intercept both endpoints and alias `PUT /candidates/*/stage` as `@updateStage`; after board loads, keyboard-drag card from step 1 to step 2 (`{space}`, `{downArrow}`, `{space}`) — assert card appears in column 2 and `@updateStage` is called with correct `applicationId` and step `id` in request body
- [ ] 5.7 Write test (rollback on failure): intercept `PUT /candidates/*/stage` with `{ statusCode: 500 }`; after board loads, keyboard-drag card — assert card returns to original column and Bootstrap Toast is visible

## 6. Positions Component Tests

- [ ] 6.1 Create `frontend/src/components/Positions.cy.tsx`; wrap mounts in `<MemoryRouter>` so `useNavigate` works
- [ ] 6.2 Write test (loading): intercept `GET /position` with a 2-second delay — assert Spinner is visible
- [ ] 6.3 Write test (error): intercept `GET /position` with `{ statusCode: 500 }` — assert Alert `variant="danger"` is visible
- [ ] 6.4 Write test (filter): intercept `GET /position` returning two positions "Frontend Engineer" and "Backend Engineer"; after mount, type "Front" in the title filter — assert only "Frontend Engineer" card is visible
- [ ] 6.5 Write test (navigation): intercept `GET /position` returning one position with `id: 1`; after mount, click "Ver proceso" — assert `cy.url()` or navigation mock reflects `/positions/1/kanban`

## 7. Verification

- [ ] 7.1 Run `npm test` (headless) — all 17 tests pass, exit code 0
- [ ] 7.2 Run `npm run test:open` interactively — verify each test visually in the Cypress component runner
