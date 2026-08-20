import api from './api';

export interface DashboardSummary {
  athletes_monitored: number;
  active_investigations: number;
  high_priority_cases: number;
  anomalies_identified: number;
  tests_analyzed: number;
  active_analysis_runs: number;
  risk_distribution: {
    Low: number;
    Medium: number;
    High: number;
  };
  sport_risk_distribution: Array<{
    sport: string;
    Low: number;
    Medium: number;
    High: number;
    total: number;
  }>;
  testing_pattern_overview: Array<{
    month: string;
    in_competition: number;
    out_of_competition: number;
    anomalies: number;
  }>;
  recent_intelligence: Array<{
    id: number;
    athlete_id: number;
    athlete_code: string;
    sport: string;
    title: string;
    description: string;
    severity: string;
    date: string;
  }>;
  priority_cases: Array<{
    id: number;
    case_number: string;
    athlete_id: number;
    athlete_code: string;
    athlete_sport: string;
    athlete_country: string;
    priority: string;
    status: string;
    summary: string;
    risk_indicator_score: number;
    created_at: string;
  }>;
}

export const dashboardService = {
  getSummary: async (): Promise<DashboardSummary> => {
    const response = await api.get<DashboardSummary>('/dashboard/summary');
    return response.data;
  }
};
