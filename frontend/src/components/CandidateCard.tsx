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
  const scoreDisplay = formatScore(candidate.averageScore);
  const scoreLabel = scoreDisplay === '—' ? 'not yet scored' : `score ${scoreDisplay.slice(2)}`;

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
              <div className="text-muted small">{scoreDisplay}</div>
            </Card.Body>
          </Card>
        </div>
      )}
    </Draggable>
  );
};

export default CandidateCard;
