import api from './api';
import { Investigation, InvestigationStatus, Priority, Athlete } from '../types';

export interface InvestigationSummaryStats {
  active_investigations: number;
  high_priority_reviews: number;
  assigned_to_me: number;
  closed_cases: number;
  evidence_files: number;
}

export interface InvestigationDetail extends Investigation {
  notes: Array<{
    id: number;
    investigation_id: number;
    author_id: number;
    author_name: string;
    note_text: string;
    is_confidential: boolean;
    created_at: string;
  }>;
  evidence: Array<{
    id: number;
    investigation_id: number;
    uploader_id: number;
    uploader_name: string;
    filename: string;
    file_type: string;
    file_size_bytes: number;
    description?: string;
    uploaded_at: string;
  }>;
  athlete: Athlete;
}

export const investigationService = {
  getSummary: async (): Promise<InvestigationSummaryStats> => {
    const response = await api.get<InvestigationSummaryStats>('/investigations/summary');
    return response.data;
  },

  getInvestigations: async (params?: {
    search?: string;
    status_filter?: string;
    priority_filter?: string;
    sport_filter?: string;
  }): Promise<Investigation[]> => {
    const response = await api.get<Investigation[]>('/investigations', { params });
    return response.data;
  },

  getInvestigationById: async (id: number): Promise<InvestigationDetail> => {
    const response = await api.get<InvestigationDetail>(`/investigations/${id}`);
    return response.data;
  },

  createInvestigation: async (data: {
    athlete_id: number;
    priority: Priority;
    summary: string;
  }): Promise<Investigation> => {
    const response = await api.post<Investigation>('/investigations', data);
    return response.data;
  },

  updateStatus: async (id: number, status: string): Promise<any> => {
    const response = await api.patch(`/investigations/${id}/status`, { status });
    return response.data;
  },

  addNote: async (id: number, note_text: string, is_confidential: boolean = false): Promise<any> => {
    const response = await api.post(`/investigations/${id}/notes`, { note_text, is_confidential });
    return response.data;
  },

  addEvidence: async (
    id: number,
    filename: string,
    file_type: string = 'document',
    file_size_bytes: number = 150000,
    description?: string
  ): Promise<any> => {
    const response = await api.post(`/investigations/${id}/evidence`, null, {
      params: { filename, file_type, file_size_bytes, description }
    });
    return response.data;
  }
};
