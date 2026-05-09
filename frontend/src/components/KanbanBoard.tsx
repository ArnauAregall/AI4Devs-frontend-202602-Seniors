import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Container, Row, Spinner, Alert, Toast, ToastContainer } from 'react-bootstrap';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import {
  getInterviewFlow,
  getCandidates,
  updateCandidateStage,
  InterviewStep,
  Candidate,
} from '../services/positionKanbanService';
import KanbanColumn from './KanbanColumn';

const KanbanBoard: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const positionId = Number(id);

  const [positionName, setPositionName]       = useState<string>('');
  const [interviewSteps, setInterviewSteps]   = useState<InterviewStep[]>([]);
  const [candidates, setCandidates]           = useState<Candidate[]>([]);
  const [loading, setLoading]                 = useState<boolean>(true);
  const [error, setError]                     = useState<string | null>(null);
  const [toastMessage, setToastMessage]       = useState<string | null>(null);
  const [showToast, setShowToast]             = useState<boolean>(false);
  const [announcement, setAnnouncement]       = useState<string>('');

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const announcementTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!id || isNaN(positionId)) {
      navigate('/positions');
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [flowData, candidatesData] = await Promise.all([
          getInterviewFlow(positionId),
          getCandidates(positionId),
        ]);

        setPositionName(flowData.positionName);
        const sortedSteps = [...flowData.interviewFlow.interviewSteps].sort(
          (a, b) => a.orderIndex - b.orderIndex
        );
        setInterviewSteps(sortedSteps);
        setCandidates(candidatesData);
      } catch {
        setError('Failed to load kanban board data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (announcementTimerRef.current) clearTimeout(announcementTimerRef.current);
    };
  }, [positionId, id, navigate]);

  const announce = (message: string) => {
    setAnnouncement(message);
    if (announcementTimerRef.current) clearTimeout(announcementTimerRef.current);
    announcementTimerRef.current = setTimeout(() => setAnnouncement(''), 1500);
  };

  const getCandidatesForStep = (step: InterviewStep): Candidate[] =>
    candidates.filter((c) => c.currentInterviewStep === step.name);

  const handleDragEnd = async (result: DropResult) => {
    const { source, destination, draggableId } = result;

    if (!destination || destination.droppableId === source.droppableId) {
      return;
    }

    const candidateId = Number(draggableId);
    const candidate = candidates.find((c) => c.id === candidateId);
    if (!candidate) return;

    const targetStep = interviewSteps.find((s) => String(s.id) === destination.droppableId);
    if (!targetStep) return;

    const snapshot = [...candidates];

    // Optimistic update
    setCandidates((prev) =>
      prev.map((c) =>
        c.id === candidateId ? { ...c, currentInterviewStep: targetStep.name } : c
      )
    );

    announce(`${candidate.fullName} moved to ${targetStep.name}`);

    try {
      await updateCandidateStage(candidate.id, candidate.applicationId, targetStep.id);
    } catch {
      // Rollback on failure
      setCandidates(snapshot);
      announce(`Move failed. ${candidate.fullName} returned to ${candidate.currentInterviewStep}`);
      setToastMessage(`Failed to move ${candidate.fullName}. Please try again.`);
      setShowToast(true);

      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setShowToast(false), 4000);
    }
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  return (
    <>
      <a href="#kanban-board" className="visually-hidden-focusable">
        Skip to Kanban board
      </a>

      {/* Screen-reader live region */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="visually-hidden"
        role="status"
      >
        {announcement}
      </div>

      <Container as="main" id="kanban-board" className="mt-4">
        <Row className="mb-3 align-items-center">
          <div className="col">
            <h1 className="h3 mb-0">{positionName}</h1>
          </div>
          <div className="col-auto">
            <Link to="/positions" className="btn btn-outline-secondary btn-sm">
              ← Back to Positions
            </Link>
          </div>
        </Row>

        <DragDropContext onDragEnd={handleDragEnd}>
          <Row>
            {interviewSteps.map((step) => (
              <KanbanColumn
                key={step.id}
                step={step}
                candidates={getCandidatesForStep(step)}
              />
            ))}
          </Row>
        </DragDropContext>
      </Container>

      <ToastContainer position="top-end" className="p-3" style={{ zIndex: 9999 }}>
        <Toast show={showToast} onClose={() => setShowToast(false)} bg="danger">
          <Toast.Header>
            <strong className="me-auto">Error</strong>
          </Toast.Header>
          <Toast.Body className="text-white">{toastMessage}</Toast.Body>
        </Toast>
      </ToastContainer>
    </>
  );
};

export default KanbanBoard;
