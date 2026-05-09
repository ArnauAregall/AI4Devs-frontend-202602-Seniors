import React from 'react';
import { Col, Card, Badge } from 'react-bootstrap';
import { Droppable } from '@hello-pangea/dnd';
import { InterviewStep, Candidate } from '../services/positionKanbanService';
import CandidateCard from './CandidateCard';

interface KanbanColumnProps {
  step: InterviewStep;
  candidates: Candidate[];
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({ step, candidates }) => {
  return (
    <Col
      xs={12}
      sm={6}
      md={4}
      lg={3}
      className="mb-4"
      role="region"
      aria-label={step.name}
    >
      <Card className="h-100 shadow-sm">
        <Card.Header
          className="d-flex justify-content-between align-items-center"
          aria-label={`${step.name}, ${candidates.length} candidate${candidates.length !== 1 ? 's' : ''}`}
        >
          <span className="fw-bold">{step.name}</span>
          <Badge bg="secondary" pill>
            {candidates.length}
          </Badge>
        </Card.Header>
        <Card.Body className="p-2">
          <Droppable droppableId={String(step.id)}>
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                style={{ minHeight: '100px', maxHeight: '70vh', overflowY: 'auto' }}
              >
                {candidates.map((candidate, index) => (
                  <CandidateCard key={candidate.id} candidate={candidate} index={index} />
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </Card.Body>
      </Card>
    </Col>
  );
};

export default KanbanColumn;
