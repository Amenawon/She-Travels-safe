import { useEffect, useRef } from 'react';
import CategoryBar from './CategoryBar';
import SectionBlock from './SectionBlock';
import AreasGrid from './AreasGrid';

function scoreTier(n) {
  if (n >= 8) return 'green';
  if (n >= 5) return 'amber';
  return 'red';
}

const CATEGORY_META = {
  night_safety: 'Night Safety',
  transport: 'Transport Safety',
  harassment_risk: 'Harassment Risk',
  lgbtq_friendliness: 'LGBTQ+ Friendly',
  health_access: 'Health & Medical',
};

export default function ResultsCard({ data }) {
  const cardRef = useRef(null);
  const tier = scoreTier(data.overall_score);

  useEffect(() => {
    if (cardRef.current) {
      cardRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [data]);

  return (
    <div className="container results" ref={cardRef}>
      <div className="card">
        {/* Header */}
        <div className="card-header">
          <h2>{data.destination}</h2>
          <span className={`badge ${tier}`}>
            {data.overall_score} <small>/ 10</small>
          </span>
        </div>

        <div className="card-body">
          {/* Vibe Check */}
          <div className="vibe-check">"{data.vibe_check}"</div>

          {/* Category Bars */}
          <div className="categories-grid">
            {Object.entries(CATEGORY_META).map(([key, label]) => (
              <CategoryBar
                key={key}
                label={label}
                score={data.categories?.[key] ?? 0}
              />
            ))}
          </div>

          <div className="divider" />

          {/* Green Flags */}
          <SectionBlock
            icon="✅"
            title="Green Flags"
            items={data.green_flags}
            className="green-flags"
            emoji="✅"
          />

          {/* Watch Out */}
          <SectionBlock
            icon="⚠️"
            title="Watch Out For"
            items={data.watch_out_for}
            className="watch-out"
            emoji="⚠️"
          />

          {/* Tips */}
          <SectionBlock
            icon="💡"
            title="Top Tips"
            items={data.tips}
            className="tips-section"
            emoji="💡"
          />

          <div className="divider" />

          {/* Areas */}
          <div className="section-block">
            <div className="section-title">
              <span className="icon">📍</span> Neighbourhood Guide
            </div>
            <AreasGrid bestAreas={data.best_areas} avoid={data.avoid} />
          </div>
        </div>
      </div>
    </div>
  );
}
