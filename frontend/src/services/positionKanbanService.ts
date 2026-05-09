import axios from 'axios';
import API_BASE_URL from '../config';

export interface InterviewStep {
  id: number;
  interviewFlowId: number;
  interviewTypeId: number;
  name: string;
  orderIndex: number;
}

export interface InterviewFlowResponse {
  positionName: string;
  interviewFlow: {
    id: number;
    description: string;
    interviewSteps: InterviewStep[];
  };
}

export interface Candidate {
  id: number;
  applicationId: number;
  fullName: string;
  currentInterviewStep: string;
  averageScore: number | null;
}

export const getInterviewFlow = async (positionId: number): Promise<InterviewFlowResponse> => {
  const response = await axios.get<{ interviewFlow: InterviewFlowResponse }>(
    `${API_BASE_URL}/position/${positionId}/interviewflow`
  );
  return response.data.interviewFlow;
};

export const getCandidates = async (positionId: number): Promise<Candidate[]> => {
  const response = await axios.get<Candidate[]>(
    `${API_BASE_URL}/position/${positionId}/candidates`
  );
  return response.data;
};

export const updateCandidateStage = async (
  candidateId: number,
  applicationId: number,
  currentInterviewStep: number
): Promise<void> => {
  await axios.put(`${API_BASE_URL}/candidates/${candidateId}/stage`, {
    applicationId,
    currentInterviewStep,
  });
};
