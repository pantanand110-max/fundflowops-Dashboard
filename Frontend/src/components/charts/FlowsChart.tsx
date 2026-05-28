import React from 'react';
import type { DailyMarketSummary } from '../../types/database';

interface FlowsChartProps {
  data: DailyMarketSummary[];
}

export const FlowsChart: React.FC<FlowsChartProps> = ({ data }) => {
  // Sort data chronologically (left to right, past to present)
  const chartData = [...data].reverse();

  // Dimensions
  const width = 360;
  const height = 210;
  const paddingLeft = 45;
  const paddingRight = 15;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // Find max absolute value to scale symmetrically around 0
  const maxVal = Math.max(
    ...chartData.flatMap((d) => [
      Math.abs(Number(d.fii_cash_net_cr) || 0), 
      Math.abs(Number(d.dii_cash_net_cr) || 0)
    ]),
    500 // minimum baseline scale
  );

  const yScale = (val: number) => {
    const zeroY = paddingTop + chartHeight / 2;
    return zeroY - (Number(val) / (maxVal || 500)) * (chartHeight / 2);
  };

  const zeroY = yScale(0);
  const colWidth = chartWidth / (chartData.length || 1);
  const barWidth = 12;
  const barOffset = 2; // Offset from column center

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
        Institutional Flows Trend (Cr)
      </div>

      {chartData.length === 0 ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          No historical summaries available
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '160px' }}>
          <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%">
            {/* Gridlines & Y-Axis ticks */}
            {[maxVal, maxVal / 2, 0, -maxVal / 2, -maxVal].map((tick, i) => {
              const y = yScale(tick);
              return (
                <g key={i}>
                  <line
                    x1={paddingLeft}
                    y1={y}
                    x2={width - paddingRight}
                    y2={y}
                    stroke="var(--border-subtle)"
                    strokeDasharray={tick === 0 ? '0' : '3 3'}
                    strokeWidth={tick === 0 ? 1.5 : 1}
                  />
                  <text
                    x={paddingLeft - 8}
                    y={y + 3}
                    fill="var(--text-muted)"
                    fontSize="9"
                    textAnchor="end"
                    fontFamily="var(--font-sans)"
                  >
                    {tick > 0 ? `+${Math.round(tick)}` : Math.round(tick)}
                  </text>
                </g>
              );
            })}

            {/* Chart Bars */}
            {chartData.map((d, index) => {
              const colCenterX = paddingLeft + index * colWidth + colWidth / 2;
              
              // FII positions
              const fiiVal = Number(d.fii_cash_net_cr) || 0;
              const fiiY = yScale(fiiVal);
              const fiiHeight = Math.abs(fiiY - zeroY);
              const fiiX = colCenterX - barWidth - barOffset;

              // DII positions
              const diiVal = Number(d.dii_cash_net_cr) || 0;
              const diiY = yScale(diiVal);
              const diiHeight = Math.abs(diiY - zeroY);
              const diiX = colCenterX + barOffset;

              // Consistent colors representing FII and DII identity
              // FII is green (Success Segment), DII is red (Danger/Warning Segment)
              const fiiFill = 'rgba(16, 185, 129, 0.18)';
              const fiiStroke = 'var(--color-success)';
              
              const diiFill = 'rgba(239, 68, 68, 0.18)';
              const diiStroke = 'var(--color-danger)';

              return (
                <g key={index}>
                  {/* FII Bar */}
                  <rect
                    x={fiiX}
                    y={fiiVal >= 0 ? fiiY : zeroY}
                    width={barWidth}
                    height={Math.max(fiiHeight, 2)}
                    fill={fiiFill}
                    stroke={fiiStroke}
                    strokeWidth="1.5"
                    rx="1.5"
                  />
                  {/* DII Bar */}
                  <rect
                    x={diiX}
                    y={diiVal >= 0 ? diiY : zeroY}
                    width={barWidth}
                    height={Math.max(diiHeight, 2)}
                    fill={diiFill}
                    stroke={diiStroke}
                    strokeWidth="1.5"
                    rx="1.5"
                  />
                  {/* Date label */}
                  <text
                    x={colCenterX}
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
              <span style={{ display: 'inline-block', width: '9px', height: '9px', background: 'rgba(16, 185, 129, 0.18)', border: '1.5px solid var(--color-success)', borderRadius: '2px' }}></span>
              FII Cash (Green)
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <span style={{ display: 'inline-block', width: '9px', height: '9px', background: 'rgba(239, 68, 68, 0.18)', border: '1.5px solid var(--color-danger)', borderRadius: '2px' }}></span>
              DII Cash (Red)
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default FlowsChart;
