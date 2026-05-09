import React from 'react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Positions from './Positions';

// Provide a stub kanban route so navigation assertions work
const AppWrapper = () => (
  <MemoryRouter initialEntries={['/positions']}>
    <Routes>
      <Route path="/positions" element={<Positions />} />
      <Route path="/positions/:id/kanban" element={<div>Kanban Board</div>} />
    </Routes>
  </MemoryRouter>
);

const twoPositions = [
  { id: 1, title: 'Frontend Engineer', status: 'Open', location: 'Remote', applicationDeadline: null },
  { id: 2, title: 'Backend Engineer', status: 'Open', location: 'Remote', applicationDeadline: null },
];

describe('Positions', () => {
  it('shows a spinner while data is loading', () => {
    cy.intercept('GET', '**/position', (req) => {
      req.reply({ body: [], delay: 2000 });
    });

    cy.mount(<AppWrapper />);

    cy.get('[role="status"]').should('be.visible');
    cy.get('main').should('exist');
  });

  it('shows an error alert when the positions fetch fails', () => {
    cy.intercept('GET', '**/position', { statusCode: 500 });

    cy.mount(<AppWrapper />);

    cy.get('.alert-danger').should('be.visible');
  });

  it('filters positions by title', () => {
    cy.intercept('GET', '**/position', { body: twoPositions });

    cy.mount(<AppWrapper />);

    cy.get('h1').should('contain', 'Posiciones');
    cy.contains('Frontend Engineer').should('be.visible');
    cy.contains('Backend Engineer').should('be.visible');

    cy.get('input#title-filter').type('Front');

    cy.contains('Frontend Engineer').should('be.visible');
    cy.contains('Backend Engineer').should('not.exist');

    cy.get('[aria-live="polite"]').should('contain', '1 posición encontrada');
  });

  it('navigates to the kanban board when "Ver proceso" is clicked', () => {
    cy.intercept('GET', '**/position', {
      body: [{ id: 1, title: 'Frontend Engineer', status: 'Open', location: 'Remote', applicationDeadline: null }],
    });

    cy.mount(<AppWrapper />);

    cy.get('h1').should('contain', 'Posiciones');
    cy.contains('Ver proceso').click();

    cy.contains('Kanban Board').should('be.visible');
  });
});
