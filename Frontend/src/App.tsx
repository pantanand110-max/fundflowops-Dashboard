import { useState, useEffect, useCallback } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from './lib/supabase';
import type { DailyMarketSummary, InternalMarketReport, ReportReviewQueue } from './types/database';
import KPICard from './components/KPICard';
import MarketPulseCard from './components/MarketPulseCard';
import ReportView from './components/ReportView';
import SignalsPanel from './components/SignalsPanel';
import ReviewQueueTable from './components/ReviewQueueTable';
import ReportArchive from './components/ReportArchive';
import Badge from './components/Badge';
import AIEscalationPanel from './components/AIEscalationPanel';
import TrendIntelligenceSummary from './components/TrendIntelligenceSummary';
import LoginPage from './components/LoginPage';
import ReportsPage from './components/ReportsPage';

// Import Custom SVG Charting Components
import FlowsChart from './components/charts/FlowsChart';
import IndexPerformanceMatrix from './components/charts/IndexPerformanceMatrix';
import RiskScoreChart from './components/charts/RiskScoreChart';
import ReportVolumeChart from './components/charts/ReportVolumeChart';
import HistoricalTrends from './components/charts/HistoricalTrends';

// Ingest/Compile Pipeline Modal
import { ReportCompilerModal } from './components/ReportCompilerModal';

import { 
  Activity, 
  Shield, 
  Clock, 
  Database, 
  AlertCircle, 
  RefreshCw, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle,
  X,
  Info
} from 'lucide-react';

// ==========================================
// HIGH-FIDELITY REALISTIC MOCK DATA (FALLBACK)
// ==========================================

const generateMockDailySummaries = (): DailyMarketSummary[] => {
  const summaries: DailyMarketSummary[] = [];
  const baseDate = new Date('2026-05-22');
  
  for (let i = 0; i < 45; i++) {
    const dateObj = new Date(baseDate);
    dateObj.setDate(baseDate.getDate() - i);
    
    // Skip weekends to resemble actual market sessions
    const day = dateObj.getDay();
    if (day === 0 || day === 6) continue;
    
    const dateStr = dateObj.toISOString().split('T')[0];
    const angle = i / 3.5;
    
    // Create oscillating trend patterns
    const niftyChange = parseFloat((Math.sin(angle) * 0.65 + Math.cos(angle * 2) * 0.15 + (Math.random() - 0.5) * 0.2).toFixed(2));
    const fiiCash = Math.round(-1100 + Math.sin(angle) * 700 + (Math.random() - 0.5) * 300);
    const diiCash = Math.round(1400 + Math.cos(angle) * 600 + (Math.random() - 0.5) * 200);
    const indiaVix = parseFloat((14.0 + Math.sin(angle * 1.5) * 1.8 + Math.random() * 0.6).toFixed(2));
    const advDec = parseFloat((1.1 + Math.sin(angle) * 0.45 + (Math.random() - 0.5) * 0.15).toFixed(2));
    
    summaries.push({
      trade_date: dateStr,
      fii_cash_net_cr: fiiCash,
      dii_cash_net_cr: diiCash,
      fpi_equity_net_cr: Math.round(fiiCash * 0.82),
      fpi_debt_net_cr: Math.round(160 + Math.sin(angle) * 70),
      fii_index_futures_net: Math.round(fiiCash * 2.8),
      pro_index_options_net: 100000 + Math.round(Math.cos(angle) * 35000),
      client_index_options_net: -80000 - Math.round(Math.sin(angle) * 25000),
      nifty_change_percent: niftyChange,
      banknifty_change_percent: parseFloat((niftyChange * 1.12).toFixed(2)),
      midcap_change_percent: parseFloat((niftyChange + 0.38).toFixed(2)),
      smallcap_change_percent: parseFloat((niftyChange + 0.52).toFixed(2)),
      advance_decline_ratio: Math.max(0.2, advDec),
      equity_mf_net_flow_cr: Math.round(720 + Math.sin(angle / 2.2) * 120),
      liquid_fund_net_flow_cr: Math.round(-150 + Math.cos(angle) * 350),
      sip_contribution_cr: 750 + Math.round((45 - i) * 0.4),
      usd_inr: parseFloat((83.42 + Math.sin(angle / 6) * 0.10).toFixed(2)),
      india_vix: indiaVix,
      repo_rate: 6.50,
      cpi_inflation: 4.85,
      market_structure: niftyChange > 0.3 ? 'Constructive breakout' : niftyChange < -0.3 ? 'Consolidating range' : 'Quiet rangebound trading',
      risk_level: indiaVix > 15.2 ? 'High' : indiaVix > 13.5 ? 'Medium' : 'Low',
      key_observation: 'FII cash selling persists in heavyweights, but DII absorption and SIP flows provide a strong floor. Option chain shows heavy call writing at 22,500.',
      domestic_support_score: Math.min(100, Math.max(0, Math.round(76 + Math.cos(angle) * 12))),
      foreign_pressure_score: Math.min(100, Math.max(0, Math.round(68 + Math.sin(angle) * 10))),
      breadth_health: advDec > 1.25 ? 'Strong' : advDec > 0.8 ? 'Moderate' : 'Weak',
      volatility_regime: indiaVix < 13.2 ? 'Quiet' : indiaVix < 15.8 ? 'Elevated' : 'Turbulent',
      retail_crowding_indicator: 'Neutral',
      pro_hedging_bias: 'Mild Hedging',
      cross_market_risk_score: Math.round(44 + Math.sin(angle) * 7),
      data_freshness_status: 'Fresh',
      source_coverage_json: { coverage_score: 96, sources: ['NSE', 'BSE', 'CDSL', 'AMFI'] },
      created_at: new Date(dateObj.getTime() - i * 1000 * 60 * 60).toISOString()
    });
    
    if (summaries.length >= 30) break;
  }
  return summaries;
};

