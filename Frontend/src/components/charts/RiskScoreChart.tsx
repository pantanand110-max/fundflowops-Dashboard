import React from 'react';
import type { DailyMarketSummary } from '../../types/database';

interface RiskScoreChartProps {
  data: DailyMarketSummary[];
}

export const RiskScoreChart: React.FC<RiskScoreChartProps> = ({ data }) => {
  // Sort data chronologically (left to right, past to present)
  const chartData = [...data].reverse();

  // Dimensions
  const width = 360;
  const height = 210;
  const paddingLeft = 40;
  const paddingRight = 15;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // Scale functions (max score is 100, min is 0)
  const xScale = (index: number) => paddingLeft + (index / Math.max(chartData.length - 1, 1)) * chartWidth;
  const yScale = (val: number) => height - paddingBottom - (val / 100) * chartHeight;

  // Convert array to SVG path string for line
  const getLinePath = (field: 'domestic_support_score' | 'foreign_pressure_score') => {
    return chartData
      .map((d, index) => {
        const x = xScale(index);
        const y = yScale(Number(d[field]) || 0);
        return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
  };

  // Convert array to SVG path string for filled area
  const getAreaPath = (field: 'domestic_support_score' | 'foreign_pressure_score') => {
    if (chartData.length === 0) return '';
    const linePath = getLinePath(field);
    const startX = xScale(0);
    const endX = xScale(chartData.length - 1);
    const bottomY = height - paddingBottom;
    return `${linePath} L ${endX} ${bottomY} L ${startX} ${bottomY} Z`;
  };

  const supportLine = getLinePath('domestic_support_score');
  const supportArea = getAreaPath('domestic_support_score');

  const pressureLine = getLinePath('foreign_pressure_score');
  const pressureArea = getAreaPath('foreign_pressure_score');

  const yTicks = [100, 50, 0];

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
        Support vs Pressure Score
      </div>

      {chartData.length === 0 ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          No historical summaries available
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '160px' }}>
          <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%">
            <defs>
              <linearGradient id="support-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="pressure-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f97316" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#f97316" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Gridlines & Y Axis Ticks */}
            {yTicks.map((tick, i) => {
              const y = yScale(tick);
              return (
                <g key={i}>
                  <line
                    x1={paddingLeft}
                    y1={y}
                    x2={width - paddingRight}
                    y2={y}
                    stroke="var(--border-subtle)"
                    strokeDasharray={tick === 0 || tick === 100 ? '0' : '2 2'}
                    strokeWidth="1"
                  />
                  <text
                    x={paddingLeft - 8}
                    y={y + 3}
                    fill="var(--text-muted)"
                    fontSize="9"
                    textAnchor="end"
                    fontFamily="var(--font-sans)"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Filled Areas */}
            <path d={supportArea} fill="url(#support-grad)" />
            <path d={pressureArea} fill="url(#pressure-grad)" />

            {/* Lines */}
            <path d={supportLine} fill="none" stroke="#10b981" strokeWidth="2.5" />
            <path d={pressureLine} fill="none" stroke="#f97316" strokeWidth="2.5" />

            {/* Dots */}
            {chartData.map((d, index) => {
              const x = xScale(index);
              return (
                <g key={index}>
                  <circle cx={x} cy={yScale(Number(d.domestic_support_score) || 0)} r="3" fill="#10b981" stroke="var(--bg-primary)" strokeWidth="1" />
                  <circle cx={x} cy={yScale(Number(d.foreign_pressure_score) || 0)} r="3" fill="#f97316" stroke="var(--bg-primary)" strokeWidth="1" />

                  {/* X Axis Label */}
                  <text
                    x={x}
                    y={height - 8}
                    fill="var(--text-secondary)"
                    fontSize="9"
                    textAnchor="middle"
                    fontFamily="var(--font-sans)"
                    fontWeight="500"
                  >
                    {(d.trade_date || '').substring(5)}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Legend */}
          <div style={{ display: 'flex', gap: '1.25rem', justifyContent: 'center', marginTop: '0.4rem', fontSize: '0.75rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <span style={{ display: 'inline-block', width: '8px', height: '8px', background: '#10b981', borderRadius: '2px' }}></span>
              Domestic Support (Bid)
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <span style={{ display: 'inline-block', width: '8px', height: '8px', background: '#f97316', borderRadius: '2px' }}></span>
              Foreign Pressure (Ask)
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default RiskScoreChart;
