import React from 'react';

const TONE = { Excellent: 'great', Good: 'good', Fair: 'fair', Building: 'low' };
const toneOf = (band) => TONE[band] || 'low';

/** Compact score chip for lists: "742 · Good" */
export function ScoreBadge({ score }) {
  if (!score) return null;
  return (
    <span className={`score-badge is-${toneOf(score.band)}`} title={`Farm credit score ${score.score} of 900 (${score.band})`}>
      <span className="num">{score.score}</span>
      <span>{score.band}</span>
    </span>
  );
}

/** Half-circle gauge from 300 to 900 with the score in the middle. */
export function ScoreGauge({ score, size = 200 }) {
  const value = score?.score ?? 300;
  const fraction = Math.min(1, Math.max(0, (value - 300) / 600));
  const r = 80;
  const length = Math.PI * r;
  return (
    <div className={`score-gauge is-${toneOf(score?.band)}`} style={{ width: size }}>
      <svg viewBox="0 0 200 112" role="img" aria-label={`Farm credit score ${value} out of 900`}>
        <path d="M 20 100 A 80 80 0 0 1 180 100" className="score-track" />
        <path
          d="M 20 100 A 80 80 0 0 1 180 100"
          className="score-fill"
          strokeDasharray={`${length * fraction} ${length}`}
        />
      </svg>
      <div className="score-gauge-text">
        <span className="score-gauge-value num">{value}</span>
        <span className="score-gauge-band">{score?.band || '–'}</span>
      </div>
      <div className="score-gauge-scale caption num"><span>300</span><span>900</span></div>
    </div>
  );
}

/** Factor list: label, detail, points out of max, with a thin bar. */
export function ScoreFactors({ factors = [] }) {
  return (
    <ul className="score-factors">
      {factors.map((f) => (
        <li key={f.key}>
          <div className="score-factor-top">
            <span className="cell-main">{f.label}</span>
            <span className="num caption">{f.points}/{f.max}</span>
          </div>
          <div className="score-factor-bar"><span style={{ width: `${(f.points / f.max) * 100}%` }} /></div>
          <span className="cell-sub">{f.detail}</span>
        </li>
      ))}
    </ul>
  );
}
