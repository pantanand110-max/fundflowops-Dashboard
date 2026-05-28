import React from 'react';

interface KPICardProps {
  title: string;
  value: React.ReactNode;
  description: string;
  icon?: React.ReactNode;
}

export const KPICard: React.FC<KPICardProps> = ({ title, value, description, icon }) => {
  return (
    <div className="glass-card">
      <div className="kpi-title">
        <span>{title}</span>
        {icon && <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center' }}>{icon}</span>}
      </div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-desc">{description}</div>
    </div>
  );
};

export default KPICard;
