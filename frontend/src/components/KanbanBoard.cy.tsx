import React from 'react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import KanbanBoard from './KanbanBoard';

// Wrap KanbanBoard in a MemoryRouter so useParams/useNavigate resolve correctly
const BoardAtPosition1 = () => (
  <MemoryRouter initialEntries={['/positions/1/kanban']}>
    <Routes>
      <Route path="/positions/:id/kanban" element={<KanbanBoard />} />
      <Route path="/positions" element={<div>Positions Page</div>} />
    </Routes>
  </MemoryRouter>
);

const interceptDefaults = () => {
  cy.intercept('GET', '**/position/1/interviewflow', { fixture: 'interviewflow.json' }).as(
    'getFlow'
  );
  cy.intercept('GET', '**/position/1/candidates', { fixture: 'candidates.json' }).as(
    'getCandidates'
  );
};

describe('KanbanBoard', () => {
  it('shows a spinner while data is loading', () => {
    cy.intercept('GET', '**/position/1/interviewflow', (req) => {
      req.reply({ fixture: 'interviewflow.json', delay: 2000 });
    });
    cy.intercept('GET', '**/position/1/candidates', { fixture: 'candidates.json' });

    cy.mount(<BoardAtPosition1 />);

    cy.get('[role="status"]').should('be.visible');
    cy.get('[role="region"]').should('not.exist');
  });

  it('shows an error alert when the interviewflow fetch fails', () => {
    cy.intercept('GET', '**/position/1/interviewflow', { statusCode: 500 });
    cy.intercept('GET', '**/position/1/candidates', { fixture: 'candidates.json' });

    cy.mount(<BoardAtPosition1 />);

    cy.get('.alert-danger').should('be.visible');
    cy.get('[role="region"]').should('not.exist');
  });

  it('renders columns sorted by orderIndex ascending', () => {
    // Steps deliberately out of order: 3, 1, 2
    cy.intercept('GET', '**/position/1/interviewflow', {
      body: {
        interviewFlow: {
          positionName: 'Test Position',
          interviewFlow: {
            id: 1,
            description: 'test',
            interviewSteps: [
              { id: 3, interviewFlowId: 1, interviewTypeId: 3, name: 'Cultural Fit', orderIndex: 3 },
              { id: 1, interviewFlowId: 1, interviewTypeId: 1, name: 'CV Review', orderIndex: 1 },
              { id: 2, interviewFlowId: 1, interviewTypeId: 2, name: 'Technical Interview', orderIndex: 2 },
            ],
          },
        },
      },
    });
    cy.intercept('GET', '**/position/1/candidates', { body: [] });

    cy.mount(<BoardAtPosition1 />);

    cy.get('[role="region"]').then(($cols) => {
      const names = [...$cols].map((el) => el.getAttribute('aria-label'));
      expect(names).to.deep.equal(['CV Review', 'Technical Interview', 'Cultural Fit']);
    });
  });

  it('does NOT call the stage API when the user presses Escape to cancel a drag', () => {
    interceptDefaults();
    cy.intercept('PUT', '**/candidates/*/stage', cy.spy().as('updateStage'));

    cy.mount(<BoardAtPosition1 />);
    cy.wait('@getFlow');
    cy.wait('@getCandidates');

    cy.get('[data-rfd-drag-handle-draggable-id="1"]')
      .focus()
      .trigger('keydown', { keyCode: 32, which: 32, key: ' ' }); // lift

    cy.get('body').trigger('keydown', { keyCode: 27, which: 27, key: 'Escape' }); // cancel

    // eslint-disable-next-line cypress/no-unnecessary-waiting
    cy.wait(300);
    cy.get('@updateStage').should('not.have.been.called');
  });

  it('moves a card optimistically and calls PUT stage on successful drag', () => {
    interceptDefaults();
    cy.intercept('PUT', '**/candidates/*/stage', { statusCode: 200, body: {} }).as('updateStage');

    cy.mount(<BoardAtPosition1 />);
    cy.wait('@getFlow');
    cy.wait('@getCandidates');

    // Alice Smith is in "CV Review" (column 1); drag her to "Technical Interview" (column 2)
    cy.get('[data-rfd-drag-handle-draggable-id="1"]')
      .focus()
      .trigger('keydown', { keyCode: 32, which: 32, key: ' ' }); // lift

    // dnd registers a window-level keydown listener during drag; dispatch there directly
    cy.window().then((win) => {
      win.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', keyCode: 39, bubbles: true, cancelable: true }));
      win.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', keyCode: 32, bubbles: true, cancelable: true }));
    });

    cy.wait('@updateStage').its('request.body').should('deep.include', {
      applicationId: 101,
      currentInterviewStep: 2, // step id for "Technical Interview"
    });

    // Card should now appear in the "Technical Interview" column
    cy.get('[role="region"][aria-label="Technical Interview"]').contains('Alice Smith');
  });

  it('rolls back card and shows a Toast when PUT stage fails', () => {
    interceptDefaults();
    cy.intercept('PUT', '**/candidates/*/stage', { statusCode: 500 }).as('updateStage');

    cy.mount(<BoardAtPosition1 />);
    cy.wait('@getFlow');
    cy.wait('@getCandidates');

    // Drag Alice Smith from CV Review → Technical Interview
    cy.get('[data-rfd-drag-handle-draggable-id="1"]')
      .focus()
      .trigger('keydown', { keyCode: 32, which: 32, key: ' ' }); // lift

    cy.window().then((win) => {
      win.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', keyCode: 39, bubbles: true, cancelable: true }));
      win.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', keyCode: 32, bubbles: true, cancelable: true }));
    });

    cy.wait('@updateStage');

    // Card should roll back to "CV Review"
    cy.get('[role="region"][aria-label="CV Review"]').contains('Alice Smith');

    // Toast with error text should be visible
    cy.get('.toast').should('be.visible');
  });
});
