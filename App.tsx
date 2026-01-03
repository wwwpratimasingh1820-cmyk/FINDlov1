
import React, { useState, useCallback } from 'react';
import { searchFreeTools } from './geminiService';
import { SearchResponse, Tool } from './types';
import { ToolCard } from './components/ToolCard';
import { SkeletonLoader } from './components/SkeletonLoader';

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<SearchResponse | null>(null);
  const [showMore, setShowMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setData(null);
    setShowMore(false);

    try {
      const response = await searchFreeTools(query);
      setData(response);
    } catch (err: any) {
      setError("Failed to fetch results. Please try a different query or wait a moment.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const visibleResults = data ? (showMore ? data.results : data.results.slice(0, 5)) : [];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 md:py-24">
      {/* Header Section */}
      <header className="text-center mb-12 animate-fade-in">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-6">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
          </span>
          AI DISCOVERY ACTIVE
        </div>
        <h1 className="text-5xl md:text-7xl font-bold mb-4 tracking-tighter">
          find<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">lo</span>
        </h1>
        <p className="text-zinc-400 text-lg md:text-xl max-w-2xl mx-auto">
          Instant discovery of the web's best free tools. Real-time, unbiased, and watermark-free focus.
        </p>
      </header>

      {/* Search Input Section */}
      <div className="sticky top-6 z-50 mb-12">
        <form onSubmit={handleSearch} className="relative group">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for any free tool (e.g. video editor, coding agent)..."
            className="w-full h-16 md:h-20 px-6 md:px-8 bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 rounded-2xl md:rounded-3xl text-lg md:text-xl text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 shadow-2xl transition-all"
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-3 top-1/2 -translate-y-1/2 px-6 h-10 md:h-14 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl md:rounded-2xl transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/20"
          >
            {loading ? (
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              "Find"
            )}
          </button>
        </form>
        <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs text-zinc-500">
          <span>Popular:</span>
          {["free screen recorder", "best free AI chat", "free cloud storage"].map((t) => (
            <button
              key={t}
              onClick={() => { setQuery(t); setTimeout(() => handleSearch(), 0); }}
              className="hover:text-indigo-400 underline decoration-zinc-700 underline-offset-4"
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Results Section */}
      <main className="space-y-6">
        {loading && <SkeletonLoader />}

        {error && (
          <div className="glass border-red-500/20 p-8 rounded-3xl text-center">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <p className="text-red-400 font-medium">{error}</p>
          </div>
        )}

        {!loading && data && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between mb-2 px-2">
              <div className="text-sm text-zinc-400">
                Displaying top tools for <span className="text-white font-medium italic">"{data.query_understood_as}"</span>
              </div>
              <div className="text-xs text-zinc-500">
                {data.sources_checked} sources analyzed
              </div>
            </div>

            <div className="space-y-4">
              {visibleResults.map((tool, idx) => (
                <ToolCard key={tool.name} tool={tool} rank={idx + 1} />
              ))}
            </div>

            {data.results.length > 5 && !showMore && (
              <button
                onClick={() => setShowMore(true)}
                className="w-full py-4 glass hover:bg-white/10 text-zinc-300 font-semibold rounded-2xl transition-all border-dashed border-zinc-700"
              >
                Expand to Top 10
              </button>
            )}

            {/* Sources section as required by Gemini Grounding guidelines */}
            {data.source_links.length > 0 && (
              <footer className="mt-12 pt-8 border-t border-zinc-800">
                <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-4 px-2">Data Intelligence Sources</h4>
                <div className="flex flex-wrap gap-x-6 gap-y-2 px-2">
                  {data.source_links.map((link, idx) => (
                    <a
                      key={idx}
                      href={link.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-zinc-500 hover:text-indigo-400 transition-colors flex items-center gap-1"
                    >
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                        <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                      </svg>
                      {link.title.length > 30 ? link.title.substring(0, 30) + '...' : link.title}
                    </a>
                  ))}
                </div>
              </footer>
            )}
          </div>
        )}

        {!loading && !data && !error && (
          <div className="py-20 text-center text-zinc-600">
            <svg className="w-16 h-16 mx-auto mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <p className="text-xl">Discover your next favorite tool with <b>findlo</b></p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
