export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export type Priority = 'low' | 'medium' | 'high';

export type InvestigationStatus = 'new' | 'under_review' | 'investigation' | 'additional_analysis' | 'closed';

export type UserRole = 'administrator' | 'investigator' | 'intelligence_analyst';

export type Role = UserRole;

export interface User {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  full_name: string;
  avatar_url?: string;
  is_active: boolean;
  created_at: string;
}

export interface Athlete {
  id: number;
  athlete_code: string;
  sport: string;
  country: string;
  age: number;
  gender: string;
  team_id?: number;
  team_name?: string;
  team?: {
    id: number;
    name: string;
    sport: string;
    country: string;
  };
  primary_discipline: string;
  status: string;
  risk_score: number;
  risk_level: RiskLevel;
  created_at: string;
  updated_at: string;
}

export interface TestRecord {
  id: number;
  test_code: string;
  athlete_id: number;
  competition_id?: number;
  test_type: string;
  test_date: string;
  testing_authority: string;
  biological_variance_score: number;
  interval_days: number;
  status: string;
}

export interface PerformanceRecord {
  id: number;
  athlete_id: number;
  competition_id?: number;
  event_name: string;
  performance_value: number;
  performance_unit: string;
  baseline_variance_pct: number;
  event_date: string;
}

export interface IntelligenceIndicator {
  id: number;
  athlete_id: number;
  indicator_type: string;
  score: number;
  title: string;
  description: string;
  severity: string;
  date_detected: string;
}

export interface Investigation {
  id: number;
  case_number: string;
  athlete_id: number;
  athlete_code?: string;
  athlete_sport?: string;
  athlete_country?: string;
  priority: Priority;
  status: InvestigationStatus;
  summary: string;
  assigned_investigator_id?: number;
  assigned_investigator_name?: string;
  risk_indicator_score: number;
  created_at: string;
  updated_at: string;
}

export interface Report {
  id: number;
  report_code: string;
  title: string;
  report_type: string;
  status: string;
  confidentiality: string;
  content_json?: string;
  created_by_id: number;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

export interface Dataset {
  id: number;
  name: string;
  filename: string;
  row_count: number;
  column_count: number;
  valid_records: number;
  invalid_records: number;
  status: string;
  uploaded_by_id: number;
  uploaded_by_name?: string;
  uploaded_at: string;
}

export interface SystemSetting {
  id: number;
  key: string;
  value: string;
  description?: string;
  category: string;
}

export interface AuditLog {
  id: number;
  user_id?: number;
  username: string;
  user_role: string;
  action: string;
  resource: string;
  result: string;
  severity: string;
  ip_address: string;
  details?: string;
  timestamp: string;
}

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

export interface NetworkNode {
  id: string;
  label: string;
  type: string;
  risk_level?: RiskLevel;
}

export interface NetworkEdge {
  id: string;
  source: string;
  target: string;
  label: string;
}

export interface NetworkData {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
}
