import axios from 'axios';
import API_BASE_URL from '../config';

export interface Position {
  id: number;
  title: string;
  status: string;
  applicationDeadline: string | null;
  location: string;
}

export const getPositions = async (): Promise<Position[]> => {
  const response = await axios.get<Position[]>(`${API_BASE_URL}/position`);
  return response.data;
};
