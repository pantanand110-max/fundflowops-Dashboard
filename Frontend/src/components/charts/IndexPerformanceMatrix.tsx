import React from 'react';
import type { DailyMarketSummary } from '../../types/database';

interface IndexCardProps {
  name: string;
  ticker: string;
  history: number[];
  color: string;
}

const IndexCard: React.FC<IndexCardProps> = ({ name, ticker, history, color }) => {
  const historyNumbers = (history || []).map(Number).map(v => isNaN(v) ? 0 : v);
  const latest = historyNumbers.length > 0 ? historyNumbers[historyNumbers.length - 1] : 0;
  const min = historyNumbers.length > 0 ? Math.min(...historyNumbers, -0.5) : -1;
  const max = historyNumbers.length > 0 ? Math.max(...historyNumbers, 0.5) : 1;
  
  const isPositive = latest >= 0;
  const displayColor = isPositive ? 'var(--color-success)' : 'var(--color-danger)';
  
  // Dimensions for mini sparkline SVG
  const width = 120;
  const height = 30;
  const padding = 2;
  const chartWidth = width;
  const chartHeight = height - padding * 2;

  const points = historyNumbers.map((val, idx) => {
    const x = (idx / Math.max(historyNumbers.length - 1, 1)) * chartWidth;
    const range = max - min;
    const y = padding + chartHeight - ((val - min) / Math.max(range, 0.1)) * chartHeight;
    return `${x},${y}`;
  });

  const pathData = points.length > 0 ? `M ${points.map(p => p.replace(',', ' ')).join(' L ')}` : '';

  // Calculate range bar percentage
  const rangeRange = max - min;
  const rangePct = rangeRange > 0 ? ((latest - min) / rangeRange) * 100 : 50;

  // Last y position for sparkline indicator dot
  const lastY = historyNumbers.length > 0 
    ? padding + chartHeight - ((latest - min) / Math.max(rangeRange, 0.1)) * chartHeight 
    : height / 2;

  return (
    <div style={{
      background: 'rgba(15, 23, 42, 0.25)',
      border: '1px solid var(--border-subtle)',
      borderRadius: '8px',
      padding: '0.75rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5rem',
      flex: '1',
      minWidth: '135px'
    }}>
      {/* Title & Value */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
        <div>
          <div style={{ fontSize: '0.775rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{name}</div>
          <div style={{ fontSize: '0.625rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{ticker}</div>
        </div>
        <div style={{
          fontSize: '0.8rem',
          fontWeight: 700,
          color: displayColor,
          fontFamily: 'var(--font-display)',
          whiteSpace: 'nowrap'
        }}>
          {isPositive ? '+' : ''}{latest.toFixed(2)}%
        </div>
      </div>

      {/* Mini Sparkline Visual */}
      <div style={{ height: '32px', display: 'flex', alignItems: 'center', margin: '0.1rem 0' }}>
        {history.length === 0 ? (
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No trend data</div>
        ) : (
          <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
            <defs>
              <linearGradient id={`grad-${name.replace(/\s+/g, '')}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity="0.18" />
                <stop offset="100%" stopColor={color} stopOpacity="0.0" />
              </linearGradient>
            </defs>
            {/* Filled area below path */}
            <path
              d={`${pathData} L ${width} ${height} L 0 ${height} Z`}
              fill={`url(#grad-${name.replace(/\s+/g, '')})`}
            />
            {/* Sparkline wave path */}
            <path
              d={pathData}
              fill="none"
              stroke={color}
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Glow point on the latest data coordinate */}
            <circle
              cx={width}
              cy={lastY}
              r="2.5"
              fill={color}
              stroke="var(--bg-primary)"
              strokeWidth="0.75"
            />
          </svg>
        )}
      </div>

      {/* 5-Day Range Gauge bar */}
      <div style={{ marginTop: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.575rem', color: 'var(--text-muted)', marginBottom: '0.15rem' }}>
          <span>L: {min.toFixed(2)}%</span>
          <span>5-Day Range</span>
          <span>H: {max > 0 ? '+' : ''}{max.toFixed(2)}%</span>
        </div>
        <div style={{ position: 'relative', width: '100%', height: '3px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '2px' }}>
          <div style={{
            position: 'absolute',
            left: `${Math.max(0, Math.min(100, rangePct))}%`,
            top: '-2px',
            width: '7px',
            height: '7px',
            borderRadius: '50%',
            background: color,
            boxShadow: `0 0 5px ${color}`,
            transform: 'translateX(-3.5px)',
            transition: 'left 0.3s ease'
          }} />
        </div>
      </div>
    </div>
  );
};

interface IndexPerformanceMatrixProps {
  data: DailyMarketSummary[];
}

export const IndexPerformanceMatrix: React.FC<IndexPerformanceMatrixProps> = ({ data }) => {
  // Sort data chronologically (left to right, past to present)
  const chartData = [...data].reverse();

  const niftyHistory = chartData.map((d) => d.nifty_change_percent);
  const bankHistory = chartData.map((d) => d.banknifty_change_percent);
  const midHistory = chartData.map((d) => d.midcap_change_percent);
  const smallHistory = chartData.map((d) => d.smallcap_change_percent);

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
        Index Performance Matrix
      </div>

      {chartData.length === 0 ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', minHeight: '130px' }}>
          No historical summaries available
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
          gap: '0.65rem',
          flex: 1
        }}>
          <IndexCard name="Nifty 50" ticker="NSE: NIFTY" history={niftyHistory} color="#3b82f6" />
          <IndexCard name="BankNifty" ticker="NSE: BANKNIFTY" history={bankHistory} color="#ef4444" />
          <IndexCard name="Nifty Midcap" ticker="NSE: NIFTYMID50" history={midHistory} color="#10b981" />
          <IndexCard name="Nifty Small" ticker="NSE: NIFTYSML250" history={smallHistory} color="#eab308" />
        </div>
      )}
    </div>
  );
};

export default IndexPerformanceMatrix;
