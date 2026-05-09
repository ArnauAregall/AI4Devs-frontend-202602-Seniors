import React from 'react';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import CandidateCard from './CandidateCard';
import { Candidate } from '../services/positionKanbanService';

const makeCandidate = (overrides: Partial<Candidate> = {}): Candidate => ({
  id: 1,
  applicationId: 101,
  fullName: 'Alice Smith',
  currentInterviewStep: 'CV Review',
  averageScore: 4.0,
  ...overrides,
});

// CandidateCard uses Draggable which requires DragDropContext + Droppable wrappers
const MountWrapper: React.FC<{ candidate: Candidate }> = ({ candidate }) => (
  <DragDropContext onDragEnd={() => {}}>
    <Droppable droppableId="test-col">
      {(provided) => (
        <div ref={provided.innerRef} {...provided.droppableProps}>
          <CandidateCard candidate={candidate} index={0} />
          {provided.placeholder}
        </div>
      )}
    </Droppable>
  </DragDropContext>
);

describe('CandidateCard', () => {
  it('displays score when averageScore is present', () => {
    cy.mount(<MountWrapper candidate={makeCandidate({ averageScore: 3.5 })} />);
    cy.contains('★ 3.5').should('be.visible');
  });

  it('displays em-dash when averageScore is null', () => {
    cy.mount(<MountWrapper candidate={makeCandidate({ averageScore: null })} />);
    cy.contains('—').should('be.visible');
  });

  it('has an aria-label containing fullName and score', () => {
    cy.mount(
      <MountWrapper candidate={makeCandidate({ fullName: 'Alice Smith', averageScore: 4.0 })} />
    );
    cy.get('[aria-label]')
      .filter(':contains("Alice Smith")')
      .should('have.attr', 'aria-label')
      .and('include', 'Alice Smith')
      .and('include', 'score 4.0');
  });
});
