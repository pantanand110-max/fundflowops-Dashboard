import React, { useState } from 'react';
import type { InternalMarketReport } from '../types/database';
import Badge from './Badge';
import { Search, ChevronDown, ChevronUp, Calendar } from 'lucide-react';

interface ReportsPageProps {
  reports: InternalMarketReport[];
}

export const ReportsPage: React.FC<ReportsPageProps> = ({ reports }) => {
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedReportId, setExpandedReportId] = useState<string | number | null>(null);

  const toggleExpand = (id: string | number) => {
    setExpandedReportId(expandedReportId === id ? null : id);
  };

  // Filter reports
  const filteredReports = reports.filter((report) => {
    const matchesSeverity = severityFilter === 'All' || report.signal_severity === severityFilter;
    const matchesStatus = statusFilter === 'All' || report.approval_status === statusFilter;
    
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = 
      (report.executive_summary || '').toLowerCase().includes(searchLower) ||
      (report.report_type || '').toLowerCase().includes(searchLower) ||
      (report.stakeholder_view || '').toLowerCase().includes(searchLower) ||
      (report.report_date || '').toLowerCase().includes(searchLower);

    return matchesSeverity && matchesStatus && matchesSearch;
  });

  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', fontWeight: 600 }}>
            AI Intelligence Report Repository
          </h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            Historical record of all ingested signals, summaries, and stakeholder briefs
          </span>
        </div>

        {/* Filters panel */}
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          
          {/* Quick Search */}
          <div style={{ position: 'relative', width: '220px' }}>
            <span style={{ position: 'absolute', left: '0.65rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
              <Search size={14} />
            </span>
            <input
              type="text"
              placeholder="Search reports..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                background: 'rgba(8, 12, 20, 0.7)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '6px',
                color: 'var(--text-primary)',
                padding: '0.45rem 0.65rem 0.45rem 2rem',
                fontSize: '0.75rem',
                outline: 'none',
                width: '100%'
              }}
            />
          </div>

          {/* Severity filter */}
          <div>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="sleek-select"
              style={{ width: '130px', padding: '0.45rem 0.65rem' }}
            >
              <option value="All">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {/* Status filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="sleek-select"
              style={{ width: '140px', padding: '0.45rem 0.65rem' }}
            >
              <option value="All">All Statuses</option>
              <option value="Approved">Approved</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Needs Review">Needs Review</option>
              <option value="Draft">Draft</option>
            </select>
          </div>

        </div>
      </div>

      {/* Reports Table container */}
      <div className="table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th style={{ width: '110px' }}>Date</th>
              <th style={{ width: '160px' }}>Report Type</th>
              <th style={{ width: '160px' }}>Stakeholder View</th>
              <th style={{ width: '100px' }}>Severity</th>
              <th style={{ width: '120px' }}>Status</th>
              <th>Executive Summary Preview</th>
              <th style={{ width: '50px', textAlign: 'center' }}>Details</th>
            </tr>
          </thead>
          <tbody>
            {filteredReports.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                  No matching reports found in repository.
                </td>
              </tr>
            ) : (
              filteredReports.map((report) => {
                const isExpanded = expandedReportId === report.id;
                return (
                  <React.Fragment key={report.id}>
                    <tr 
                      onClick={() => toggleExpand(report.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Calendar size={12} style={{ color: 'var(--text-secondary)' }} />
                        {report.report_date}
                      </td>
                      <td>{report.report_type}</td>
                      <td>{report.stakeholder_view}</td>
                      <td>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          report.signal_severity === "Critical"
                            ? "bg-red-100 text-red-700"
                            : report.signal_severity === "High"
                            ? "bg-orange-100 text-orange-700"
                            : report.signal_severity === "Medium"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-green-100 text-green-700"
                        }`}>
                          {report.signal_severity || "Medium"}
                        </span>
                      </td>
                      <td>
                        <Badge type="status" value={report.approval_status} />
                      </td>
                      <td style={{ color: 'var(--text-secondary)', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {report.executive_summary}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr>
                        <td colSpan={7} style={{ background: 'rgba(255,255,255,0.01)', padding: '1.25rem' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.5rem' }}>
                              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent-primary)' }}>
                                Full Executive Briefing
                              </span>
                              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                Log timestamp: {new Date(report.created_at).toLocaleString()}
                              </span>
                            </div>
                            <p style={{ fontSize: '0.8rem', lineHeight: 1.45, color: 'var(--text-primary)' }}>
                              {report.executive_summary}
                            </p>
                            
                            {/* Extra sections shown inside expand for rich overview */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginTop: '0.5rem' }}>
                              {report.institutional_flow_review && (
                                <div style={{ background: 'rgba(0,0,0,0.15)', padding: '0.6rem', borderRadius: '4px', fontSize: '0.75rem' }}>
                                  <strong style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>Flow Review</strong>
                                  <span style={{ color: 'var(--text-muted)' }}>{report.institutional_flow_review}</span>
                                </div>
                              )}
                              {report.risk_notes && (
                                <div style={{ background: 'rgba(0,0,0,0.15)', padding: '0.6rem', borderRadius: '4px', fontSize: '0.75rem' }}>
                                  <strong style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>Risk Notes</strong>
                                  <span style={{ color: 'var(--text-muted)' }}>{report.risk_notes}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReportsPage;