const mockDailySummaries: DailyMarketSummary[] = generateMockDailySummaries();

const mockReports: InternalMarketReport[] = [
  {
    id: 'rep_001',
    report_date: '2026-05-22',
    report_type: 'Daily Intelligence',
    executive_summary: 'AI Operations analysis shows a constructive structure in mid and small-caps despite headline Nifty consolidation. High-frequency option positioning points to tight ranges.',
    institutional_flow_review: 'FIIs sold INR 1,240.50 Cr in the cash segment, continuing their multi-session exit. This was matched by DII cash purchases of INR 1,850.30 Cr. FPI debt remains bid.',
    derivatives_positioning_review: 'FIIs added short index futures, index options are dominated by client longs (retail crowding in OTM calls) and pro shorts (heavy option writing at near strikes).',
    index_sector_review: 'Midcap and Smallcap indices outperformed (+0.85% and +1.12% respectively) driven by capital goods and pharma. BankNifty dragged (-0.15%) due to private bank selling.',
    mutual_fund_flow_context: 'Equity mutual fund inflows remain healthy with strong SIP backing, shielding domestic market from direct FII outflows. Liquid funds saw standard weekend outflows.',
    macro_volatility_context: 'VIX remains low at 14.25, signaling comfort. USDINR stable at 83.45. Repo rate constant at 6.50% following latest RBI minutes highlighting inflation focus.',
    key_patterns_surfaced: 'Divergence Alert: High retail crowding in out-of-the-money calls on BankNifty while FII index shorts are near multi-month highs. High probability of a squeeze or consolidation.',
    risk_notes: 'Divergent movements between heavyweights and midcaps. Any sudden dollar index strengthening could trigger accelerated FII cash exits, testing DII liquidity buffers.',
    monitoring_points: 'Watch the 22,300 support level on Nifty and 47,800 on BankNifty. Monitor net SIP flows vs FII redemption velocity.',
    stakeholder_view: 'Risk Committee & FII Desk',
    signal_severity: 'High',
    approval_status: 'Approved',
    report_quality_score: 94,
    kpi_json: {},
    raw_ai_output: '',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
  },
  {
    id: 'rep_002',
    report_date: '2026-05-21',
    report_type: 'Daily Intelligence',
    executive_summary: 'Consolidation report. Volatility spike in early trade due to crude price movements, recovered by strong domestic bid in afternoon trade.',
    institutional_flow_review: 'FII sold INR 950 Cr, DII bought INR 1,120 Cr. Retail net buyers in cash segment.',
    derivatives_positioning_review: 'Short covering observed in index futures. Put-Call Ratio (PCR) climbs to 1.1.',
    index_sector_review: 'IT sector rebound led by Tier-2 names. Metals dragged due to global commodities softening.',
    mutual_fund_flow_context: 'Steady inflows. No major liquidations.',
    macro_volatility_context: 'India VIX touched 15.10 before closing lower. Crude oil stabilizing at $83.5.',
    key_patterns_surfaced: 'Sector rotation from heavy banking into select IT and Autos. Risk teams should adjust sector beta.',
    risk_notes: 'Sector dispersion is widening. Individual stock risk is high despite index stability.',
    monitoring_points: 'US 10-year yield movements. Sectoral weights rebalancing.',
    stakeholder_view: 'Investment Board',
    signal_severity: 'Medium',
    approval_status: 'Approved',
    report_quality_score: 91,
    kpi_json: {},
    raw_ai_output: '',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString()
  },
  {
    id: 'rep_003',
    report_date: '2026-05-20',
    report_type: 'Weekly Risk Assessment',
    executive_summary: 'Weekly comprehensive risk review. Structural health indicators remain positive. Leverage levels in system are moderate.',
    institutional_flow_review: 'Weekly net flows: FII -INR 4,500 Cr; DII +INR 6,100 Cr. Retail net flow positive.',
    derivatives_positioning_review: 'System open interest is concentrated in near-month series. Rollover activity is in line with historical averages.',
    index_sector_review: 'Nifty IT index down 1.8% for the week. Nifty Auto up 3.2% for the week.',
    mutual_fund_flow_context: 'Inflows at multi-month high. High cash balances held by top-performing funds.',
    macro_volatility_context: 'Inflation prints came in at 4.85%, line with consensus. VIX stable.',
    key_patterns_surfaced: 'FII options hedging bias has shifted from bearish to net-neutral. Under-hedged portfolios should remain cautious.',
    risk_notes: 'Retail derivative participation at historic highs. Sudden volatility spike could trigger stop-loss cascades.',
    monitoring_points: 'India VIX weekly close. SIP run-rate momentum.',
    stakeholder_view: 'All Teams',
    signal_severity: 'Low',
    approval_status: 'Approved',
    report_quality_score: 88,
    kpi_json: {},
    raw_ai_output: '',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 50).toISOString()
  },
  {
    id: 'rep_004',
    report_date: '2026-05-19',
    report_type: 'Daily Intelligence',
    executive_summary: 'Market bounced back from key support thresholds. Advance decline ratio surges to 1.8x, signaling healthy participation.',
    institutional_flow_review: 'FII cash buying seen in banking heavyweights. DII net neutral.',
    derivatives_positioning_review: 'Heavy short covering in BankNifty futures. Pro options writer selling shifted to downside puts.',
    index_sector_review: 'Financial services and Realty led the gains, Pharma closed in negative territory.',
    mutual_fund_flow_context: 'Liquid funds saw INR 2,100 Cr corporate inflows. Equity funds saw steady SIP additions.',
    macro_volatility_context: 'Global yields stabilized post FOMC minutes. INR trading in tight range.',
    key_patterns_surfaced: 'Short squeeze in private banks completed. Momentum shift to midcap capital goods.',
    risk_notes: 'Over-extension in select midcap valuations. Sectoral rotation velocity is increasing.',
    monitoring_points: 'US Dollar index (DXY) 104.5 resistance level.',
    stakeholder_view: 'FII Desk & Research Desk',
    signal_severity: 'Low',
    approval_status: 'Approved',
    report_quality_score: 92,
    kpi_json: {},
    raw_ai_output: '',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 73).toISOString()
  },
  {
    id: 'rep_005',
    report_date: '2026-05-18',
    report_type: 'Daily Intelligence',
    executive_summary: 'Consolidation around 20-day moving average. Volume was below average, showing retail caution.',
    institutional_flow_review: 'FII cash outflow INR 180 Cr, DII cash inflow INR 320 Cr.',
    derivatives_positioning_review: 'Option skew shows high fear in short term put option pricing. Hedging costs spiked.',
    index_sector_review: 'Metal stocks slipped on weak Chinese export guidance. FMCG held the index flat.',
    mutual_fund_flow_context: 'Steady inflows. No major liquidations.',
    macro_volatility_context: 'India VIX stable at 14.8. Brent crude flat at $83.1.',
    key_patterns_surfaced: 'Defensive buying in FMCG/Consumables. High leverage in retail derivatives.',
    risk_notes: 'Derivatives open interest levels indicate slight overcrowding in long options.',
    monitoring_points: 'Option Pain levels at 22,400.',
    stakeholder_view: 'Risk Operations',
    signal_severity: 'Medium',
    approval_status: 'Approved',
    report_quality_score: 90,
    kpi_json: {},
    raw_ai_output: '',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString()
  }
];

