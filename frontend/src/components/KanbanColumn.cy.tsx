import React from 'react';
import { DragDropContext } from '@hello-pangea/dnd';
import KanbanColumn from './KanbanColumn';
import { InterviewStep, Candidate } from '../services/positionKanbanService';

const step: InterviewStep = {
  id: 1,
  interviewFlowId: 1,
  interviewTypeId: 1,
  name: 'Technical Interview',
  orderIndex: 1,
};

const makeCandidates = (count: number): Candidate[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    applicationId: 100 + i,
    fullName: `Candidate ${i + 1}`,
    currentInterviewStep: 'Technical Interview',
    averageScore: null,
  }));

// KanbanColumn contains a Droppable, so we only need DragDropContext here
const MountWrapper: React.FC<{ candidates: Candidate[] }> = ({ candidates }) => (
  <DragDropContext onDragEnd={() => {}}>
    <div className="row">
      <KanbanColumn step={step} candidates={candidates} />
    </div>
  </DragDropContext>
);

describe('KanbanColumn', () => {
  it('shows step name, badge with count, and candidate cards when candidates present', () => {
    cy.mount(<MountWrapper candidates={makeCandidates(2)} />);

    cy.contains('Technical Interview').should('be.visible');
    // Badge shows "2"
    cy.get('.badge').should('have.text', '2');
    // Two candidate card names are rendered
    cy.contains('Candidate 1').should('be.visible');
    cy.contains('Candidate 2').should('be.visible');
  });

  it('shows badge with 0 and no candidate cards when column is empty', () => {
    cy.mount(<MountWrapper candidates={[]} />);

    cy.get('.badge').should('have.text', '0');
    cy.contains('Candidate').should('not.exist');
  });
});
