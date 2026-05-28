import React from 'react';

interface BadgeProps {
  type: 'risk' | 'status' | 'priority';
  value: string;
}

export const Badge: React.FC<BadgeProps> = ({ type, value }) => {
  const getClassName = () => {
    const val = value.toLowerCase().trim();
    if (type === 'risk') {
      if (val === 'low') return 'badge-risk-low';
      if (val === 'medium') return 'badge-risk-medium';
      if (val === 'high') return 'badge-risk-high';
      if (val === 'critical' || val === 'extreme') return 'badge-risk-critical';
      return 'badge-status-neutral';
    }
    
    if (type === 'priority') {
      if (val === 'high' || val === 'critical') return 'badge-risk-critical'; // Strong warning style
      if (val === 'medium') return 'badge-risk-medium';
      if (val === 'low') return 'badge-risk-low';
      return 'badge-status-neutral';
    }

    // Status types
    if (val === 'approved' || val === 'success') return 'badge-status-approved';
    if (val === 'needs review' || val === 'under review') return 'badge-status-review';
    if (val === 'pending' || val === 'pending review') return 'badge-status-pending';
    if (val === 'escalated') return 'badge-status-escalated';
    if (val === 'upcoming' || val === 'draft') return 'badge-status-neutral';
    return 'badge-status-neutral';
  };

  return (
    <span className={`badge ${getClassName()}`}>
      {value}
    </span>
  );
};

export default Badge;