const mockQueue: ReportReviewQueue[] = [
  {
    report_date: '2026-05-23',
    report_type: 'Daily Intelligence',
    assigned_team: 'Risk Operations',
    status: 'Pending Review',
    priority: 'High',
    review_notes: 'Awaiting end-of-day derivative reconciliation from NSE before sign-off.',
    due_date: '2026-05-24',
    generated_at: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    reviewed_at: null,
    escalation_required: false,
    created_at: new Date(Date.now() - 1000 * 60 * 45).toISOString()
  },
  {
    report_date: '2026-05-22',
    report_type: 'Weekly Risk Assessment',
    assigned_team: 'Research Desk',
    status: 'Needs Review',
    priority: 'High',
    review_notes: 'Sector weights divergence needs to be reviewed against the benchmark constraints.',
    due_date: '2026-05-23',
    generated_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    reviewed_at: null,
    escalation_required: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
  },
  {
    report_date: '2026-05-21',
    report_type: 'Daily Intelligence',
    assigned_team: 'Risk Operations',
    status: 'Approved',
    priority: 'Low',
    review_notes: 'Reconciliation checked. All numbers matching CDSL reports.',
    due_date: '2026-05-22',
    generated_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    reviewed_at: new Date(Date.now() - 1000 * 60 * 60 * 46).toISOString(),
    escalation_required: false,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString()
  },
  {
    report_date: '2026-05-20',
    report_type: 'Weekly Risk Assessment',
    assigned_team: 'Risk Operations',
    status: 'Upcoming',
    priority: 'Medium',
    review_notes: 'Awaiting generation of weekly sector metrics.',
    due_date: '2026-05-25',
    generated_at: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    reviewed_at: null,
    escalation_required: false,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString()
  }
];

// Toast Type
interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

interface ManagerDashboardProps {
  dailySummaries: DailyMarketSummary[];
  latestReport: InternalMarketReport | null;
  reviewQueue: ReportReviewQueue[];
  archiveReports: InternalMarketReport[];
  loading: boolean;
}

interface AnalystDashboardProps {
  dailySummaries: DailyMarketSummary[];
  reviewQueue: ReportReviewQueue[];
  archiveReports: InternalMarketReport[];
  loading: boolean;
  showCompilerModal: boolean;
  setShowCompilerModal: React.Dispatch<React.SetStateAction<boolean>>;
  selectedReportType: string;
  setSelectedReportType: React.Dispatch<React.SetStateAction<string>>;
  selectedStakeholderView: string;
  setSelectedStakeholderView: React.Dispatch<React.SetStateAction<string>>;
  loadDbData: (isManualRefresh?: boolean) => Promise<void>;
  currentKeyPatterns: string | undefined;
  currentKeyObservation: string | undefined;
  dailySummary: DailyMarketSummary | null;
  reportToDisplay: InternalMarketReport | null;
  setSelectedReport: React.Dispatch<React.SetStateAction<InternalMarketReport | null>>;
}

