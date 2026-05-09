## MODIFIED Requirements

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

### Requirement: Keyboard drag support
The board SHALL support keyboard-driven drag-and-drop via `@hello-pangea/dnd` built-in keyboard controls.

#### Scenario: Keyboard drag succeeds
- **WHEN** a keyboard user presses Space to pick up a card, arrow key to move, and Space to drop
- **THEN** the card moves, `PUT /candidates/:id` is called, and the live region announces the successful move

#### Scenario: Escape cancels drag
- **WHEN** a keyboard user presses Escape during a drag
- **THEN** the card returns to its original position and no API call is made
