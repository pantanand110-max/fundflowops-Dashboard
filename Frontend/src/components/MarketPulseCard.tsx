import React from 'react';

interface MarketPulseCardProps {
  title: string;
  value: React.ReactNode;
  subValue?: string;
  trend?: 'up' | 'down' | 'neutral';
}

export const MarketPulseCard: React.FC<MarketPulseCardProps> = ({ title, value, subValue, trend }) => {
  const getTrendColor = () => {
    if (trend === 'up') return 'var(--color-success)';
    if (trend === 'down') return 'var(--color-danger)';
    return 'var(--text-neutral)';
  };

  return (
    <div className="glass-card" style={{ borderLeft: trend ? `3px solid ${getTrendColor()}` : '1px solid var(--border-subtle)' }}>
      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>
        {title}
      </div>
      <div style={{ fontSize: '1.25rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: '0.2rem', color: 'var(--text-primary)' }}>
        {value}
      </div>
      {subValue && (
        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
          {subValue}
        </div>
      )}
    </div>
  );
};

export default MarketPulseCard;
