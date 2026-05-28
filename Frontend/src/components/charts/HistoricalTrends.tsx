import React from 'react';
import type { DailyMarketSummary } from '../../types/database';

interface HistoricalTrendsProps {
  data: DailyMarketSummary[];
}

export const HistoricalTrends: React.FC<HistoricalTrendsProps> = ({ data }) => {
  // Sort chronologically (left to right, past to present), take up to 30 items
  const chartData = [...(data || [])].slice(0, 30).reverse();

  // Standard dimensions for each chart card
  const width = 360;
  const height = 160;
  const paddingLeft = 38;
  const paddingRight = 12;
  const paddingTop = 15;
  const paddingBottom = 20;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  if (chartData.length < 2) {
    return (
      <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        Not enough historical data available. Run "Generate AI Market Report" to ingest more data.
      </div>
    );
  }

  // Helper xScale
  const getXScale = (index: number) => 
    paddingLeft + (index / Math.max(chartData.length - 1, 1)) * chartWidth;

  // Helper date format
  const formatDateLabel = (index: number, step = 6) => {
    if (index % step === 0 || index === chartData.length - 1) {
      const d = chartData[index];
      return (d.trade_date || '').substring(5);
    }
    return '';
  };

  // --- CHART 1: FII Cash Net vs DII Cash Net ---
  const fiiValues = chartData.map(d => Number(d.fii_cash_net_cr) || 0);
  const diiValues = chartData.map(d => Number(d.dii_cash_net_cr) || 0);
  const maxCash = Math.max(
    ...fiiValues.map(Math.abs),
    ...diiValues.map(Math.abs),
    500
  );
  
  const yCashScale = (val: number) => {
    const zeroY = paddingTop + chartHeight / 2;
    return zeroY - (Number(val) / maxCash) * (chartHeight / 2);
  };
  const zeroYCash = yCashScale(0);

  const getCashPath = (values: number[]) => {
    return values.map((val, idx) => {
      const x = getXScale(idx);
      const y = yCashScale(val);
      return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  };

  const getCashAreaPath = (values: number[]) => {
    const linePath = getCashPath(values);
    const startX = getXScale(0);
    const endX = getXScale(values.length - 1);
    return `${linePath} L ${endX} ${zeroYCash} L ${startX} ${zeroYCash} Z`;
  };

  // --- CHART 2: India VIX ---
  const vixValues = chartData.map(d => Number(d.india_vix) || 0);
  const maxVix = Math.max(...vixValues, 18);
  const minVix = Math.max(0, Math.min(...vixValues, 12) - 2);
  
  const yVixScale = (val: number) => {
    const range = maxVix - minVix;
    return paddingTop + chartHeight * (1 - (Number(val) - minVix) / (range || 1));
  };

  const getVixPath = () => {
    return vixValues.map((val, idx) => {
      const x = getXScale(idx);
      const y = yVixScale(val);
      return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  };

  const getVixAreaPath = () => {
    const linePath = getVixPath();
    const startX = getXScale(0);
    const endX = getXScale(vixValues.length - 1);
    const bottomY = height - paddingBottom;
    return `${linePath} L ${endX} ${bottomY} L ${startX} ${bottomY} Z`;
  };

  // --- CHART 3: Advance/Decline Ratio ---
  const adValues = chartData.map(d => Number(d.advance_decline_ratio) || 0);
  const maxAd = Math.max(...adValues, 2.0);
  const minAd = Math.max(0.1, Math.min(...adValues, 0.5) - 0.2);

  const yAdScale = (val: number) => {
    const range = maxAd - minAd;
    return paddingTop + chartHeight * (1 - (Number(val) - minAd) / (range || 1));
  };
  const adNeutralY = yAdScale(1.0);

  const getAdPath = () => {
    return adValues.map((val, idx) => {
      const x = getXScale(idx);
      const y = yAdScale(val);
      return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  };

  const getAdAreaPath = () => {
    const linePath = getAdPath();
    const startX = getXScale(0);
    const endX = getXScale(adValues.length - 1);
    const bottomY = height - paddingBottom;
    return `${linePath} L ${endX} ${bottomY} L ${startX} ${bottomY} Z`;
  };

  // --- CHART 4 & 5: Scores ---
  const yScoreScale = (val: number) => 
    height - paddingBottom - (Number(val) / 100) * chartHeight;

  const getScorePath = (field: 'foreign_pressure_score' | 'domestic_support_score') => {
    return chartData.map((d, idx) => {
      const x = getXScale(idx);
      const y = yScoreScale(Number(d[field]) || 0);
      return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  };

  const getScoreAreaPath = (field: 'foreign_pressure_score' | 'domestic_support_score') => {
    const linePath = getScorePath(field);
    const startX = getXScale(0);
    const endX = getXScale(chartData.length - 1);
    const bottomY = height - paddingBottom;
    return `${linePath} L ${endX} ${bottomY} L ${startX} ${bottomY} Z`;
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
      
      {/* 1. FII vs DII Cash Net */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: '0.775rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
          FII vs DII Cash Net Over Time
        </div>
        <div style={{ height: '120px', position: 'relative' }}>
          <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" preserveAspectRatio="none">
            <defs>
              <linearGradient id="fii-trend-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="dii-trend-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#ef4444" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Zero and Gridlines */}
            <line x1={paddingLeft} y1={zeroYCash} x2={width - paddingRight} y2={zeroYCash} stroke="var(--border-subtle)" strokeWidth="1.5" />
            {[maxCash, -maxCash].map((tick, idx) => {
              const y = yCashScale(tick);
              return (
                <g key={idx}>
                  <line x1={paddingLeft} y1={y} x2={width - paddingRight} y2={y} stroke="var(--border-subtle)" strokeDasharray="3 3" strokeWidth="1" />
                  <text x={paddingLeft - 6} y={y + 3} fill="var(--text-muted)" fontSize="8" textAnchor="end" fontFamily="var(--font-sans)">
                    {tick > 0 ? `+${Math.round(tick)}` : Math.round(tick)}
                  </text>
                </g>
              );
            })}

            {/* Areas */}
            <path d={getCashAreaPath(fiiValues)} fill="url(#fii-trend-grad)" />
            <path d={getCashAreaPath(diiValues)} fill="url(#dii-trend-grad)" />

            {/* Lines */}
            <path d={getCashPath(fiiValues)} fill="none" stroke="#10b981" strokeWidth="2" />
            <path d={getCashPath(diiValues)} fill="none" stroke="#ef4444" strokeWidth="2" />

            {/* X Axis Date Labels */}
            {chartData.map((_, idx) => {
              const x = getXScale(idx);
              const label = formatDateLabel(idx);
              if (!label) return null;
              return (
                <text key={idx} x={x} y={height - 4} fill="var(--text-muted)" fontSize="8" textAnchor="middle" fontFamily="var(--font-sans)">
                  {label}
                </text>
              );
            })}
          </svg>
        </div>
        {/* Legend */}
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '0.25rem', fontSize: '0.7rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <span style={{ display: 'inline-block', width: '8px', height: '8px', background: '#10b981', borderRadius: '1px' }}></span>
            FII (Green)
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <span style={{ display: 'inline-block', width: '8px', height: '8px', background: '#ef4444', borderRadius: '1px' }}></span>
            DII (Red)
          </span>
        </div>
      </div>

      {/* 2. India VIX */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: '0.775rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
          India VIX Trend
        </div>
        <div style={{ height: '120px', position: 'relative' }}>
          <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" preserveAspectRatio="none">
            <defs>
              <linearGradient id="vix-trend-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a855f7" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#a855f7" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Gridlines */}
            {[minVix, (minVix + maxVix) / 2, maxVix].map((tick, idx) => {
              const y = yVixScale(tick);
              return (
                <g key={idx}>
                  <line x1={paddingLeft} y1={y} x2={width - paddingRight} y2={y} stroke="var(--border-subtle)" strokeDasharray="3 3" strokeWidth="1" />
                  <text x={paddingLeft - 6} y={y + 3} fill="var(--text-muted)" fontSize="8" textAnchor="end" fontFamily="var(--font-sans)">
                    {tick.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {/* Area & Line */}
            <path d={getVixAreaPath()} fill="url(#vix-trend-grad)" />
            <path d={getVixPath()} fill="none" stroke="#a855f7" strokeWidth="2.25" />

            {/* Dates */}
            {chartData.map((_, idx) => {
              const x = getXScale(idx);
              const label = formatDateLabel(idx);
              if (!label) return null;
              return (
                <text key={idx} x={x} y={height - 4} fill="var(--text-muted)" fontSize="8" textAnchor="middle" fontFamily="var(--font-sans)">
                  {label}
                </text>
              );
            })}
          </svg>
        </div>
        {/* Footnote */}
        <div style={{ textAlign: 'center', marginTop: '0.25rem', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
          Volatility Benchmark (VIX: Lower is quieter)
        </div>
      </div>

      {/* 3. Advance/Decline Ratio */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: '0.775rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
          Advance/Decline Ratio (Breadth)
        </div>
        <div style={{ height: '120px', position: 'relative' }}>
          <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" preserveAspectRatio="none">
            <defs>
              <linearGradient id="ad-trend-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Neutral line (1.0x) */}
            <line x1={paddingLeft} y1={adNeutralY} x2={width - paddingRight} y2={adNeutralY} stroke="rgba(234, 179, 8, 0.4)" strokeDasharray="2 2" strokeWidth="1.25" />

            {/* Gridlines */}
            {[minAd, (minAd + maxAd) / 2, maxAd].map((tick, idx) => {
              const y = yAdScale(tick);
              return (
                <g key={idx}>
                  <line x1={paddingLeft} y1={y} x2={width - paddingRight} y2={y} stroke="var(--border-subtle)" strokeDasharray="3 3" strokeWidth="1" />
                  <text x={paddingLeft - 6} y={y + 3} fill="var(--text-muted)" fontSize="8" textAnchor="end" fontFamily="var(--font-sans)">
                    {tick.toFixed(1)}x
                  </text>
                </g>
              );
            })}

            {/* Area & Line */}
            <path d={getAdAreaPath()} fill="url(#ad-trend-grad)" />
            <path d={getAdPath()} fill="none" stroke="#3b82f6" strokeWidth="2.25" />

            {/* Dates */}
            {chartData.map((_, idx) => {
              const x = getXScale(idx);
              const label = formatDateLabel(idx);
              if (!label) return null;
              return (
                <text key={idx} x={x} y={height - 4} fill="var(--text-muted)" fontSize="8" textAnchor="middle" fontFamily="var(--font-sans)">
                  {label}
                </text>
              );
            })}
          </svg>
        </div>
        {/* Footnote */}
        <div style={{ textAlign: 'center', marginTop: '0.25rem', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
          Yellow dashed line represents neutral breadth (1.0x)
        </div>
      </div>

      {/* 4. Foreign Pressure Score */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: '0.775rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
          Foreign Pressure Score
        </div>
        <div style={{ height: '120px', position: 'relative' }}>
          <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" preserveAspectRatio="none">
            <defs>
              <linearGradient id="pressure-trend-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f97316" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#f97316" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Gridlines */}
            {[0, 50, 100].map((tick, idx) => {
              const y = yScoreScale(tick);
              return (
                <g key={idx}>
                  <line x1={paddingLeft} y1={y} x2={width - paddingRight} y2={y} stroke="var(--border-subtle)" strokeDasharray="3 3" strokeWidth="1" />
                  <text x={paddingLeft - 6} y={y + 3} fill="var(--text-muted)" fontSize="8" textAnchor="end" fontFamily="var(--font-sans)">
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Area & Line */}
            <path d={getScoreAreaPath('foreign_pressure_score')} fill="url(#pressure-trend-grad)" />
            <path d={getScorePath('foreign_pressure_score')} fill="none" stroke="#f97316" strokeWidth="2.25" />

            {/* Dates */}
            {chartData.map((_, idx) => {
              const x = getXScale(idx);
              const label = formatDateLabel(idx);
              if (!label) return null;
              return (
                <text key={idx} x={x} y={height - 4} fill="var(--text-muted)" fontSize="8" textAnchor="middle" fontFamily="var(--font-sans)">
                  {label}
                </text>
              );
            })}
          </svg>
        </div>
        {/* Footnote */}
        <div style={{ textAlign: 'center', marginTop: '0.25rem', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
          ASK Pressure Index (0-100)
        </div>
      </div>

      {/* 5. Domestic Support Score */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: '0.775rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
          Domestic Support Score
        </div>
        <div style={{ height: '120px', position: 'relative' }}>
          <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" preserveAspectRatio="none">
            <defs>
              <linearGradient id="support-trend-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Gridlines */}
            {[0, 50, 100].map((tick, idx) => {
              const y = yScoreScale(tick);
              return (
                <g key={idx}>
                  <line x1={paddingLeft} y1={y} x2={width - paddingRight} y2={y} stroke="var(--border-subtle)" strokeDasharray="3 3" strokeWidth="1" />
                  <text x={paddingLeft - 6} y={y + 3} fill="var(--text-muted)" fontSize="8" textAnchor="end" fontFamily="var(--font-sans)">
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Area & Line */}
            <path d={getScoreAreaPath('domestic_support_score')} fill="url(#support-trend-grad)" />
            <path d={getScorePath('domestic_support_score')} fill="none" stroke="#10b981" strokeWidth="2.25" />

            {/* Dates */}
            {chartData.map((_, idx) => {
              const x = getXScale(idx);
              const label = formatDateLabel(idx);
              if (!label) return null;
              return (
                <text key={idx} x={x} y={height - 4} fill="var(--text-muted)" fontSize="8" textAnchor="middle" fontFamily="var(--font-sans)">
                  {label}
                </text>
              );
            })}
          </svg>
        </div>
        {/* Footnote */}
        <div style={{ textAlign: 'center', marginTop: '0.25rem', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
          BID Absorption Index (0-100)
        </div>
      </div>

    </div>
  );
};

export default HistoricalTrends;
