## ADDED Requirements

### Requirement: Kanban board route
The system SHALL expose a `/positions/:id/kanban` route that renders the Kanban board for the given position.

#### Scenario: Navigate to Kanban board
- **WHEN** a user navigates to `/positions/1/kanban`
- **THEN** the Kanban board for position 1 is displayed

### Requirement: Position title and back-link
The board SHALL display the position name as a heading and a back-link to `/positions`.

#### Scenario: Position title shown
- **WHEN** the board loads successfully
- **THEN** the position name is shown as the page heading

#### Scenario: Back-link navigates to positions list
- **WHEN** the user clicks the back-link
- **THEN** the app navigates to `/positions`

### Requirement: Interview step columns
The board SHALL render one column per interview step, ordered ascending by `orderIndex`.

#### Scenario: Columns rendered in order
- **WHEN** the board loads with three interview steps of orderIndex 1, 2, 3
- **THEN** three columns are displayed left-to-right in that order

#### Scenario: Single column no layout breakage
- **WHEN** the position has exactly one interview step
- **THEN** a single column is rendered without layout errors

### Requirement: Candidate cards
Each column SHALL list candidate cards showing the candidate's full name and average score.

#### Scenario: Score displayed
- **WHEN** a candidate has an average score of 3.5
- **THEN** the card displays "★ 3.5"

#### Scenario: No score displayed
- **WHEN** a candidate has no average score (null or zero)
- **THEN** the card displays "—"

### Requirement: Drag-and-drop stage transition
A recruiter SHALL be able to drag a candidate card from one column to another to update the candidate's interview stage.

#### Scenario: Successful drag moves card
- **WHEN** the user drags a candidate card to a different column and releases
- **THEN** the card appears immediately in the new column and `PUT /candidates/:id` is called

#### Scenario: Drop on same column no API call
- **WHEN** the user drops a card back into its original column
- **THEN** no API call is made and the board state is unchanged

### Requirement: Optimistic update with rollback
On a failed stage update the system SHALL restore the card to its previous column and display an error notification.

#### Scenario: API failure rolls back
- **WHEN** `PUT /candidates/:id` returns an error
- **THEN** the card returns to its original column and a Toast error notification is shown for 4 seconds

### Requirement: Loading state
The board SHALL show a spinner while data is being fetched.

#### Scenario: Spinner during load
- **WHEN** the board is fetching interview flow or candidates
- **THEN** a Bootstrap Spinner is displayed

### Requirement: Error state
The board SHALL show an error alert and no columns when data fetching fails.

#### Scenario: Fetch error shown
- **WHEN** `getInterviewFlow` or `getCandidates` rejects
- **THEN** a Bootstrap Alert with variant "danger" is displayed and no columns are rendered

### Requirement: Mobile-responsive column layout
At viewport width ≤ 575 px columns SHALL stack vertically; at wider viewports they SHALL tile.

#### Scenario: Mobile stacking
- **WHEN** viewport width is 375 px
- **THEN** each column occupies full viewport width and there is no horizontal overflow

#### Scenario: Desktop tiling
- **WHEN** viewport width is 1024 px with four columns
- **THEN** columns tile side-by-side without overlapping

### Requirement: Keyboard drag support
The board SHALL support keyboard-driven drag-and-drop via `@hello-pangea/dnd` built-in keyboard controls.

#### Scenario: Keyboard drag succeeds
- **WHEN** a keyboard user presses Space to pick up a card, arrow key to move, and Space to drop
- **THEN** the card moves, `PUT /candidates/:id` is called, and the live region announces the successful move

#### Scenario: Escape cancels drag
- **WHEN** a keyboard user presses Escape during a drag
- **THEN** the card returns to its original position and no API call is made

### Requirement: Screen-reader accessibility
Columns and cards SHALL have ARIA roles and labels readable by screen readers.

#### Scenario: Column announced
- **WHEN** a screen reader focuses on a column
- **THEN** the column name and candidate count are announced

#### Scenario: Card announced
- **WHEN** a screen reader focuses on a candidate card
- **THEN** the candidate's full name and score (or "not yet scored") are announced

## MODIFIED Requirements

### Requirement: Positions list fetches real data
The positions list page (`/positions`) SHALL fetch positions from `GET /position` and SHALL NOT use hardcoded mock data.

#### Scenario: Positions loaded from backend
- **WHEN** the user navigates to `/positions`
- **THEN** the page fetches `GET /position` and renders the returned positions

#### Scenario: Loading state shown
- **WHEN** the positions fetch is in-flight
- **THEN** a Bootstrap Spinner is displayed

#### Scenario: Error state shown
- **WHEN** the positions fetch fails
- **THEN** a Bootstrap Alert with variant "danger" is displayed

### Requirement: Positions list filters work on real data
The title and status filters SHALL filter the data returned from the backend.

#### Scenario: Title filter narrows results
- **WHEN** the user types in the title filter
- **THEN** only positions whose title contains the typed text (case-insensitive) are shown

#### Scenario: Status filter narrows results
- **WHEN** the user selects a status
- **THEN** only positions with that status are shown

### Requirement: "Ver proceso" navigates to Kanban board
Each position card SHALL include a "Ver proceso" button that navigates to `/positions/:id/kanban`.

#### Scenario: Kanban board opened from positions list
- **WHEN** the user clicks "Ver proceso" on a position card
- **THEN** the app navigates to `/positions/:id/kanban` for that position's id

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

### Requirement: Status displayed in Spanish
Position status values stored in English (`Open`, `Draft`, `Filled`, `Closed`) SHALL be displayed in Spanish. Status badges SHALL meet WCAG 1.4.3 colour contrast (minimum 4.5:1).

#### Scenario: Open status label
- **WHEN** a position has status `Open`
- **THEN** the badge displays "Abierto" with dark text on a yellow background (contrast ≥ 4.5:1)

#### Scenario: Draft status label
- **WHEN** a position has status `Draft`
- **THEN** the badge displays "Borrador"
