export default function SectionBlock({ icon, title, items, className, emoji }) {
  if (!items || items.length === 0) return null;

  return (
    <div className={`section-block ${className}`}>
      <div className="section-title">
        <span className="icon">{icon}</span> {title}
      </div>
      <ul className="section-list">
        {items.map((item, i) => (
          <li key={i}>
            {emoji}&nbsp;&nbsp;{item}
          </li>
        ))}
      </ul>
    </div>
  );
}
