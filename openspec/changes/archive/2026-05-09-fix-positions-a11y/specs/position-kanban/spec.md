## ADDED Requirements

### Requirement: Positions page has a primary heading
The positions list page SHALL render its title as an `<h1>` element.

#### Scenario: h1 heading present
- **WHEN** the user navigates to `/positions`
- **THEN** a single `<h1>` element with the text "Posiciones" is present in the DOM

---

### Requirement: Positions page has a main landmark
The positions list page SHALL expose a `<main>` landmark so screen reader users can jump directly to page content.

#### Scenario: main landmark present
- **WHEN** the user navigates to `/positions`
- **THEN** a `<main>` element is present and contains the position cards

---

### Requirement: Positions filter controls are labelled
Each filter control on the positions page SHALL have a programmatically associated accessible name.

#### Scenario: Title filter has a label
- **WHEN** the positions page renders
- **THEN** the title filter `<input>` has an associated `<label>` or `aria-label`

#### Scenario: Status filter has a label
- **WHEN** the positions page renders
- **THEN** the status filter `<select>` has an associated `<label>` or `aria-label`

---

### Requirement: Positions filter result count is announced
When the filter is applied, the number of visible positions SHALL be announced to screen reader users.

#### Scenario: Result count announced after filtering
- **WHEN** the user types in the title filter
- **THEN** an `aria-live="polite"` region updates with the count of matching positions

---

### Requirement: Kanban board page has a main landmark
The kanban board page SHALL expose a `<main>` landmark.

#### Scenario: main landmark present on kanban page
- **WHEN** the user navigates to `/positions/:id/kanban`
- **THEN** a `<main>` element is present and contains the kanban columns

---

## MODIFIED Requirements

### Requirement: Status displayed in Spanish
Position status values stored in English (`Open`, `Draft`, `Filled`, `Closed`) SHALL be displayed in Spanish. Status badges SHALL meet WCAG 1.4.3 colour contrast (minimum 4.5:1).

#### Scenario: Open status label
- **WHEN** a position has status `Open`
- **THEN** the badge displays "Abierto" with dark text on a yellow background (contrast ≥ 4.5:1)

#### Scenario: Draft status label
- **WHEN** a position has status `Draft`
- **THEN** the badge displays "Borrador"
