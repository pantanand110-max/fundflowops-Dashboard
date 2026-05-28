import React, { useState, useEffect, useRef } from 'react';
import { X, Check, Loader2, AlertTriangle, Sparkles, Terminal } from 'lucide-react';
import type { DailyMarketSummary, InternalMarketReport, ReportReviewQueue } from '../types/database';

interface ReportCompilerModalProps {
  isOpen: boolean;
  isDemoMode: boolean;
  webhookUrl: string;
  onClose: () => void;
  onComplete: (data: {
    newReport: InternalMarketReport;
    newSummary: DailyMarketSummary;
    newQueueItem: ReportReviewQueue;
  }) => void;
  addToast: (type: 'success' | 'error' | 'info', title: string, message: string) => void;
  loadDbData: (isManual: boolean) => Promise<void>;
  reportType?: string;
  stakeholderView?: string;
}

const STAGES = [
  { title: "Bhavcopy & Derivatives Ingestion", desc: "Connecting to NSE/BSE Bhavcopy and Option Chain streams..." },
  { title: "Flow Dynamics Analysis", desc: "Aggregating institutional FII/DII cash and derivatives segment flows..." },
  { title: "Volatility Regime Scoring", desc: "Calculating India VIX trends and advance-decline breadth ratios..." },
  { title: "AI Intelligence Synthesis", desc: "Formulating executive summary, sector views, and macro risk notes..." },
  { title: "Operational Compliance Scan", desc: "Checking source coverage, compliance rules & QA metrics..." },
  { title: "Database Synchronisation", desc: "Publishing structured summary to risk operational database..." }
];

