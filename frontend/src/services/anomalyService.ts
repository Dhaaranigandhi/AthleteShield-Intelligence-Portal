import api from './api';

export interface AnomalyItem {
  id: number;
  athlete_id: number;
  athlete_code: string;
  sport: string;
  country: string;
  primary_discipline: string;
  risk_score: number;
  risk_level: string;
  isolation_forest_signal: number;
  lof_signal: number;
  factor_breakdown: {
    biological_pattern?: { score: number; max: number };
    performance_pattern?: { score: number; max: number };
    testing_pattern?: { score: number; max: number };
    historical_indicator?: { score: number; max: number };
    network_indicator?: { score: number; max: number };
  };
  primary_explanation: string;
  last_analysis: string;
}

export interface AnalysisRunResult {
  status: string;
  run_code: string;
  items_analyzed: number;
  anomalies_detected: number;
  execution_duration_seconds: number;
  timestamp: string;
  algorithm: string;
  ethical_disclaimer: string;
}

export const anomalyService = {
  getAnomalies: async (): Promise<AnomalyItem[]> => {
    const response = await api.get<AnomalyItem[]>('/anomalies');
    return response.data;
  },

  runAnalysis: async (): Promise<AnalysisRunResult> => {
    const response = await api.post<AnalysisRunResult>('/anomalies/run');
    return response.data;
  },

  getExplainability: async (athleteId: number): Promise<any> => {
    const response = await api.get(`/anomalies/explain/${athleteId}`);
    return response.data;
  }
};
