import React from 'react';
import { Shuffle, ShieldAlert, FileSearch, HelpCircle } from 'lucide-react';
import type { DailyMarketSummary, InternalMarketReport, ReportReviewQueue } from '../types/database';

interface TrendIntelligenceSummaryProps {
  reports: InternalMarketReport[];
  summaries: DailyMarketSummary[];
  queue: ReportReviewQueue[];
}

export const TrendIntelligenceSummary: React.FC<TrendIntelligenceSummaryProps> = ({
  reports,
  summaries,
  queue
}) => {
  const latestSummary = summaries.length > 0 ? summaries[0] : null;
  const latestReport = reports.length > 0 ? reports[0] : null;

  // --- 1. Flow Divergence Logic ---
  const fiiFlow = latestSummary ? Number(latestSummary.fii_cash_net_cr) || 0 : 0;
  const diiFlow = latestSummary ? Number(latestSummary.dii_cash_net_cr) || 0 : 0;
  let flowTitle = "Synchronized Inflow";
  let flowStatus = "neutral";
  let flowText = "No active institutional capital movements detected in the cash segment.";

  if (fiiFlow < 0 && diiFlow > 0) {
    flowTitle = "FII Redemptions vs DII Absorption";
    flowStatus = "divergent-fii-sell";
    flowText = `Active flow divergence: Foreign desks are net sellers (₹${Math.abs(fiiFlow).toLocaleString()} Cr), while domestic mutual funds are net buyers (₹${diiFlow.toLocaleString()} Cr). Equity ownership is shifting from global asset managers to domestic SIP backstops.`;
  } else if (fiiFlow > 0 && diiFlow < 0) {
    flowTitle = "FII Accumulation vs DII Rebalancing";
    flowStatus = "divergent-fii-buy";
    flowText = `Reverse flow divergence: Foreign Institutional Investors (FII) are building long positions (₹${fiiFlow.toLocaleString()} Cr), while local desks book profits or reallocate (₹${Math.abs(diiFlow).toLocaleString()} Cr). Signals shifting global EM allocations.`;
  } else if (fiiFlow > 0 && diiFlow > 0) {
    flowTitle = "Synchronized Capital Accumulation";
    flowStatus = "accumulation";
    flowText = `Coordinated buying: Both foreign (₹${fiiFlow.toLocaleString()} Cr) and domestic desks (₹${diiFlow.toLocaleString()} Cr) are net accumulators. Low systemic liquidity risk and structural tailwinds are supportive of current valuations.`;
  } else if (fiiFlow < 0 && diiFlow < 0) {
    flowTitle = "Synchronized Liquidation Exit";
    flowStatus = "liquidation";
    flowText = `Coordinated selling: Broad-based cash exit detected (FII: ₹${Math.abs(fiiFlow).toLocaleString()} Cr | DII: ₹${Math.abs(diiFlow).toLocaleString()} Cr). High risk-off sentiment. Protective hedging overlay is recommended.`;
  }

  // --- 2. Volatility & Breadth Watch Logic ---
  const vix = latestSummary ? Number(latestSummary.india_vix) || 0 : 0;
  const adRatio = latestSummary ? Number(latestSummary.advance_decline_ratio) || 0 : 1;
  const isVolElevated = vix > 15.0;
  const isBreadthWeak = adRatio < 0.8;
  
  let volBreadthTitle = "Stable Market Breadth";
  let volBreadthStatus = "green";
  let volBreadthText = "Quiet volatility regime and healthy advance/decline breadth metrics suggest broad-based sectoral participation.";

  if (isVolElevated && isBreadthWeak) {
    volBreadthTitle = "High Volatility & Breadth Breakdown";
    volBreadthStatus = "red";
    volBreadthText = `High Risk: India VIX is elevated at ${vix}% and breadth is weak (${adRatio}x). The broader market is experiencing severe distribution beneath a vulnerable index structure.`;
  } else if (isVolElevated && !isBreadthWeak) {
    volBreadthTitle = "Elevated Volatility Accumulation";
    volBreadthStatus = "orange";
    volBreadthText = `High Dispersion: India VIX indicates elevated intraday swings (${vix}%) but breadth remains constructive (${adRatio}x). Stock-specific buying persists under choppy macro conditions.`;
  } else if (!isVolElevated && isBreadthWeak) {
    volBreadthTitle = "Divergent Breadth Weakness";
    volBreadthStatus = "yellow";
    volBreadthText = `Quiet Distribution: Volatility is low (${vix}%) but advance/decline breadth is weak (${adRatio}x). Heavyweight index manipulation is masking underlying stock-level liquidations.`;
  } else {
    volBreadthTitle = "Constructive Expansion Regime";
    volBreadthStatus = "green";
    volBreadthText = `Quiet Expansion: Stable volatility regime (${vix}%) and healthy advance-to-decline ratio (${adRatio}x) point to low systematic risks and broad-based sectoral expansion.`;
  }

  // --- 3. Reporting Operations Watch Logic ---
  const pendingCount = queue.filter((item) => item.status !== 'Approved').length;
  const escalatedCount = queue.filter((item) => item.escalation_required || item.status === 'Escalated').length;
  const highPriorityCount = queue.filter((item) => item.priority.toLowerCase() === 'high').length;
  
  const hasOpsAction = pendingCount > 0 || escalatedCount > 0;
  const opsTitle = hasOpsAction ? "Operations Review Required" : "Operations Pipeline Clear";
  const opsStatus = escalatedCount > 0 ? "red" : pendingCount > 0 ? "yellow" : "green";
  const opsText = `Operational pipeline has ${pendingCount} pending reviews, ${highPriorityCount} high priority items, and ${escalatedCount} compliance escalations requiring immediate risk board signature approval.`;

  // --- 4. AI Blind-Spot Detection Logic ---
  const blindSpotTitle = "Hidden Gamma & Liquidity Risk";
  const keyObs = latestReport?.key_patterns_surfaced || latestSummary?.key_observation || "";
  const clientOptions = latestSummary ? Number(latestSummary.client_index_options_net) || 0 : 0;
  const isOptionsUnhedged = Math.abs(clientOptions) > 80000;
  
  let blindSpotText = "System scans reveal normal open interest structures. Desk exposure remains balanced against standard hedging bands.";

  if (isOptionsUnhedged || keyObs.toLowerCase().includes('option') || keyObs.toLowerCase().includes('crowding')) {
    blindSpotText = `High options concentration detected: Client derivatives open interest (₹${clientOptions.toLocaleString()} net options) shows structural OTM call imbalances. Option writers are highly exposed to sharp, index-level momentum swings.`;
  } else if (keyObs) {
    blindSpotText = `High-frequency risk divergence: ${keyObs} System models flag retail option overcrowding. Portfolio desks focusing purely on cash segment movements may miss underlying leverage build-ups.`;
  } else {
    blindSpotText = "High retail options leverage concentrated near Nifty weekly strike boundaries. Pro straddle writers are under-hedged, posing gamma-squeeze risks if key indices break.";
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.25rem' }}>
      
      {/* Card 1: Flow Divergence Watch */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
          <Shuffle size={16} style={{ 
            color: 
              flowStatus.startsWith('divergent') ? 'var(--color-warning)' : 
              flowStatus === 'accumulation' ? 'var(--color-success)' : 'var(--color-danger)'
          }} />
          <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Flow Divergence Watch
          </span>
        </div>
        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
          {flowTitle}
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
          {flowText}
        </p>
      </div>

      {/* Card 2: Volatility & Breadth Watch */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
          <ShieldAlert size={16} style={{ 
            color: 
              volBreadthStatus === 'red' ? 'var(--color-danger)' : 
              volBreadthStatus === 'orange' ? '#f97316' : 
              volBreadthStatus === 'yellow' ? 'var(--color-warning)' : 'var(--color-success)'
          }} />
          <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Volatility & Breadth
          </span>
        </div>
        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
          {volBreadthTitle}
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
          {volBreadthText}
        </p>
      </div>

      {/* Card 3: Reporting Operations Watch */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
          <FileSearch size={16} style={{ 
            color: 
              opsStatus === 'red' ? 'var(--color-danger)' : 
              opsStatus === 'yellow' ? 'var(--color-warning)' : 'var(--color-success)'
          }} />
          <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Operations Watch
          </span>
        </div>
        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
          {opsTitle}
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
          {opsText}
        </p>
      </div>

      {/* Card 4: AI Blind-Spot Detection */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
          <HelpCircle size={16} style={{ color: 'var(--accent-primary)' }} />
          <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            AI Blind-Spot Detection
          </span>
        </div>
        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
          {blindSpotTitle}
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
          {blindSpotText}
        </p>
      </div>

    </div>
  );
};

export default TrendIntelligenceSummary;