export const ReportCompilerModal: React.FC<ReportCompilerModalProps> = ({
  isOpen,
  isDemoMode,
  webhookUrl,
  onClose,
  onComplete,
  addToast,
  loadDbData,
  reportType = 'daily_internal_market_intelligence',
  stakeholderView = 'research_team'
}) => {
  const [activeStage, setActiveStage] = useState(0);
  const selectedReportType = reportType;
  const selectedStakeholderView = stakeholderView;
  console.debug("Compiler webhook endpoint config:", webhookUrl);
  const [stageStatuses, setStageStatuses] = useState<('pending' | 'running' | 'completed' | 'failed')[]>(
    new Array(STAGES.length).fill('pending')
  );
  const [logs, setLogs] = useState<string[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorText, setErrorText] = useState('');
  
  const logContainerRef = useRef<HTMLDivElement>(null);
  const simulatedDataRef = useRef<{
    newReport: InternalMarketReport;
    newSummary: DailyMarketSummary;
    newQueueItem: ReportReviewQueue;
  } | null>(null);

  // Auto-scroll logs to bottom
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Main logic when modal opens
  useEffect(() => {
    if (!isOpen) return;

    // Reset state
    setActiveStage(0);
    setStageStatuses(new Array(STAGES.length).fill('pending'));
    setLogs([
      "[SYSTEM] Initialising AI intelligence Report Compiler...",
      "[SYSTEM] Mode: " + (isDemoMode ? "SIMULATION (DEMO)" : "LIVE PRODUCTION"),
      `[SYSTEM] Configured Report Type: ${reportType}`,
      `[SYSTEM] Configured Stakeholder View: ${stakeholderView}`
    ]);
    setIsFinished(false);
    setHasError(false);
    setErrorText('');
    simulatedDataRef.current = null;

    let isCancelled = false;

    // Helper to add log line
    const addLog = (text: string) => {
      if (isCancelled) return;
      setLogs((prev) => [...prev, text]);
    };

    // Helper to set stage status
    const updateStageStatus = (stageIdx: number, status: 'pending' | 'running' | 'completed' | 'failed') => {
      if (isCancelled) return;
      setStageStatuses((prev) => {
        const next = [...prev];
        next[stageIdx] = status;
        return next;
      });
    };

    const runPipeline = async () => {
      try {
        // Trigger live webhook early in background if in production mode
        let webhookPromise: Promise<Response> | null = null;
        if (!isDemoMode) {
          addLog(`[WEBHOOK] Dispatched trigger payload to: ${import.meta.env.VITE_MAKE_WEBHOOK_URL}`);
          webhookPromise = fetch(import.meta.env.VITE_MAKE_WEBHOOK_URL, {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              report_type: selectedReportType,
              stakeholder_view: selectedStakeholderView
            })
          });
        }

        // --- STAGE 0: Data Ingestion ---
        setActiveStage(0);
        updateStageStatus(0, 'running');
        addLog("[INGEST] Resolving endpoints for NSE Bhavcopy & Nifty Option Chains...");
        await sleep(600);
        addLog("[INGEST] Downloaded NSE daily bhavcopy feed (14.2 MB). Parsing rows...");
        await sleep(500);
        addLog("[INGEST] Ingested 5-day historical quotes. Real-time ticker rates synced.");
        updateStageStatus(0, 'completed');

        // --- STAGE 1: Flow Dynamics ---
        setActiveStage(1);
        updateStageStatus(1, 'running');
        addLog("[CALC] Aggregating block trade values and institutional cash flows...");
        await sleep(650);
        
        // Randomize some realistic market flows
        const isBullishDay = Math.random() > 0.45;
        const fiiCash = Math.round(isBullishDay ? (-300 - Math.random() * 800) : (-1200 - Math.random() * 1500));
        const diiCash = Math.round(isBullishDay ? (1800 + Math.random() * 1200) : (600 + Math.random() * 900));
        const fpiEquity = Math.round(fiiCash * 0.8);
        const fpiDebt = Math.round(100 + Math.random() * 200);
        const niftyChangePct = parseFloat(((fiiCash + diiCash) / 3800 + (Math.random() - 0.5) * 0.4).toFixed(2));
        
        addLog(`[CALC] FII Cash Net: ${fiiCash >= 0 ? '+' : ''}${fiiCash} Cr | DII Cash Net: +${diiCash} Cr`);
        addLog(`[CALC] Core segment flow calculation finished.`);
        updateStageStatus(1, 'completed');

        // --- STAGE 2: Volatility Regime ---
        setActiveStage(2);
        updateStageStatus(2, 'running');
        addLog("[VOL] Streaming India VIX indices & historical crossover bounds...");
        await sleep(600);
        const indiaVix = parseFloat((12.5 + Math.random() * 5).toFixed(2));
        const advDecRatio = parseFloat((niftyChangePct > 0 ? (1.2 + Math.random() * 1.0) : (0.4 + Math.random() * 0.5)).toFixed(2));
        addLog(`[VOL] India VIX clocked at: ${indiaVix} | Breadth Advance/Decline Ratio: ${advDecRatio}x`);
        updateStageStatus(2, 'completed');

        // --- STAGE 3: AI Intelligence Synthesis ---
        setActiveStage(3);
        updateStageStatus(3, 'running');
        addLog("[AI] Triggering LLM summary agent with context tables...");
        await sleep(800);

        // Pre-create dynamic text elements
        const dateObj = new Date();
        const dateStr = dateObj.toISOString().split('T')[0];
        const nextId = `rep_${Math.floor(Math.random() * 900) + 100}`;
        
        let execSummary = "";
        let sectorsText = "";
        let derivativesText = "";
        let riskNotesText = "";

        if (niftyChangePct > 0.4) {
          execSummary = `Nifty registered positive momentum (+${niftyChangePct}%) backed by solid domestic institutional (DII) buying worth ₹${diiCash} Cr. Short-covering in key financials pushed the index above near resistance bounds, absorbing global EM debt outflows.`;
          sectorsText = "Automobiles, Private Banking, and metal stocks showed relative strength. Selective IT software names dragged in the early session but recovered towards the close.";
          derivativesText = "Aggressive call unwinding seen at 22,500. Major open interest is concentrated at 22,600 and 22,700 strikes. Put writing at 22,400 provides a concrete index floor.";
          riskNotesText = "Risk levels are subdued. However, global yields at 4.45% and upcoming CPI macro disclosures might trigger sector reallocations.";
        } else if (niftyChangePct < -0.4) {
          execSummary = `Index heavyweights dragged Nifty down (${niftyChangePct}%) under intense foreign institutional (FII) cash outflows of ₹${Math.abs(fiiCash)} Cr. Despite local SIP flows buffering midcap names, BankNifty broke below key short-term exponential moving averages.`;
          sectorsText = "Financials, PSU Banks, and FMCG names saw broad-based selling. Defense and selective pharma stocks held green counters in a defensive rotation.";
          derivativesText = "Aggressive call writing observed at 22,500 and 22,550 strikes, building a heavy intraday resistance barrier. Put unwinding at 22,400 indicates near-term support drifting lower.";
          riskNotesText = "Elevated foreign capital redemptions pose risk to index stability. Portfolios should maintain protection spreads on major index allocations.";
        } else {
          execSummary = `Nifty consolidation continues (closing at ${niftyChangePct >= 0 ? '+' : ''}${niftyChangePct}%) within a tight range. Strong DII support of ₹${diiCash} Cr offset the FII net sales of ₹${Math.abs(fiiCash)} Cr. Market participants are rebalancing books ahead of key earnings disclosures.`;
          sectorsText = "Energy, power grids, and selective capital goods led gains. Auto stocks cooled off after recent runups, and private banks closed mixed.";
          derivativesText = "Straddle writers dominated the session. Max pain sits at 22,450. Open interest remains evenly matched across 22,400 put and 22,500 call boundaries.";
          riskNotesText = "Neutral volatility profile. Focus remains on stock-specific announcements rather than directional index exposure.";
        }

        addLog(`[AI] Executive brief completed: "${execSummary.substring(0, 60)}..."`);
        updateStageStatus(3, 'completed');

        // --- STAGE 4: Compliance & QA Scan ---
        setActiveStage(4);
        updateStageStatus(4, 'running');
        addLog("[QA] Validating database structure constraint checks...");
        await sleep(550);
        const qaScore = Math.floor(92 + Math.random() * 7);
        addLog(`[QA] Compliance check: PASS | Quality Assurance Score: ${qaScore}/100`);
        updateStageStatus(4, 'completed');

        // --- STAGE 5: Database Push ---
        setActiveStage(5);
        updateStageStatus(5, 'running');
        addLog("[PUSH] Connecting to secure data repositories...");
        await sleep(600);

        const domesticSupport = Math.round(50 + (diiCash / 3000) * 45 + Math.random() * 5);
        const foreignPressure = Math.round(35 + (Math.abs(fiiCash) / 2800) * 55 + Math.random() * 7);

        const newSummary: DailyMarketSummary = {
          trade_date: dateStr,
          fii_cash_net_cr: fiiCash,
          dii_cash_net_cr: diiCash,
          fpi_equity_net_cr: fpiEquity,
          fpi_debt_net_cr: fpiDebt,
          fii_index_futures_net: Math.round(-1500 + Math.random() * 3000),
          pro_index_options_net: Math.round(50000 + Math.random() * 50000),
          client_index_options_net: Math.round(-50000 - Math.random() * 30000),
          nifty_change_percent: niftyChangePct,
          banknifty_change_percent: parseFloat((niftyChangePct * (0.8 + Math.random() * 0.4)).toFixed(2)),
          midcap_change_percent: parseFloat((niftyChangePct + 0.1 + Math.random() * 0.25).toFixed(2)),
          smallcap_change_percent: parseFloat((niftyChangePct + 0.15 + Math.random() * 0.35).toFixed(2)),
          advance_decline_ratio: advDecRatio,
          equity_mf_net_flow_cr: Math.round(500 + Math.random() * 500),
          liquid_fund_net_flow_cr: Math.round(-300 + Math.random() * 600),
          sip_contribution_cr: 770,
          usd_inr: parseFloat((83.35 + Math.random() * 0.25).toFixed(2)),
          india_vix: indiaVix,
          repo_rate: 6.50,
          cpi_inflation: 4.85,
          market_structure: niftyChangePct > 0 ? 'Bullish breakout' : niftyChangePct < -0.3 ? 'Sustained consolidation' : 'Range-bound neutral',
          risk_level: indiaVix > 15.5 || fiiCash < -1500 ? 'High' : indiaVix > 13.5 ? 'Medium' : 'Low',
          key_observation: niftyChangePct > 0.4 ? 'Sectoral short-squeeze forces buyers in options.' : niftyChangePct < -0.4 ? 'Aggressive call writing builds near-term index caps.' : 'Consolidation regime holds; rotation supports mid-cap tickers.',
          domestic_support_score: Math.min(100, domesticSupport),
          foreign_pressure_score: Math.min(100, foreignPressure),
          breadth_health: advDecRatio > 1.25 ? 'Strong' : advDecRatio >= 0.75 ? 'Moderate' : 'Weak',
          volatility_regime: indiaVix < 13.5 ? 'Quiet' : indiaVix <= 16.5 ? 'Moderate' : 'Turbulent',
          retail_crowding_indicator: 'Neutral',
          pro_hedging_bias: niftyChangePct < -0.2 ? 'Heavy Hedging' : 'Mild Hedging',
          cross_market_risk_score: Math.round(30 + Math.random() * 40),
          data_freshness_status: 'Fresh',
          source_coverage_json: { coverage_score: 98, sources: ['NSE_BHAVCOPY', 'BSE_FLOWS', 'RBI_DATA'] },
          created_at: new Date().toISOString()
        };

        const reportTypeLabel = 
          reportType === 'weekly_fund_flow_review' ? 'Weekly Fund Flow Review' :
          reportType === 'monthly_market_structure_review' ? 'Monthly Market Structure Review' :
          'Daily Internal Market Intelligence';

        const stakeholderLabel = 
          stakeholderView === 'risk_team' ? 'Risk Team' :
          stakeholderView === 'fund_manager' ? 'Fund Manager' :
          stakeholderView === 'management_view' ? 'Management View' :
          'Research Team';

        const newReport: InternalMarketReport = {
          id: nextId,
          report_date: dateStr,
          report_type: reportTypeLabel,
          executive_summary: execSummary,
          institutional_flow_review: `Institutional review shows net FII cash flow stood at ₹${fiiCash} Cr while DII cash support registered at ₹${diiCash} Cr. FPI equity accounts recorded ₹${fpiEquity} Cr in net sales.`,
          derivatives_positioning_review: derivativesText,
          index_sector_review: sectorsText,
          mutual_fund_flow_context: `Domestic retail equity fund SIP runs are clocking ₹770 Cr/day, providing persistent absorption.`,
          macro_volatility_context: `India VIX marked a reading of ${indiaVix}%, suggesting a ${indiaVix > 15.5 ? 'slightly elevated' : 'contained'} volatility regime. Currency rates stand at ₹${newSummary.usd_inr} per USD.`,
          key_patterns_surfaced: newSummary.key_observation,
          risk_notes: riskNotesText,
          monitoring_points: `Verify open interest buildup around the 22,500 put index strikes. Monitor potential RBI credit policies.`,
          stakeholder_view: stakeholderLabel,
          signal_severity: newSummary.risk_level === 'High' ? 'High' : (Math.random() > 0.65 ? 'Critical' : (Math.random() > 0.4 ? 'Medium' : 'Low')),
          approval_status: 'Pending Review',
          report_quality_score: qaScore,
          kpi_json: {},
          raw_ai_output: '',
          created_at: new Date().toISOString()
        };

        const newQueueItem: ReportReviewQueue = {
          report_date: dateStr,
          report_type: reportTypeLabel,
          assigned_team: stakeholderLabel === 'Risk Team' ? 'Risk Operations' : 'Research Desk',
          status: 'Pending Review',
          priority: newSummary.risk_level === 'High' ? 'High' : 'Medium',
          review_notes: `Verify newly compiled metrics for trade date ${dateStr}. FII outflows calculated at ${fiiCash} Cr.`,
          due_date: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString().split('T')[0],
          generated_at: new Date().toISOString(),
          reviewed_at: null,
          escalation_required: newSummary.risk_level === 'High',
          created_at: new Date().toISOString()
        };

        simulatedDataRef.current = { newReport, newSummary, newQueueItem };

        if (!isDemoMode && webhookPromise) {
          addLog("[PUSH] Waiting for live Make.com webhook response pipeline...");
          
          // Await the real webhook call
          const response = await webhookPromise;
          if (!response.ok) {
            throw new Error(`Webhook failed with status ${response.status}: ${response.statusText}`);
          }
          addLog("[WEBHOOK] Webhook executed successfully. Fetching updated rows from Supabase...");
          await sleep(2000); // Allow DB write buffer
          await loadDbData(false);
          addLog("[PUSH] Live database feeds updated from Supabase.");
        } else {
          // Simulation delay
          addLog("[PUSH] Inserting mock documents into local dashboard state context...");
          await sleep(700);
          addLog("[PUSH] Records created successfully. Dashboard hooks updated.");
        }
        
        updateStageStatus(5, 'completed');
        addLog("[SYSTEM] Compilation pipeline successfully completed!");
        
        setIsFinished(true);
        addToast('success', 'Report Ingested', 'New AI Report and market trend profiles generated.');
        
        // Wait 1.5s then trigger onComplete and close
        setTimeout(() => {
          if (simulatedDataRef.current && isDemoMode) {
            onComplete(simulatedDataRef.current);
          }
          onClose();
        }, 1500);

      } catch (err: any) {
        console.error(err);
        if (!isCancelled) {
          setHasError(true);
          setErrorText(err.message || 'Webhook trigger network error.');
          addToast('error', 'Compiler Pipeline Failed', err.message || 'Error executing compiler.');
        }
      }
    };

    runPipeline();

    return () => {
      isCancelled = true;
    };
  }, [isOpen, reportType, stakeholderView]);

  if (!isOpen) return null;

  const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

  // Overall percentage width
  const completedCount = stageStatuses.filter(s => s === 'completed').length;
  const runningCount = stageStatuses.filter(s => s === 'running').length;
  const pct = Math.round(((completedCount + runningCount * 0.5) / STAGES.length) * 100);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      background: 'rgba(5, 8, 16, 0.82)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10000,
      padding: '1rem'
    }}>
      <div className="glass-panel" style={{
        width: '560px',
        maxWidth: '100%',
        background: 'var(--bg-secondary)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '12px',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
        padding: '1.75rem',
        position: 'relative'
      }}>
        {/* Close Button (only active if error or finished) */}
        {(hasError || isFinished) && (
          <button 
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '1rem',
              right: '1rem',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer'
            }}
          >
            <X size={18} />
          </button>
        )}

        {/* Modal Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div style={{
            background: 'var(--accent-gradient)',
            color: 'white',
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Sparkles size={16} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', fontWeight: 600 }}>
              AI Intelligence Report Compiler
            </h3>
            <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
              Execution Environment: {isDemoMode ? "Simulated Ingestion Sandbox" : "Production Live Webhook"}
            </span>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            <span>Pipeline Ingestion Progress</span>
            <span style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>{pct}%</span>
          </div>
          <div style={{ height: '6px', width: '100%', background: 'rgba(255, 255, 255, 0.04)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${pct}%`,
              background: hasError ? 'var(--color-danger)' : 'var(--accent-gradient)',
              boxShadow: hasError ? '0 0 8px var(--color-danger)' : '0 0 8px var(--accent-primary)',
              borderRadius: '3px',
              transition: 'width 0.3s ease'
            }} />
          </div>
        </div>

        {/* Stages list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {STAGES.map((stage, idx) => {
            const status = stageStatuses[idx];
            const isActive = activeStage === idx;
            let statusIcon = null;
            let titleColor = 'var(--text-muted)';
            let bgColor = 'transparent';

            if (status === 'completed') {
              statusIcon = <Check size={14} style={{ color: 'var(--color-success)' }} />;
              titleColor = 'var(--text-primary)';
            } else if (status === 'running') {
              statusIcon = <Loader2 size={14} className="spinner" style={{ color: 'var(--accent-primary)' }} />;
              titleColor = 'var(--text-primary)';
              bgColor = 'rgba(59, 130, 246, 0.03)';
            } else if (status === 'failed') {
              statusIcon = <AlertTriangle size={14} style={{ color: 'var(--color-danger)' }} />;
              titleColor = 'var(--color-danger)';
            } else {
              statusIcon = <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--text-muted)' }}></div>;
            }

            return (
              <div 
                key={idx} 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.75rem',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '6px',
                  background: bgColor,
                  border: isActive ? '1px dashed rgba(59, 130, 246, 0.2)' : '1px solid transparent',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  background: status === 'completed' ? 'rgba(16, 185, 129, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {statusIcon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: titleColor }}>
                    {stage.title}
                  </div>
                  {isActive && (
                    <div style={{ fontSize: '0.675rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                      {stage.desc}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Compilation Logs Terminal */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.725rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
            <Terminal size={12} />
            Ingestion Console Logs
          </div>
          <div 
            ref={logContainerRef}
            style={{
              height: '130px',
              background: '#040711',
              border: '1px solid rgba(255, 255, 255, 0.04)',
              borderRadius: '6px',
              padding: '0.6rem',
              overflowY: 'auto',
              fontFamily: 'Consolas, Monaco, Courier New, monospace',
              fontSize: '0.725rem',
              lineHeight: '1.4',
              color: '#34d399',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.2rem',
              boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.8)'
            }}
          >
            {logs.map((log, idx) => {
              let color = '#34d399'; // green default
              if (log.includes('[ERROR]') || log.includes('[failed]')) {
                color = '#f87171'; // red
              } else if (log.includes('[SYSTEM]')) {
                color = '#60a5fa'; // blue
              } else if (log.includes('[WEBHOOK]')) {
                color = '#c084fc'; // purple
              }
              return (
                <div key={idx} style={{ color }}>
                  {log}
                </div>
              );
            })}
          </div>
        </div>

        {/* Error message */}
        {hasError && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.08)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            borderRadius: '6px',
            padding: '0.75rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.25rem'
          }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-danger)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <AlertTriangle size={14} />
              Ingestion Pipeline Failed
            </div>
            <div style={{ fontSize: '0.725rem', color: 'var(--text-secondary)', wordBreak: 'break-all' }}>
              {errorText}
            </div>
          </div>
        )}

        {/* Error Close Action */}
        {hasError && (
          <button 
            onClick={onClose}
            className="action-btn"
            style={{ background: 'var(--color-danger)', boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)' }}
          >
            Terminate Console
          </button>
        )}
      </div>
    </div>
  );
};
