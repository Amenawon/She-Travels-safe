import { useState } from 'react';
import Hero from './components/Hero';
import SearchBar from './components/SearchBar';
import Spinner from './components/Spinner';
import ErrorMessage from './components/ErrorMessage';
import ResultsCard from './components/ResultsCard';
import Footer from './components/Footer';

export default function App() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState(null);

  async function handleSearch(destination) {
    setError(null);
    setResults(null);
    setLoading(true);

    try {
      const res = await fetch('/api/rate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destination }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error || `Request failed (${res.status})`);
      }

      const data = await res.json();
      setResults(data);
    } catch (err) {
      setError(err.message || 'Something went wrong — please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Hero />
      <SearchBar onSearch={handleSearch} loading={loading} />
      {loading && <Spinner />}
      {error && <ErrorMessage message={error} />}
      {results && <ResultsCard data={results} />}
      <Footer />
    </>
  );
}
