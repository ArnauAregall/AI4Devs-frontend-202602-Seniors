## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Positions loading state
While positions are being fetched, `Positions` SHALL display a spinner.

#### Scenario: Loading
- **WHEN** `Positions` mounts and `GET /position` is delayed
- **THEN** a Bootstrap Spinner is visible
- **AND** a `<main>` landmark is present in the DOM

### Requirement: "Ver proceso" navigates to the Kanban board
Clicking "Ver proceso" on a position card SHALL navigate to `/positions/:id/kanban`.

#### Scenario: Navigation
- **GIVEN** a position with `id: 1`
- **WHEN** the user clicks "Ver proceso"
- **THEN** the router navigates to `/positions/1/kanban`
- **AND** the positions page renders with an `<h1>` primary heading
