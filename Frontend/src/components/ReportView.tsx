import React, { useState } from 'react';
import type { InternalMarketReport } from '../types/database';
import { Badge } from './Badge';
import { FileText, ShieldAlert, TrendingUp, Compass, Activity, Landmark, AlertTriangle, Sparkles, Users } from 'lucide-react';

interface ReportViewProps {
  report: InternalMarketReport | null;
}

export const ReportView: React.FC<ReportViewProps> = ({ report }) => {
  const [activeTab, setActiveTab] = useState<'brief' | 'flows' | 'risk'>('brief');

  if (!report) {
    return (
      <div className="state-container glass-panel">
        <FileText size={40} style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }} />
        <div className="state-title">No Report Available</div>
        <div className="state-description">
          There are no AI market intelligence reports stored in the database. Run "Generate AI Market Report" to fetch new insights.
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header Info */}
      <div className="report-header" style={{ marginBottom: '1rem' }}>
        <div className="report-title-area">
          <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={18} style={{ color: 'var(--accent-primary)' }} />
            Latest AI Intelligence Report
          </h2>
          <div className="report-date">Trade Date: {report.report_date}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div className="report-score" style={{ fontSize: '0.75rem' }}>
            Quality: <span className="report-score-number">{report.report_quality_score}/100</span>
          </div>
          <Badge type="status" value={report.approval_status} />
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            report.signal_severity === "Critical" ? "bg-red-100 text-red-700" :
            report.signal_severity === "High" ? "bg-orange-100 text-orange-700" :
            report.signal_severity === "Low" ? "bg-green-100 text-green-700" :
            "bg-yellow-100 text-yellow-700"
          }`}>
            Severity: {report.signal_severity || "Medium"}
          </span>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div 
        className="tab-navigation" 
        style={{ 
          display: 'flex', 
          gap: '0.35rem', 
          borderBottom: '1px solid var(--border-subtle)', 
          paddingBottom: '0.35rem',
          marginBottom: '1rem',
          overflowX: 'auto' 
        }}
      >
        {[
          { id: 'brief', label: 'Executive Brief', icon: <Sparkles size={13} /> },
          { id: 'flows', label: 'Flows & Sectors', icon: <Landmark size={13} /> },
          { id: 'risk', label: 'Risk & Controls', icon: <AlertTriangle size={13} /> }
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                background: isActive ? 'rgba(59, 130, 246, 0.08)' : 'transparent',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                border: 'none',
                borderBottom: isActive ? '2px solid var(--accent-primary)' : '2px solid transparent',
                borderRadius: '4px 4px 0 0',
                padding: '0.5rem 0.85rem',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s ease',
                marginBottom: '-0.35rem'
              }}
              onMouseOver={(e) => !isActive && (e.currentTarget.style.color = 'var(--text-primary)')}
              onMouseOut={(e) => !isActive && (e.currentTarget.style.color = 'var(--text-secondary)')}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      <div style={{ flex: 1, minHeight: '340px' }} className="report-sections">
        {activeTab === 'brief' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Executive Summary */}
            <div className="report-section">
              <div className="report-section-title">
                <Sparkles size={14} style={{ color: 'var(--accent-secondary)' }} />
                Executive Summary
              </div>
              <div className="report-section-content" style={{ fontSize: '0.9rem', lineHeight: '1.6' }}>
                {report.executive_summary}
              </div>
            </div>

            {/* Stakeholder View Scope */}
            <div className="report-section">
              <div className="report-section-title">
                <Users size={14} style={{ color: 'var(--color-info)' }} />
                Target Stakeholders Scope
              </div>
              <div className="report-section-content" style={{ fontSize: '0.85rem', padding: '0.6rem 0.85rem' }}>
                This assessment was generated primarily for: <strong style={{ color: 'var(--text-primary)' }}>{report.stakeholder_view}</strong>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'flows' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Institutional Flow Review */}
            <div className="report-section">
              <div className="report-section-title">
                <Landmark size={14} style={{ color: 'var(--color-info)' }} />
                Institutional Flow Context
              </div>
              <div className="report-section-content" style={{ fontSize: '0.875rem' }}>
                {report.institutional_flow_review}
              </div>
            </div>

            {/* Derivatives Positioning Review */}
            <div className="report-section">
              <div className="report-section-title">
                <TrendingUp size={14} style={{ color: 'var(--accent-primary)' }} />
                Derivatives Positioning Review
              </div>
              <div className="report-section-content" style={{ fontSize: '0.875rem' }}>
                {report.derivatives_positioning_review}
              </div>
            </div>

            {/* Index & Sector Review */}
            <div className="report-section">
              <div className="report-section-title">
                <Compass size={14} style={{ color: 'var(--color-warning)' }} />
                Index & Sector Performance Review
              </div>
              <div className="report-section-content" style={{ fontSize: '0.875rem' }}>
                {report.index_sector_review}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'risk' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Mutual Fund Flow Context */}
            <div className="report-section">
              <div className="report-section-title">
                <Activity size={14} style={{ color: 'var(--color-success)' }} />
                Mutual Fund Flow Context
              </div>
              <div className="report-section-content" style={{ fontSize: '0.875rem' }}>
                {report.mutual_fund_flow_context}
              </div>
            </div>

            {/* Macro & Volatility Context */}
            <div className="report-section">
              <div className="report-section-title">
                <Activity size={14} style={{ color: 'var(--text-secondary)' }} />
                Macro & Volatility Context
              </div>
              <div className="report-section-content" style={{ fontSize: '0.875rem' }}>
                {report.macro_volatility_context}
              </div>
            </div>

            {/* Risk Notes */}
            <div className="report-section">
              <div className="report-section-title">
                <AlertTriangle size={14} style={{ color: 'var(--color-danger)' }} />
                High-Priority Risk Notes
              </div>
              <div className="report-section-content" style={{ fontSize: '0.875rem', borderLeft: '2.5px solid var(--color-danger)', background: 'rgba(239, 68, 68, 0.02)' }}>
                {report.risk_notes}
              </div>
            </div>

            {/* Monitoring Points */}
            <div className="report-section">
              <div className="report-section-title">
                <ShieldAlert size={14} style={{ color: 'var(--color-warning)' }} />
                Risk Operations Monitoring Points
              </div>
              <div className="report-section-content" style={{ fontSize: '0.875rem', borderLeft: '2.5px solid var(--color-warning)', background: 'rgba(245, 158, 11, 0.02)' }}>
                {report.monitoring_points}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportView;
