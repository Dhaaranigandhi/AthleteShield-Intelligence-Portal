import api from './api';
import { Dataset } from '../types';

export interface DatasetDetail extends Dataset {
  versions: Array<{
    id: number;
    version_number: number;
    filename: string;
    row_count: number;
    status: string;
    created_at: string;
  }>;
}

export const datasetService = {
  getDatasets: async (status_filter?: string): Promise<Dataset[]> => {
    const response = await api.get<Dataset[]>('/datasets', { params: { status_filter } });
    return response.data;
  },

  getDatasetById: async (id: number): Promise<DatasetDetail> => {
    const response = await api.get<DatasetDetail>(`/datasets/${id}`);
    return response.data;
  },

  uploadDataset: async (name: string, filename: string = 'custom_dataset_ingest.csv'): Promise<any> => {
    const response = await api.post('/datasets/upload', null, { params: { name, filename } });
    return response.data;
  },

  getDatasetPreview: async (id: number): Promise<any> => {
    const response = await api.get(`/datasets/${id}/preview`);
    return response.data;
  }
};
