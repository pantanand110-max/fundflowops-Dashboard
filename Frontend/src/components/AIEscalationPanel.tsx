import React from 'react';
import { AlertOctagon, AlertTriangle, ShieldAlert, TrendingUp, Users, Activity } from 'lucide-react';
import type { DailyMarketSummary, InternalMarketReport, ReportReviewQueue } from '../types/database';

interface AIEscalationPanelProps {
  latestReport: InternalMarketReport | null;
  dailySummary: DailyMarketSummary | null;
  reviewQueue: ReportReviewQueue[];
}

export const AIEscalationPanel: React.FC<AIEscalationPanelProps> = ({
  latestReport,
  dailySummary,
  reviewQueue
}) => {
  // 1. Gather status conditions
  const severity = latestReport?.signal_severity || 'Low';
  const hasEscalatedItem = reviewQueue.some(item => item.escalation_required || item.status.toLowerCase() === 'escalated');
  
  const vix = dailySummary ? Number(dailySummary.india_vix) || 0 : 0;
  const adRatio = dailySummary ? Number(dailySummary.advance_decline_ratio) || 0 : 1;
  const fiiFlow = dailySummary ? Number(dailySummary.fii_cash_net_cr) || 0 : 0;
  const diiFlow = dailySummary ? Number(dailySummary.dii_cash_net_cr) || 0 : 0;
  const retailCrowding = dailySummary?.retail_crowding_indicator || 'Neutral';
  
  const isVolElevated = vix > 15.0;
  const isBreadthWeak = adRatio < 0.8;
  const isRetailCrowded = retailCrowding.toLowerCase() !== 'neutral' || (dailySummary && Math.abs(Number(dailySummary.client_index_options_net) || 0) > 85000);

  // 2. Generate short AI operational commentary
  let aiCommentary = "Capital flow parameters remain within normal operational thresholds. Monitor FII cash block settlements.";
  if (fiiFlow < -800 && diiFlow < 1000) {
    aiCommentary = "Institutional pressure increasing while domestic support weakens.";
  } else if (Math.abs(dailySummary?.nifty_change_percent || 0) <= 0.25 && isBreadthWeak) {
    aiCommentary = "Breadth deterioration detected beneath stable index movement.";
  } else if (isRetailCrowded && isVolElevated) {
    aiCommentary = "Retail positioning appears crowded under elevated volatility.";
  } else if (fiiFlow < -1200) {
    aiCommentary = "Significant foreign institutional redemptions require tactical hedging allocations.";
  } else if (diiFlow > 1500) {
    aiCommentary = "Robust domestic absorption continues to buffer structural cash redemptions.";
  }

  // 3. Priority styling mapping
  const getSeverityStyle = (sev: string) => {
    switch (sev) {
      case 'Critical':
        return { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)', border: 'rgba(239, 68, 68, 0.25)' };
      case 'High':
        return { color: '#f97316', bg: 'rgba(249, 115, 22, 0.1)', border: 'rgba(249, 115, 22, 0.25)' };
      case 'Medium':
        return { color: '#eab308', bg: 'rgba(234, 179, 8, 0.1)', border: 'rgba(234, 179, 8, 0.25)' };
      default: // Low
        return { color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)', border: 'rgba(16, 185, 129, 0.25)' };
    }
  };

  const activeSev = getSeverityStyle(severity);

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', borderLeft: `4px solid ${activeSev.color}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <ShieldAlert size={14} style={{ color: activeSev.color }} />
          AI Escalation & Intel Panel
        </div>
        <span style={{ 
          fontSize: '0.65rem', 
          fontWeight: 700, 
          padding: '0.15rem 0.4rem', 
          borderRadius: '4px',
          background: activeSev.bg,
          color: activeSev.color,
          border: `1px solid ${activeSev.border}`,
          textTransform: 'uppercase'
        }}>
          {severity} Severity
        </span>
      </div>

      {/* AI Commentary */}
      <div style={{ 
        padding: '0.65rem', 
        borderRadius: '6px', 
        background: 'rgba(255,255,255,0.02)', 
        borderLeft: '2px dashed var(--accent-primary)',
        fontSize: '0.775rem',
        lineHeight: '1.35',
        color: 'var(--text-primary)',
        fontStyle: 'italic'
      }}>
        "{aiCommentary}"
      </div>

      {/* Checklist of Status Indicators */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.725rem' }}>
        
        {/* Severity Indicator */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.25rem 0.4rem', borderRadius: '4px', background: 'rgba(0,0,0,0.15)' }}>
          <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <AlertOctagon size={11} /> Signal Threshold
          </span>
          <span style={{ fontWeight: 600, color: activeSev.color }}>{severity} Alert</span>
        </div>

        {/* Escalation Needed Indicator */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.25rem 0.4rem', borderRadius: '4px', background: 'rgba(0,0,0,0.15)' }}>
          <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <AlertTriangle size={11} /> Compliance Escalation
          </span>
          <span style={{ fontWeight: 600, color: hasEscalatedItem ? '#ef4444' : 'var(--text-muted)' }}>
            {hasEscalatedItem ? 'REQUIRED' : 'CLEAR'}
          </span>
        </div>

        {/* Volatility Regime */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.25rem 0.4rem', borderRadius: '4px', background: 'rgba(0,0,0,0.15)' }}>
          <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Activity size={11} /> Volatility Regime
          </span>
          <span style={{ fontWeight: 600, color: isVolElevated ? '#f97316' : '#10b981' }}>
            {isVolElevated ? `ELEVATED (${vix}%)` : `STABLE (${vix}%)`}
          </span>
        </div>

        {/* Breadth Health */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.25rem 0.4rem', borderRadius: '4px', background: 'rgba(0,0,0,0.15)' }}>
          <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <TrendingUp size={11} /> Market Breadth (A/D)
          </span>
          <span style={{ fontWeight: 600, color: isBreadthWeak ? '#ef4444' : '#10b981' }}>
            {isBreadthWeak ? `WEAK (${adRatio}x)` : `CONSTRUCTIVE (${adRatio}x)`}
          </span>
        </div>

        {/* Retail Crowding */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.25rem 0.4rem', borderRadius: '4px', background: 'rgba(0,0,0,0.15)' }}>
          <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Users size={11} /> Retail Crowd Exposure
          </span>
          <span style={{ fontWeight: 600, color: isRetailCrowded ? '#f97316' : 'var(--text-muted)' }}>
            {isRetailCrowded ? 'CROWDED (OTM Calls)' : 'BALANCED'}
          </span>
        </div>

      </div>
    </div>
  );
};

export default AIEscalationPanel;
