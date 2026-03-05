export default function AreasGrid({ bestAreas, avoid }) {
  return (
    <div className="areas-grid">
      <div className="area-card best">
        <h4>🟢 Best Areas to Stay</h4>
        <p>{bestAreas || '—'}</p>
      </div>
      <div className="area-card avoid">
        <h4>🟡 Areas to Avoid</h4>
        <p>{avoid || '—'}</p>
      </div>
    </div>
  );
}
