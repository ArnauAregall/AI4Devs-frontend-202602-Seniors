## ADDED Requirements

### Requirement: Working headless test command
`npm test` in `frontend/` SHALL execute all Cypress component tests headlessly and exit with code 0 when all tests pass.

#### Scenario: All tests pass
- **WHEN** `npm test` is run in `frontend/`
- **THEN** Cypress runs all `*.cy.tsx` specs and exits with code 0

#### Scenario: A test fails
- **WHEN** a component test assertion fails
- **THEN** `npm test` exits with a non-zero code

---

### Requirement: CandidateCard renders name and score
`CandidateCard` SHALL display the candidate's full name and a formatted score.

#### Scenario: Score present
- **GIVEN** a candidate with `averageScore: 3.5`
- **WHEN** `CandidateCard` is mounted
- **THEN** the component displays "★ 3.5"

#### Scenario: Score absent
- **GIVEN** a candidate with `averageScore: null` or `averageScore: 0`
- **WHEN** `CandidateCard` is mounted
- **THEN** the component displays "—"

#### Scenario: ARIA label contains full name and score
- **GIVEN** a candidate with `fullName: "Alice Smith"` and `averageScore: 4.0`
- **WHEN** `CandidateCard` is mounted
- **THEN** the draggable element has an `aria-label` containing "Alice Smith" and "score 4.0"

---

### Requirement: KanbanColumn renders step and candidates
`KanbanColumn` SHALL display the step name, candidate count badge, and one `CandidateCard` per candidate.

#### Scenario: Step with candidates
- **GIVEN** a step named "Technical Interview" with 2 candidates
- **WHEN** `KanbanColumn` is mounted
- **THEN** the header shows "Technical Interview" and a badge showing "2"
- **AND** two candidate cards are rendered

#### Scenario: Empty step
- **GIVEN** a step with 0 candidates
- **WHEN** `KanbanColumn` is mounted
- **THEN** the badge shows "0" and no candidate cards are rendered

---

### Requirement: KanbanBoard loading state
While data is being fetched, `KanbanBoard` SHALL display a spinner and no columns.

#### Scenario: Data loading
- **WHEN** `KanbanBoard` mounts and API responses are delayed
- **THEN** a Bootstrap Spinner is visible
- **AND** no column elements are rendered

---

### Requirement: KanbanBoard error state
When either API call fails, `KanbanBoard` SHALL display an error alert and no columns.

#### Scenario: Fetch failure
- **WHEN** `GET /position/:id/interviewflow` returns a 500
- **THEN** a Bootstrap Alert with variant "danger" is displayed
- **AND** no column elements are rendered

---

### Requirement: KanbanBoard renders columns in orderIndex order
`KanbanBoard` SHALL render one column per interview step, sorted ascending by `orderIndex`.

#### Scenario: Three steps in non-sequential order
- **GIVEN** steps with `orderIndex` values 3, 1, 2
- **WHEN** the board loads
- **THEN** columns appear left-to-right in orderIndex 1 → 2 → 3 order

---

### Requirement: Drag to same column is a no-op
Dropping a candidate card back into its origin column SHALL not call the stage update API.

#### Scenario: Same-column keyboard drag and cancel
- **WHEN** a keyboard user lifts a card and presses Escape
- **THEN** `PUT /candidates/:id` is NOT called
- **AND** the card remains in its original column

---

### Requirement: Successful cross-column drag updates stage
Dropping a candidate into a different column SHALL optimistically move the card and call `PUT /candidates/:id`.

#### Scenario: Keyboard drag to new column — API succeeds
- **WHEN** a keyboard user lifts a card from column A, moves to column B, and drops
- **THEN** the card appears in column B immediately (optimistic update)
- **AND** `PUT /candidates/:id` is called with the correct `applicationId` and target step `id`

---

### Requirement: Failed stage update rolls back and shows Toast
When `PUT /candidates/:id` returns an error, the card SHALL return to its original column and a Toast error notification SHALL appear.

#### Scenario: API failure rolls back
- **GIVEN** `PUT /candidates/:id` is intercepted to return 500
- **WHEN** a keyboard user drags a card to a different column
- **THEN** the card returns to its original column
- **AND** a Bootstrap Toast with error text is visible

---

### Requirement: Positions page heading is h1
The `Positions` component test SHALL assert the primary heading is an `<h1>`.

#### Scenario: h1 present in Positions CT
- **WHEN** the `Positions` component mounts
- **THEN** `cy.get('h1')` returns an element containing "Posiciones"

---

### Requirement: Positions filter inputs are labelled
The `Positions` component test SHALL assert accessible labels exist on filter controls.

#### Scenario: Title filter label
- **WHEN** the `Positions` component mounts
- **THEN** the title filter input has an accessible label (via `<label>` association or `aria-label`)

#### Scenario: Status filter label
- **WHEN** the `Positions` component mounts
- **THEN** the status filter select has an accessible label

---

### Requirement: Filter result count live region
The `Positions` component test SHALL assert an `aria-live` region reflects the filtered count.

#### Scenario: Live region updates after filter
- **GIVEN** positions "Frontend Engineer" and "Backend Engineer" are loaded
- **WHEN** the user types "Front" in the title filter
- **THEN** an `aria-live="polite"` region contains text indicating 1 result

---

### Requirement: Positions loading state
While positions are being fetched, `Positions` SHALL display a spinner.

#### Scenario: Loading
- **WHEN** `Positions` mounts and `GET /position` is delayed
- **THEN** a Bootstrap Spinner is visible
- **AND** a `<main>` landmark is present in the DOM

---

### Requirement: Positions error state
When the positions fetch fails, `Positions` SHALL display an error alert.

#### Scenario: Fetch failure
- **WHEN** `GET /position` returns a 500
- **THEN** a Bootstrap Alert with variant "danger" is displayed

---

### Requirement: Positions title filter
Typing in the title filter SHALL narrow the displayed position cards.

#### Scenario: Filter matches
- **GIVEN** two positions "Frontend Engineer" and "Backend Engineer"
- **WHEN** the user types "Front" in the title filter
- **THEN** only "Frontend Engineer" is visible

---

### Requirement: "Ver proceso" navigates to the Kanban board
Clicking "Ver proceso" on a position card SHALL navigate to `/positions/:id/kanban`.

#### Scenario: Navigation
- **GIVEN** a position with `id: 1`
- **WHEN** the user clicks "Ver proceso"
- **THEN** the router navigates to `/positions/1/kanban`
- **AND** the positions page renders with an `<h1>` primary heading