export default function App() {
  return (
    <Router>
      <DashboardMain />
    </Router>
  );
}

export function DashboardMain() {
  const navigate = useNavigate();
  const location = useLocation();
  const [userRole, setUserRole] = useState(() => localStorage.getItem('user_role'));

  // Redirect if not authenticated
  useEffect(() => {
    if (!userRole && location.pathname !== '/login') {
      navigate('/login');
    }
  }, [userRole, location.pathname, navigate]);

  // Redirect authenticated user from login page
  useEffect(() => {
    if (userRole && location.pathname === '/login') {
      if (userRole === 'manager') {
        navigate('/manager');
      } else {
        navigate('/analyst');
      }
    }
  }, [userRole, location.pathname, navigate]);

  // Root redirect logic
  useEffect(() => {
    if (location.pathname === '/') {
      if (userRole === 'manager') {
        navigate('/manager');
      } else if (userRole === 'analyst') {
        navigate('/analyst');
      } else {
        navigate('/login');
      }
    }
  }, [userRole, location.pathname, navigate]);

  const handleLoginSuccess = (role: string, email: string) => {
    localStorage.setItem('user_role', role);
    localStorage.setItem('user_email', email);
    setUserRole(role);
    if (role === 'manager') {
      navigate('/manager');
    } else {
      navigate('/analyst');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user_role');
    localStorage.removeItem('user_email');
    setUserRole(null);
    navigate('/login');
  };

  // Database States
  const [dailySummaries, setDailySummaries] = useState<DailyMarketSummary[]>([]);
  const [latestReport, setLatestReport] = useState<InternalMarketReport | null>(null);
  const [selectedReport, setSelectedReport] = useState<InternalMarketReport | null>(null);
  const [reviewQueue, setReviewQueue] = useState<ReportReviewQueue[]>([]);
  const [archiveReports, setArchiveReports] = useState<InternalMarketReport[]>([]);
  
  // Loading & UI States
  const [loading, setLoading] = useState(true);
  const [showCompilerModal, setShowCompilerModal] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  
  // Report Ingestion Parameters state
  const [selectedReportType, setSelectedReportType] = useState('daily_internal_market_intelligence');
  const [selectedStakeholderView, setSelectedStakeholderView] = useState('research_team');

  // Callback when compilation pipeline successfully finishes
  const handleCompilerComplete = (newData: {
    newReport: InternalMarketReport;
    newSummary: DailyMarketSummary;
    newQueueItem: ReportReviewQueue;
  }) => {
    setArchiveReports((prev) => [newData.newReport, ...prev.slice(0, 4)]);
    setLatestReport(newData.newReport);
    setSelectedReport(newData.newReport);
    setDailySummaries((prev) => [newData.newSummary, ...prev.slice(0, 4)]);
    setReviewQueue((prev) => [newData.newQueueItem, ...prev]);
  };

  // Toast Helper
  const addToast = useCallback((type: 'success' | 'error' | 'info', title: string, message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, title, message }]);
    
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Fetch Data from Supabase
  const loadDbData = useCallback(async (isManualRefresh = false) => {
    setLoading(true);

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

    const isUnconfigured = 
      !supabaseUrl || 
      !supabaseAnonKey || 
      supabaseUrl.includes('your-project-id') || 
      supabaseAnonKey.includes('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9');

    if (isUnconfigured) {
      console.log('Supabase unconfigured, launching Demo Mode with mock data...');
      setIsDemoMode(true);
      
      setTimeout(() => {
        setDailySummaries(mockDailySummaries);
        setLatestReport(mockReports[0]);
        setSelectedReport(mockReports[0]);
        setReviewQueue(mockQueue);
        setArchiveReports(mockReports);
        setLoading(false);
        if (isManualRefresh) {
          addToast('success', 'Data Refreshed', 'Simulated capital markets data loaded successfully (Demo Mode).');
        }
      }, 650);
      return;
    }

    try {
      // 1. Fetch Latest 30 Daily Market Summaries for Charting
      const { data: summaryData, error: summaryError } = await supabase
        .from('daily_market_summary')
        .select('*')
        .order('trade_date', { ascending: false })
        .limit(30);

      if (summaryError) throw summaryError;

      // 2. Fetch Latest Report for view
      const { data: reportData, error: reportError } = await supabase
        .from('internal_market_reports')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1);

      if (reportError) throw reportError;
      const latestRep = reportData && reportData.length > 0 ? (reportData[0] as InternalMarketReport) : null;

      // 3. Fetch Review Queue
      const { data: queueData, error: queueError } = await supabase
        .from('report_review_queue')
        .select('*')
        .order('created_at', { ascending: false });

      if (queueError) throw queueError;

      // 4. Fetch Archive (last 5 reports)
      const { data: archiveData, error: archiveError } = await supabase
        .from('internal_market_reports')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

      if (archiveError) throw archiveError;

      // Update state
      setDailySummaries(summaryData || []);
      setLatestReport(latestRep);
      setSelectedReport((prev) => {
        if (!prev || (latestReport && prev.id === latestReport.id)) {
          return latestRep;
        }
        return prev;
      });
      setReviewQueue(queueData || []);
      setArchiveReports(archiveData || []);
      setIsDemoMode(false);

      if (isManualRefresh) {
        addToast('success', 'Data Refreshed', 'Database queried successfully. Latest dashboard metrics synchronized.');
      }
    } catch (err: any) {
      console.error('Error loading Supabase data, falling back to Demo Mode:', err);
      setIsDemoMode(true);
      setDailySummaries(mockDailySummaries);
      setLatestReport(mockReports[0]);
      setSelectedReport(mockReports[0]);
      setReviewQueue(mockQueue);
      setArchiveReports(mockReports);
      
      addToast('error', 'Database Connection Failed', `Falling back to Demo Mode. Error: ${err.message || 'Unreachable'}`);
    } finally {
      setLoading(false);
    }
  }, [latestReport, addToast]);

  // Initial Load & Polling setup
  useEffect(() => {
    loadDbData();

    const interval = setInterval(() => {
      loadDbData();
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // Note: handleGenerateReport has been replaced by the ReportCompilerModal pipeline component

  const dailySummary = dailySummaries.length > 0 ? dailySummaries[0] : null;
  const reportToDisplay = selectedReport || latestReport;
  const currentKeyPatterns = reportToDisplay?.key_patterns_surfaced;
  const currentKeyObservation = dailySummary?.key_observation;

  if (location.pathname === '/login') {
    return (
      <div className="dashboard-container">
        <LoginPage onLoginSuccess={handleLoginSuccess} />
        {/* Toast Notification System */}
        <div className="toast-container">
          {toasts.map((toast) => (
            <div key={toast.id} className={`toast toast-${toast.type}`}>
              <div className="toast-icon">
                {toast.type === 'success' && <CheckCircle2 size={16} className="toast-icon-success" />}
                {toast.type === 'error' && <AlertTriangle size={16} className="toast-icon-error" />}
                {toast.type === 'info' && <RefreshCw size={16} className="toast-icon-info spinner" />}
              </div>
              <div className="toast-body">
                <div className="toast-title">{toast.title}</div>
                <div className="toast-message">{toast.message}</div>
              </div>
              <button className="toast-close" onClick={() => removeToast(toast.id)}>
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Top Navbar */}
      <nav className="nav-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="brand-logo" style={{ width: '32px', height: '32px', fontSize: '1rem', boxShadow: 'none' }}>FF</div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', background: 'linear-gradient(to right, #ffffff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            FundFlowOps
          </span>
        </div>

        <div className="nav-links">
          <NavLink to="/manager" className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}>
            Manager View
          </NavLink>
          <NavLink to="/analyst" className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}>
            Analyst View
          </NavLink>
          <NavLink to="/reports" className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}>
            Report Archive
          </NavLink>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ 
            fontSize: '0.7rem', 
            fontWeight: 700, 
            padding: '0.25rem 0.5rem', 
            borderRadius: '4px',
            background: userRole === 'manager' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(16, 185, 129, 0.15)',
            color: userRole === 'manager' ? '#60a5fa' : '#34d399',
            border: `1px solid ${userRole === 'manager' ? 'rgba(59, 130, 246, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`,
            textTransform: 'uppercase'
          }}>
            {userRole}
          </span>
          <button 
            onClick={handleLogout}
            style={{
              background: 'transparent',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-secondary)',
              borderRadius: '6px',
              padding: '0.35rem 0.75rem',
              fontSize: '0.75rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.4)';
              e.currentTarget.style.color = '#f87171';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-subtle)';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }}
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Header */}
      <header className="dashboard-header">
        <div className="header-top">
          <div className="brand-section">
            <div className="brand-logo">FF</div>
            <div>
              <h1 className="brand-title">FundFlowOps Command Center</h1>
              <div className="brand-subtitle">AI Operations & Reporting Agent for Indian Capital Markets Teams</div>
            </div>
          </div>
          <div className="header-disclaimer">
            <span style={{ fontWeight: 600, color: 'var(--color-danger)' }}>INTERNAL RISK OPERATIONS DISCLOSURE:</span> 
            {' '}This command center contains proprietary market intelligence data. Strictly for internal research and risk management use. Not financial advice or trade recommendation.
          </div>
        </div>

        {/* Demo Mode Banner */}
        {isDemoMode && (
          <div style={{
            background: 'rgba(234, 179, 8, 0.08)',
            border: '1px dashed rgba(234, 179, 8, 0.3)',
            borderRadius: '8px',
            padding: '0.65rem 1rem',
            fontSize: '0.8rem',
            color: '#fef08a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: '0.75rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Info size={14} style={{ color: 'var(--color-warning)' }} />
              <span>
                <strong>DEMO MODE ACTIVE:</strong> Supabase settings are unconfigured or database tables are blank. Displaying interactive simulated data.
              </span>
            </div>
            <div style={{ fontSize: '0.75rem', opacity: 0.8, color: 'var(--text-secondary)' }}>
              Fill in <code>.env</code> with credentials to enable live database feeds.
            </div>
          </div>
        )}
      </header>

      {/* Operational Status Ribbon */}
      <div className="glass-panel" style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '0.5rem 1rem', 
        borderRadius: '8px', 
        fontSize: '0.75rem', 
        color: 'var(--text-secondary)',
        gap: '1rem',
        flexWrap: 'wrap',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        background: 'rgba(15, 23, 42, 0.4)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }}></span>
          <span>Risk Regime: <strong style={{ color: 'var(--text-primary)' }}>{dailySummary?.volatility_regime || 'Quiet'} Regime ({dailySummary?.risk_level || 'Low'} Risk)</strong></span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ 
            display: 'inline-block', 
            width: '6px', 
            height: '6px', 
            borderRadius: '50%', 
            background: 
              reportToDisplay?.signal_severity === 'Critical' ? '#ef4444' : 
              reportToDisplay?.signal_severity === 'High' ? '#f97316' : 
              reportToDisplay?.signal_severity === 'Medium' ? '#eab308' : '#10b981',
            boxShadow: `0 0 8px ${
              reportToDisplay?.signal_severity === 'Critical' ? '#ef4444' : 
              reportToDisplay?.signal_severity === 'High' ? '#f97316' : 
              reportToDisplay?.signal_severity === 'Medium' ? '#eab308' : '#10b981'
            }`
          }}></span>
          <span>Signal Severity: <strong style={{ 
            color: 
              reportToDisplay?.signal_severity === 'Critical' ? '#f87171' : 
              reportToDisplay?.signal_severity === 'High' ? '#fb923c' : 
              reportToDisplay?.signal_severity === 'Medium' ? '#facc15' : '#34d399'
          }}>{reportToDisplay?.signal_severity || 'Medium'}</strong></span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: '#0ea5e9', boxShadow: '0 0 8px #0ea5e9' }}></span>
          <span>Data Freshness: <strong style={{ color: 'var(--text-primary)' }}>{dailySummary?.data_freshness_status || 'Fresh'}</strong></span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: 'var(--text-muted)' }}></span>
          <span>Latest Report Sync: <strong style={{ color: 'var(--text-primary)' }}>{reportToDisplay ? new Date(reportToDisplay.created_at).toLocaleTimeString() : 'N/A'}</strong></span>
        </div>
      </div>

      {/* Pages content */}
      <Routes>
        <Route path="/manager" element={
          <ManagerDashboard 
            dailySummaries={dailySummaries}
            latestReport={latestReport}
            reviewQueue={reviewQueue}
            archiveReports={archiveReports}
            loading={loading}
          />
        } />
        <Route path="/analyst" element={
          <AnalystDashboard 
            dailySummaries={dailySummaries}
            reviewQueue={reviewQueue}
            archiveReports={archiveReports}
            loading={loading}
            showCompilerModal={showCompilerModal}
            setShowCompilerModal={setShowCompilerModal}
            selectedReportType={selectedReportType}
            setSelectedReportType={setSelectedReportType}
            selectedStakeholderView={selectedStakeholderView}
            setSelectedStakeholderView={setSelectedStakeholderView}
            loadDbData={loadDbData}
            setSelectedReport={setSelectedReport}
            currentKeyPatterns={currentKeyPatterns}
            currentKeyObservation={currentKeyObservation}
            dailySummary={dailySummary}
            reportToDisplay={reportToDisplay}
          />
        } />
        <Route path="/reports" element={
          <ReportsPage reports={archiveReports} />
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Toast Notification System */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            <div className="toast-icon">
              {toast.type === 'success' && <CheckCircle2 size={16} className="toast-icon-success" />}
              {toast.type === 'error' && <AlertTriangle size={16} className="toast-icon-error" />}
              {toast.type === 'info' && <RefreshCw size={16} className="toast-icon-info spinner" />}
            </div>
            <div className="toast-body">
              <div className="toast-title">{toast.title}</div>
              <div className="toast-message">{toast.message}</div>
            </div>
            <button className="toast-close" onClick={() => removeToast(toast.id)}>
              <X size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* AI Intelligence Ingestion & In-Memory Compiler overlay */}
      <ReportCompilerModal
        isOpen={showCompilerModal}
        isDemoMode={isDemoMode || !import.meta.env.VITE_MAKE_WEBHOOK_URL || import.meta.env.VITE_MAKE_WEBHOOK_URL.includes('your-webhook-id') || import.meta.env.VITE_MAKE_WEBHOOK_URL === ''}
        webhookUrl={import.meta.env.VITE_MAKE_WEBHOOK_URL || ''}
        onClose={() => setShowCompilerModal(false)}
        onComplete={handleCompilerComplete}
        addToast={addToast}
        loadDbData={loadDbData}
        reportType={selectedReportType}
        stakeholderView={selectedStakeholderView}
      />
    </div>
  );
}

