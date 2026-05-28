import React from 'react';
import type { InternalMarketReport } from '../types/database';
import { Badge } from './Badge';
import { Archive, Calendar, Users } from 'lucide-react';

interface ReportArchiveProps {
  reports: InternalMarketReport[];
  loading: boolean;
  onSelectReport?: (report: InternalMarketReport) => void;
  selectedReportId?: string | number | null;
}

export const ReportArchive: React.FC<ReportArchiveProps> = ({ reports, loading, onSelectReport, selectedReportId }) => {
  if (loading) {
    return (
      <div className="glass-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <h2 className="section-title">
          <Archive size={18} style={{ color: 'var(--accent-primary)' }} />
          Report Archive
        </h2>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem' }}>
          <div className="spinner" style={{ width: '25px', height: '25px' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <h2 className="section-title">
        <Archive size={18} style={{ color: 'var(--accent-primary)' }} />
        Report Archive
      </h2>
      <div className="archive-list" style={{ flex: 1, overflowY: 'auto', maxHeight: '420px', paddingRight: '0.25rem' }}>
        {reports.length === 0 ? (
          <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No archived reports in database.
          </div>
        ) : (
          reports.map((report) => {
            const isSelected = selectedReportId === report.id;
            return (
              <div
                key={report.id}
                className="archive-item"
                style={{
                  padding: '0.75rem',
                  borderRadius: '6px',
                  background: isSelected ? 'rgba(59, 130, 246, 0.08)' : 'transparent',
                  border: isSelected ? '1px solid rgba(59, 130, 246, 0.2)' : '1px solid transparent',
                  borderLeft: isSelected ? '3px solid var(--accent-primary)' : '2px solid var(--border-subtle)',
                  cursor: onSelectReport ? 'pointer' : 'default',
                  transition: 'all 0.2s ease',
                  marginBottom: '0.5rem'
                }}
                onClick={() => onSelectReport?.(report)}
              >
                <div className="archive-header">
                  <div className="archive-date" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem' }}>
                    <Calendar size={11} style={{ color: 'var(--accent-primary)' }} />
                    {report.report_date}
                  </div>
                  <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                    <Badge type="status" value={report.approval_status} />
                    <span className={`px-2 py-0.5 rounded-full font-medium ${
                      report.signal_severity === "Critical" ? "bg-red-100 text-red-700" :
                      report.signal_severity === "High" ? "bg-orange-100 text-orange-700" :
                      report.signal_severity === "Low" ? "bg-green-100 text-green-700" :
                      "bg-yellow-100 text-yellow-700"
                    }`} style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.025em' }}>
                      {report.signal_severity || "Medium"}
                    </span>
                  </div>
                </div>
                <div className="archive-summary">{report.executive_summary}</div>
                <div className="archive-footer" style={{ marginTop: '0.5rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Users size={11} /> {report.stakeholder_view}
                  </span>
                  <span>
                    {new Date(report.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ReportArchive;
