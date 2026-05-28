export interface DailyMarketSummary {
  trade_date: string;
  fii_cash_net_cr: number;
  dii_cash_net_cr: number;
  fpi_equity_net_cr: number;
  fpi_debt_net_cr: number;
  fii_index_futures_net: number;
  pro_index_options_net: number;
  client_index_options_net: number;
  nifty_change_percent: number;
  banknifty_change_percent: number;
  midcap_change_percent: number;
  smallcap_change_percent: number;
  advance_decline_ratio: number;
  equity_mf_net_flow_cr: number;
  liquid_fund_net_flow_cr: number;
  sip_contribution_cr: number;
  usd_inr: number;
  india_vix: number;
  repo_rate: number;
  cpi_inflation: number;
  market_structure: string;
  risk_level: string; // e.g. "Low", "Medium", "High", "Critical"
  key_observation: string;
  domestic_support_score: number; // e.g. out of 10 or 100
  foreign_pressure_score: number; // e.g. out of 10 or 100
  breadth_health: string; // e.g. "Strong", "Moderate", "Weak"
  volatility_regime: string; // e.g. "Quiet", "Elevated", "Turbulent"
  retail_crowding_indicator: string;
  pro_hedging_bias: string;
  cross_market_risk_score: number;
  data_freshness_status: string; // e.g. "Fresh", "Delayed", "Stale"
  source_coverage_json: {
    coverage_score?: number;
    [key: string]: any;
  } | null;
  created_at: string;
}

export interface InternalMarketReport {
  id: string | number;
  report_date: string;
  report_type: string;
  executive_summary: string;
  institutional_flow_review: string;
  derivatives_positioning_review: string;
  index_sector_review: string;
  mutual_fund_flow_context: string;
  macro_volatility_context: string;
  key_patterns_surfaced: string;
  risk_notes: string;
  monitoring_points: string;
  stakeholder_view: string;
  signal_severity?: string | null;
  approval_status: string; // e.g. "Approved", "Needs Review", "Draft"
  report_quality_score: number;
  kpi_json: any;
  raw_ai_output: string;
  created_at: string;
}

export interface ReportReviewQueue {
  report_date: string;
  report_type: string;
  assigned_team: string;
  status: string; // e.g. "Approved", "Pending Review", "Under Review", "Escalated"
  priority: string; // e.g. "High", "Medium", "Low"
  review_notes: string | null;
  due_date: string;
  generated_at: string;
  reviewed_at: string | null;
  escalation_required: boolean;
  created_at: string;
}
