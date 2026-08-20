import api from './api';
import { Athlete, TestRecord, PerformanceRecord, IntelligenceIndicator } from '../types';

export interface AthleteListResponse {
  items: Athlete[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export const athleteService = {
  getAthletes: async (params?: {
    search?: string;
    sport?: string;
    risk_level?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<AthleteListResponse> => {
    const response = await api.get<AthleteListResponse>('/athletes', { params });
    return response.data;
  },

  getAthleteById: async (id: number): Promise<Athlete & {
    tests: TestRecord[];
    performance_records: PerformanceRecord[];
    intelligence_indicators: IntelligenceIndicator[];
    investigations_count: number;
  }> => {
    const response = await api.get(`/athletes/${id}`);
    return response.data;
  }
};
