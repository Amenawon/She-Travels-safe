import { useEffect, useState } from 'react';

function scoreTier(n) {
  if (n >= 8) return 'green';
  if (n >= 5) return 'amber';
  return 'red';
}

export default function CategoryBar({ label, score }) {
  const [width, setWidth] = useState(0);
  const tier = scoreTier(score);

  useEffect(() => {
    // Trigger animation after mount
    const raf = requestAnimationFrame(() => {
      setWidth(score * 10);
    });
    return () => cancelAnimationFrame(raf);
  }, [score]);

  return (
    <div className="cat-row">
      <span className="cat-label">{label}</span>
      <div className="cat-bar-track">
        <div
          className="cat-bar-fill"
          style={{
            width: `${width}%`,
            background: `var(--${tier})`,
          }}
        />
      </div>
      <span className="cat-score">{score}/10</span>
    </div>
  );
}