// ==========================================
// MANAGER DASHBOARD VIEW
// ==========================================

export const ManagerDashboard: React.FC<ManagerDashboardProps> = ({ 
  dailySummaries, 
  latestReport, 
  reviewQueue, 
  archiveReports, 
  loading 
}) => {
  if (loading) {
    return (
      <div className="glass-panel" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  const pendingReviewsCount = reviewQueue.filter((item: ReportReviewQueue) => item.status !== 'Approved').length;
  const highPriorityAlertsCount = reviewQueue.filter((item: ReportReviewQueue) => item.priority.toLowerCase() === 'high' || item.escalation_required).length;
  const escalationRequiredCount = reviewQueue.filter((item: ReportReviewQueue) => item.escalation_required).length;
  const latestRegime = dailySummaries.length > 0 ? dailySummaries[0].volatility_regime : 'N/A';
  const lastAiRun = latestReport ? new Date(latestReport.created_at).toLocaleString() : 'N/A';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <h2 className="section-title">
        <Shield size={18} style={{ color: 'var(--accent-primary)' }} />
        Executive Operations & Risk Dashboard
      </h2>

      {/* Snapshot Cards */}
      <section className="snapshots-grid">
        <KPICard
          title="Overall Market Risk"
          value={<Badge type="risk" value={dailySummaries[0]?.risk_level || 'N/A'} />}
          description="Derived volatility and flow metrics"
          icon={<Shield size={16} />}
        />
        <KPICard
          title="Data Freshness"
          value={dailySummaries[0]?.data_freshness_status || 'N/A'}
          description="Feed synchronisation status"
          icon={<Clock size={16} />}
        />
        <KPICard
          title="Source Coverage"
          value={dailySummaries[0]?.source_coverage_json?.coverage_score ? `${dailySummaries[0].source_coverage_json.coverage_score}%` : '96%'}
          description="Aggregate compliance feeds active"
          icon={<Database size={16} />}
        />
        <KPICard
          title="Pending Reviews"
          value={pendingReviewsCount}
          description="Awaiting Operations approval"
          icon={<AlertCircle size={16} style={{ color: pendingReviewsCount > 0 ? 'var(--color-warning)' : 'inherit' }} />}
        />
        <KPICard
          title="High Priority Alerts"
          value={highPriorityAlertsCount}
          description="Requires immediate escalation"
          icon={<AlertTriangle size={16} style={{ color: highPriorityAlertsCount > 0 ? 'var(--color-danger)' : 'inherit' }} />}
        />
      </section>

      {/* Executive Overview & AI Escalation Sidebar Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }} className="two-col-layout">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Executive Overview Card */}
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.5rem' }}>
              System Compliance Summary
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Total Reports Compiled</span>
                <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>{archiveReports.length}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>High/Critical Severity Signals</span>
                <span style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f97316' }}>
                  {archiveReports.filter((r: InternalMarketReport) => r.signal_severity === 'High' || r.signal_severity === 'Critical').length}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Active Escalations</span>
                <span style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ef4444' }}>{escalationRequiredCount}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Market Risk Regime</span>
                <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{latestRegime}</span>
              </div>
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
              <span>Database Status: Connected (Supabase Read-Only)</span>
              <span>Last Ingest Run: {lastAiRun}</span>
            </div>
          </div>

          {/* Trend Intelligence Summary */}
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              System Trends & AI Insights
            </h3>
            <TrendIntelligenceSummary 
              reports={archiveReports}
              summaries={dailySummaries}
              queue={reviewQueue}
            />
          </div>
        </div>

        {/* Right side AI Escalation Panel */}
        <div>
          <AIEscalationPanel 
            latestReport={latestReport}
            dailySummary={dailySummaries[0] || null}
            reviewQueue={reviewQueue}
          />
        </div>
      </div>
    </div>
  );
};

// ==========================================
// ANALYST DASHBOARD VIEW
// ==========================================

export const AnalystDashboard: React.FC<AnalystDashboardProps> = ({
  dailySummaries,
  reviewQueue,
  archiveReports,
  loading,
  showCompilerModal,
  setShowCompilerModal,
  selectedReportType,
  setSelectedReportType,
  selectedStakeholderView,
  setSelectedStakeholderView,
  loadDbData,
  setSelectedReport,
  currentKeyPatterns,
  currentKeyObservation,
  dailySummary,
  reportToDisplay
}) => {
  if (loading) {
    return (
      <div className="glass-panel" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  const pendingCount = reviewQueue.filter((item: ReportReviewQueue) => item.status.toLowerCase() !== 'approved').length;
  const highPriorityAlertsCount = reviewQueue.filter(
    (item: ReportReviewQueue) => item.priority.toLowerCase() === 'high' || item.priority.toLowerCase() === 'critical' || item.escalation_required
  ).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Snapshot Cards */}
      <section className="snapshots-grid">
        <KPICard
          title="Overall Market Risk"
          value={<Badge type="risk" value={dailySummary?.risk_level || 'N/A'} />}
          description="Derived volatility and flow metrics"
          icon={<Shield size={16} />}
        />
        <KPICard
          title="Data Freshness"
          value={dailySummary?.data_freshness_status || 'N/A'}
          description="Feed synchronisation status"
          icon={<Clock size={16} />}
        />
        <KPICard
          title="Source Coverage"
          value={
            dailySummary?.source_coverage_json?.coverage_score 
              ? `${dailySummary.source_coverage_json.coverage_score}%`
              : '96%'
          }
          description="Aggregate compliance feeds active"
          icon={<Database size={16} />}
        />
        <KPICard
          title="Pending Reviews"
          value={pendingCount}
          description="Awaiting Operations approval"
          icon={<AlertCircle size={16} style={{ color: pendingCount > 0 ? 'var(--color-warning)' : 'inherit' }} />}
        />
        <KPICard
          title="High Priority Alerts"
          value={highPriorityAlertsCount}
          description="Requires immediate escalation"
          icon={<AlertTriangle size={16} style={{ color: highPriorityAlertsCount > 0 ? 'var(--color-danger)' : 'inherit' }} />}
        />
      </section>

      {/* Visual Analytics / Charts Grid */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        <FlowsChart data={dailySummaries.slice(0, 5)} />
        <IndexPerformanceMatrix data={dailySummaries.slice(0, 5)} />
        <RiskScoreChart data={dailySummaries.slice(0, 5)} />
        <ReportVolumeChart data={dailySummaries.slice(0, 5)} />
      </section>

      {/* Historical Intelligence Trends Section */}
      <section className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h2 style={{ fontSize: '1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
          <Activity size={16} style={{ color: 'var(--accent-primary)' }} />
          Historical Intelligence Trends (30 Sessions)
        </h2>
        <HistoricalTrends data={dailySummaries} />
      </section>

      {/* Action panel & Market Pulse Row */}
      <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 280px', gap: '1.5rem' }} className="two-col-layout">
        {/* Market Pulse Grid */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <h2 style={{ fontSize: '1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <Activity size={16} style={{ color: 'var(--accent-primary)' }} />
            Market Pulse Metrics
          </h2>
          <div className="pulse-grid">
            <MarketPulseCard
              title="FII Cash Net"
              value={dailySummary ? `${dailySummary.fii_cash_net_cr >= 0 ? '+' : ''}${dailySummary.fii_cash_net_cr.toLocaleString()} Cr` : 'N/A'}
              subValue="Foreign flows (cash segment)"
              trend={dailySummary ? (dailySummary.fii_cash_net_cr >= 0 ? 'up' : 'down') : 'neutral'}
            />
            <MarketPulseCard
              title="DII Cash Net"
              value={dailySummary ? `${dailySummary.dii_cash_net_cr >= 0 ? '+' : ''}${dailySummary.dii_cash_net_cr.toLocaleString()} Cr` : 'N/A'}
              subValue="Domestic flows (cash segment)"
              trend={dailySummary ? (dailySummary.dii_cash_net_cr >= 0 ? 'up' : 'down') : 'neutral'}
            />
            <MarketPulseCard
              title="Domestic Support"
              value={dailySummary ? `${dailySummary.domestic_support_score}/100` : 'N/A'}
              subValue="BID absorption strength score"
              trend={dailySummary ? (dailySummary.domestic_support_score >= 70 ? 'up' : 'neutral') : 'neutral'}
            />
            <MarketPulseCard
              title="Foreign Pressure"
              value={dailySummary ? `${dailySummary.foreign_pressure_score}/100` : 'N/A'}
              subValue="ASK redemption momentum score"
              trend={dailySummary ? (dailySummary.foreign_pressure_score >= 70 ? 'down' : 'neutral') : 'neutral'}
            />
            <MarketPulseCard
              title="Volatility Regime"
              value={dailySummary?.volatility_regime || 'N/A'}
              subValue={`India VIX: ${dailySummary?.india_vix || 'N/A'}`}
            />
            <MarketPulseCard
              title="Breadth Health"
              value={dailySummary?.breadth_health || 'N/A'}
              subValue={`A/D Ratio: ${dailySummary?.advance_decline_ratio || 'N/A'}x`}
            />
          </div>
        </div>

        {/* Generate Report Admin Card */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div className="control-panel">
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>
                Operations Console
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                Trigger AI analytics ingestion and compile daily risk summaries.
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '0.75rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
              <div style={{ fontSize: '0.725rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Report Configuration
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div>
                  <label htmlFor="report-type-select" style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.25rem', fontWeight: 500 }}>
                    Report Type
                  </label>
                  <select
                    id="report-type-select"
                    value={selectedReportType}
                    onChange={(e) => setSelectedReportType(e.target.value)}
                    className="sleek-select"
                  >
                    <option value="daily_internal_market_intelligence">Daily Internal Market Intelligence</option>
                    <option value="weekly_fund_flow_review">Weekly Fund Flow Review</option>
                    <option value="monthly_market_structure_review">Monthly Market Structure Review</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="stakeholder-view-select" style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.25rem', fontWeight: 500 }}>
                    Target Stakeholder View
                  </label>
                  <select
                    id="stakeholder-view-select"
                    value={selectedStakeholderView}
                    onChange={(e) => setSelectedStakeholderView(e.target.value)}
                    className="sleek-select"
                  >
                    <option value="research_team">Research Team</option>
                    <option value="risk_team">Risk Team</option>
                    <option value="fund_manager">Fund Manager</option>
                    <option value="management_view">Management View</option>
                  </select>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowCompilerModal(true)}
              disabled={showCompilerModal || loading}
              className="action-btn"
            >
              {showCompilerModal ? (
                <>
                  <div className="spinner"></div>
                  Compiling...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Generate AI Market Report
                </>
              )}
            </button>

            <button
              onClick={() => loadDbData(true)}
              disabled={loading || showCompilerModal}
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '0.5rem',
                fontSize: '0.8rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.25rem',
                transition: 'all 0.2s ease'
              }}
              onMouseOver={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)')}
              onMouseOut={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)')}
            >
              <RefreshCw size={12} className={loading ? 'spinner' : ''} />
              Synchronise Database
            </button>
          </div>
        </div>
      </section>

      {/* Intelligence & Signals Block */}
      <section style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }} className="two-col-layout">
        {/* Left: Latest AI Intelligence Report */}
        <div style={{ minWidth: 0 }}>
          <ReportView report={reportToDisplay} />
        </div>

        {/* Right: Hidden Signals & Patterns Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <AIEscalationPanel 
            latestReport={reportToDisplay}
            dailySummary={dailySummary}
            reviewQueue={reviewQueue}
          />
          <SignalsPanel 
            keyPatternsSurfaced={currentKeyPatterns} 
            keyObservation={currentKeyObservation} 
          />
          <ReportArchive
            reports={archiveReports}
            loading={loading}
            onSelectReport={(rep) => setSelectedReport(rep)}
            selectedReportId={reportToDisplay?.id}
          />
        </div>
      </section>

      {/* Operations Queue Section */}
      <section>
        <ReviewQueueTable queue={reviewQueue} loading={loading} />
      </section>
    </div>
  );
};
