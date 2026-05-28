import React from 'react';
import { Eye, Lightbulb } from 'lucide-react';

interface SignalsPanelProps {
  keyPatternsSurfaced: string | undefined;
  keyObservation: string | undefined;
}

export const SignalsPanel: React.FC<SignalsPanelProps> = ({ keyPatternsSurfaced, keyObservation }) => {
  return (
    <div className="glass-panel patterns-box" style={{ height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
        <Eye size={18} style={{ color: 'var(--accent-secondary)' }} />
        <h2 style={{ fontSize: '1.2rem', color: 'var(--text-primary)' }}>Patterns AI Surfaced</h2>
      </div>
      <div className="section-subtitle" style={{ marginTop: '0.25rem', marginBottom: '1.25rem' }}>
        Signals the team may miss under time pressure.
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Lightbulb size={13} style={{ color: 'var(--accent-secondary)' }} />
            Surfaced Risk Patterns
          </div>
          {keyPatternsSurfaced ? (
            <div className="pattern-content">{keyPatternsSurfaced}</div>
          ) : (
            <div className="pattern-content" style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
              No critical risk patterns surfaced in the latest intelligence report.
            </div>
          )}
        </div>

        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Eye size={13} style={{ color: 'var(--color-warning)' }} />
            Key Daily Observation
          </div>
          {keyObservation ? (
            <div className="observation-box">{keyObservation}</div>
          ) : (
            <div className="observation-box" style={{ color: 'var(--text-muted)', fontStyle: 'italic', borderLeftColor: 'var(--border-subtle)' }}>
              No high-priority daily observations recorded for this trade date.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SignalsPanel;
