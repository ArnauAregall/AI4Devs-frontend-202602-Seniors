## MODIFIED Requirements

### Requirement: Drag to same column is a no-op
Dropping a candidate card back into its origin column SHALL not call the stage update API.

#### Scenario: Same-column keyboard drag and cancel
- **WHEN** a keyboard user lifts a card and presses Escape
- **THEN** `PUT /candidates/:id` is NOT called
- **AND** the card remains in its original column

### Requirement: Successful cross-column drag updates stage
Dropping a candidate into a different column SHALL optimistically move the card and call `PUT /candidates/:id`.

#### Scenario: Keyboard drag to new column — API succeeds
- **WHEN** a keyboard user lifts a card from column A, moves to column B, and drops
- **THEN** the card appears in column B immediately (optimistic update)
- **AND** `PUT /candidates/:id` is called with the correct `applicationId` and target step `id`

### Requirement: Failed stage update rolls back and shows Toast
When `PUT /candidates/:id` returns an error, the card SHALL return to its original column and a Toast error notification SHALL appear.

#### Scenario: API failure rolls back
- **GIVEN** `PUT /candidates/:id` is intercepted to return 500
- **WHEN** a keyboard user drags a card to a different column
- **THEN** the card returns to its original column
- **AND** a Bootstrap Toast with error text is visible
