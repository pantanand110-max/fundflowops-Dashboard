import React from 'react';
import type { ReportReviewQueue } from '../types/database';
import { Badge } from './Badge';
import { ClipboardList, AlertTriangle } from 'lucide-react';

interface ReviewQueueTableProps {
  queue: ReportReviewQueue[];
  loading: boolean;
}

export const ReviewQueueTable: React.FC<ReviewQueueTableProps> = ({ queue, loading }) => {
  if (loading) {
    return (
      <div className="glass-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <h2 className="section-title">
          <ClipboardList size={18} style={{ color: 'var(--accent-primary)' }} />
          Report Review Queue
        </h2>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', padding: '3rem' }}>
          <div className="spinner" style={{ width: '30px', height: '30px' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <h2 className="section-title">
        <ClipboardList size={18} style={{ color: 'var(--accent-primary)' }} />
        Report Review Queue
      </h2>
      <div className="table-container" style={{ flex: 1 }}>
        {queue.length === 0 ? (
          <div style={{ padding: '3rem 1.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No reviews pending in the queue.
          </div>
        ) : (
          <table className="custom-table">
            <thead>
              <tr>
                <th>Report Date</th>
                <th>Type</th>
                <th>Assigned Team</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Due Date</th>
                <th>Escalation</th>
                <th>Review Notes</th>
              </tr>
            </thead>
            <tbody>
              {queue.map((item, index) => (
                <tr key={index} style={item.escalation_required ? { background: 'rgba(239, 68, 68, 0.03)' } : undefined}>
                  <td style={{ fontWeight: 500, whiteSpace: 'nowrap' }}>{item.report_date}</td>
                  <td style={{ textTransform: 'capitalize' }}>{item.report_type}</td>
                  <td>{item.assigned_team}</td>
                  <td>
                    <Badge type="priority" value={item.priority} />
                  </td>
                  <td>
                    <Badge type="status" value={item.status} />
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>{item.due_date}</td>
                  <td>
                    {item.escalation_required ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--color-danger)', fontWeight: 600 }}>
                        <AlertTriangle size={13} /> Escalated
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>No</span>
                    )}
                  </td>
                  <td>
                    <span style={{ display: 'block', maxWidth: '200px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }} title={item.review_notes || ''}>
                      {item.review_notes || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>None</span>}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ReviewQueueTable;
