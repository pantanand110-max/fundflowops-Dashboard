import React from 'react';
import type { DailyMarketSummary } from '../../types/database';

interface ReportVolumeChartProps {
  data: DailyMarketSummary[];
}

export const ReportVolumeChart: React.FC<ReportVolumeChartProps> = ({ data }) => {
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

  // Find max and min values across the dataset to scale properly
  const allValues = chartData.flatMap((d) => [
    Number(d.equity_mf_net_flow_cr) || 0,
    Number(d.liquid_fund_net_flow_cr) || 0,
    Number(d.sip_contribution_cr) || 0
  ]);

  const maxVal = Math.max(...allValues, 1000); // Minimum baseline upper bound
  const minVal = Math.min(...allValues, -500); // Minimum baseline lower bound (for liquid outflows)

  const yScale = (val: number) => {
    const range = maxVal - minVal;
    // Position relative to max/min range
    return paddingTop + chartHeight * (1 - (Number(val) - minVal) / (range || 1));
  };

  const zeroY = yScale(0);
  const colWidth = chartWidth / (chartData.length || 1);
  const barWidth = 10;
  const barOffset = 2; // Offset from column center

  // Build the SIP line path
  const sipPoints = chartData.map((d, index) => {
    const x = paddingLeft + index * colWidth + colWidth / 2;
    const y = yScale(Number(d.sip_contribution_cr) || 0);
    return `${x},${y}`;
  });
  const sipPath = sipPoints.length > 0 ? `M ${sipPoints.join(' L ')}` : '';

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
        Domestic Inflow Volume (Cr)
      </div>

      {chartData.length === 0 ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          No historical summaries available
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '160px' }}>
          <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%">
            {/* Gridlines */}
            {[maxVal, (maxVal + minVal) / 2, 0, minVal / 2, minVal].map((tick, i) => {
              // Deduplicate close-to-zero ticks
              if (Math.abs(tick) < 50 && tick !== 0) return null;
              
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
                    {Math.round(tick)}
                  </text>
                </g>
              );
            })}

            {/* Inflow Bars */}
            {chartData.map((d, index) => {
              const colCenterX = paddingLeft + index * colWidth + colWidth / 2;

              // Equity MF Inflow Bar
              const eqVal = Number(d.equity_mf_net_flow_cr) || 0;
              const eqY = yScale(eqVal);
              const eqHeight = Math.abs(eqY - zeroY);
              const eqX = colCenterX - barWidth - barOffset;

              // Liquid Fund Inflow Bar
              const liqVal = Number(d.liquid_fund_net_flow_cr) || 0;
              const liqY = yScale(liqVal);
              const liqHeight = Math.abs(liqY - zeroY);
              const liqX = colCenterX + barOffset;

              const eqFill = eqVal >= 0 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)';
              const eqStroke = eqVal >= 0 ? 'var(--color-success)' : 'var(--color-danger)';

              const liqFill = liqVal >= 0 ? 'rgba(59, 130, 246, 0.15)' : 'rgba(239, 68, 68, 0.15)';
              const liqStroke = liqVal >= 0 ? 'var(--accent-primary)' : 'var(--color-danger)';

              return (
                <g key={index}>
                  {/* Equity MF Bar */}
                  <rect
                    x={eqX}
                    y={eqVal >= 0 ? eqY : zeroY}
                    width={barWidth}
                    height={Math.max(eqHeight, 1.5)}
                    fill={eqFill}
                    stroke={eqStroke}
                    strokeWidth="1.5"
                    rx="1.5"
                  />
                  {/* Liquid Fund Bar */}
                  <rect
                    x={liqX}
                    y={liqVal >= 0 ? liqY : zeroY}
                    width={barWidth}
                    height={Math.max(liqHeight, 1.5)}
                    fill={liqFill}
                    stroke={liqStroke}
                    strokeWidth="1.5"
                    rx="1.5"
                  />
                  {/* X Axis Label */}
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

            {/* SIP Contribution Line Trend */}
            {sipPath && (
              <>
                <path
                  d={sipPath}
                  fill="none"
                  stroke="var(--accent-secondary)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ filter: 'drop-shadow(0px 0px 4px rgba(99, 102, 241, 0.5))' }}
                />
                {chartData.map((d, index) => {
                  const x = paddingLeft + index * colWidth + colWidth / 2;
                  const y = yScale(d.sip_contribution_cr || 0);
                  return (
                    <circle
                      key={index}
                      cx={x}
                      cy={y}
                      r="3.5"
                      fill="var(--accent-secondary)"
                      stroke="var(--bg-secondary)"
                      strokeWidth="1.5"
                    />
                  );
                })}
              </>
            )}
          </svg>

          {/* Legend */}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '0.4rem', fontSize: '0.725rem', flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <span style={{ display: 'inline-block', width: '8px', height: '8px', background: 'rgba(16, 185, 129, 0.15)', border: '1.5px solid var(--color-success)', borderRadius: '2px' }}></span>
              Equity MF
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <span style={{ display: 'inline-block', width: '8px', height: '8px', background: 'rgba(59, 130, 246, 0.15)', border: '1.5px solid var(--accent-primary)', borderRadius: '2px' }}></span>
              Liquid Fund
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <span style={{ display: 'inline-block', width: '12px', height: '3px', background: 'var(--accent-secondary)', borderRadius: '1px' }}></span>
              SIP Contribution
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportVolumeChart;
