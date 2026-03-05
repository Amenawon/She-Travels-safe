import { useState } from 'react';

export default function SearchBar({ onSearch, loading }) {
  const [destination, setDestination] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = destination.trim();
    if (!trimmed) return;
    onSearch(trimmed);
  }

  return (
    <section className="search-section">
      <div className="container">
        <form className="search-box" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Where are you headed? e.g. Lisbon, Japan…"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
          <button className="btn" type="submit" disabled={loading}>
            Rate My Trip
          </button>
        </form>
      </div>
    </section>
  );
}
