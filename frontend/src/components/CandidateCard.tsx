import React from 'react';
import { Card } from 'react-bootstrap';
import { Draggable } from '@hello-pangea/dnd';
import { Candidate } from '../services/positionKanbanService';

interface CandidateCardProps {
  candidate: Candidate;
  index: number;
}

const formatScore = (score: number | null): string => {
  if (score === null || score === 0) return '—';
  return `★ ${score.toFixed(1)}`;
};

const CandidateCard: React.FC<CandidateCardProps> = ({ candidate, index }) => {
  const scoreLabel =
    candidate.averageScore && candidate.averageScore > 0
      ? `score ${candidate.averageScore.toFixed(1)}`
      : 'not yet scored';

  return (
    <Draggable draggableId={String(candidate.id)} index={index}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className="mb-2"
          aria-label={`${candidate.fullName}, ${scoreLabel}, currently in ${candidate.currentInterviewStep}`}
        >
          <Card className="shadow-sm">
            <Card.Body className="py-2 px-3">
              <div className="fw-semibold">{candidate.fullName}</div>
              <div className="text-muted small">{formatScore(candidate.averageScore)}</div>
            </Card.Body>
          </Card>
        </div>
      )}
    </Draggable>
  );
};

export default CandidateCard;
