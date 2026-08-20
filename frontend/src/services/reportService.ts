import api from './api';
import { Report } from '../types';

export const reportService = {
  getReports: async (params?: { report_type?: string; status_filter?: string; confidentiality?: string }): Promise<Report[]> => {
    const response = await api.get<Report[]>('/reports', { params });
    return response.data;
  },

  getReportById: async (id: number): Promise<Report> => {
    const response = await api.get<Report>(`/reports/${id}`);
    return response.data;
  },

  createReport: async (data: { title: string; report_type: string; confidentiality?: string }): Promise<Report> => {
    const response = await api.post<Report>('/reports', data);
    return response.data;
  },

  getInvestigationBrief: async (caseId: number): Promise<any> => {
    const response = await api.get(`/reports/investigation/${caseId}`);
    return response.data;
  }
};
