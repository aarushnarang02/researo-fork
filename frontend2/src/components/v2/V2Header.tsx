import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sparkles, X, Sun, Moon } from 'lucide-react';
import { API_URL } from '../../constants';

interface V2HeaderProps {
  isDark: boolean;
  onToggleDark: () => void;
  onViewProfile?: (userId: string, userRole: 'student' | 'professor' | 'business') => void;
  onViewAllSearchResults?: (query: string, results: any) => void;
}

const V2Header = ({ isDark, onToggleDark, onViewProfile, onViewAllSearchResults }: V2HeaderProps) => {
  const navigate = useNavigate();
  const searchRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (searchQuery.trim().length > 2) {
      const timer = setTimeout(() => performSearch(searchQuery), 300);
      return () => clearTimeout(timer);
    } else {
      setSearchResults(null);
      setShowResults(false);
    }
  }, [searchQuery]);

  const performSearch = async (query: string) => {
    setIsSearching(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const res = await fetch(`${API_URL}/search?q=${encodeURIComponent(query)}&limit=20`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        const data = await res.json();
        setSearchResults(data.results);
        setShowResults(true);
      }
    } catch {}
    setIsSearching(false);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults(null);
    setShowResults(false);
  };

  const handleResultClick = (result: any, type: string) => {
    setShowResults(false);
    setSearchQuery('');
    if (type === 'users' && onViewProfile) {
      onViewProfile(result.id, result.type as 'student' | 'professor' | 'business');
    } else if (type === 'projects') {
      navigate(`/projects/${result.id}`);
    } else if (type === 'discussions') {
      navigate(`/discussions/${result.id}`);
    }
  };

  // Theme tokens
  const headerBg = isDark
    ? 'bg-[#0D1B2A]/90 border-white/[0.07]'
    : 'bg-white/90 border-gray-200';
  const inputBg = isDark
    ? 'bg-white/[0.05] border-white/[0.08] text-white placeholder-gray-600 focus:border-violet-500 focus:ring-violet-500/20'
    : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:border-violet-500 focus:ring-violet-500/20';
  const iconColor = isDark ? 'text-gray-600' : 'text-gray-400';
  const resultsBg = isDark
    ? 'bg-[#0D1B2A] border-white/10 shadow-2xl shadow-black/50'
    : 'bg-white border-gray-200 shadow-xl';
  const resultHover = isDark ? 'hover:bg-white/[0.05]' : 'hover:bg-gray-50';
  const resultText = isDark ? 'text-gray-200' : 'text-gray-900';
  const resultSub = isDark ? 'text-gray-500' : 'text-gray-500';
  const resultDivider = isDark ? 'border-white/[0.05]' : 'border-gray-100';
  const toggleBg = isDark
    ? 'bg-white/[0.06] hover:bg-white/[0.1] text-gray-300'
    : 'bg-gray-100 hover:bg-gray-200 text-gray-600';

  return (
    <header className={`sticky top-0 z-40 backdrop-blur-xl border-b ${headerBg}`}>
      <div className="px-6 h-16 flex items-center gap-4">
        {/* Search */}
        <div className="flex-1 max-w-lg relative" ref={searchRef}>
          <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 ${iconColor}`} />
          <input
            type="text"
            placeholder="Search knowledge graph..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onKeyPress={e => {
              if (e.key === 'Enter' && searchQuery.trim()) {
                navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
                clearSearch();
              }
            }}
            onFocus={() => searchResults && setShowResults(true)}
            className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 transition-all ${inputBg}`}
          />
          {searchQuery && (
            <button
              onClick={clearSearch}
              className={`absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full ${isDark ? 'hover:bg-white/10 text-gray-500' : 'hover:bg-gray-200 text-gray-400'} transition-colors`}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          {/* Results dropdown */}
          {showResults && searchResults && (
            <div className={`absolute top-full left-0 right-0 mt-2 ${resultsBg} border rounded-2xl z-50 max-h-80 overflow-y-auto`}>
              {isSearching ? (
                <div className="p-5 flex justify-center">
                  <div className="h-5 w-5 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <>
                  {searchResults.users?.slice(0, 3).map((u: any) => (
                    <button
                      key={u.id}
                      onClick={() => handleResultClick(u, 'users')}
                      className={`w-full flex items-center gap-3 px-4 py-3 ${resultHover} transition-colors first:rounded-t-2xl`}
                    >
                      <div className="w-8 h-8 bg-violet-600 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
                        {u.avatar
                          ? <img src={u.avatar} alt="" className="w-full h-full object-cover" />
                          : <span className="text-white text-xs font-semibold">{u.name?.[0]}</span>}
                      </div>
                      <div className="text-left min-w-0 flex-1">
                        <div className={`text-sm font-medium truncate ${resultText}`}>{u.name}</div>
                        <div className={`text-xs truncate ${resultSub}`}>
                          {u.subtitle} · <span className="text-violet-400 capitalize">{u.type}</span>
                        </div>
                      </div>
                    </button>
                  ))}

                  {searchResults.projects?.slice(0, 2).map((p: any) => (
                    <button
                      key={p.id}
                      onClick={() => handleResultClick(p, 'projects')}
                      className={`w-full flex items-center gap-3 px-4 py-3 ${resultHover} transition-colors border-t ${resultDivider}`}
                    >
                      <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-xs font-semibold">P</span>
                      </div>
                      <div className="text-left min-w-0 flex-1">
                        <div className={`text-sm font-medium truncate ${resultText}`}>{p.title}</div>
                        <div className="text-xs text-emerald-500">{p.category}</div>
                      </div>
                    </button>
                  ))}

                  {searchResults.discussions?.slice(0, 2).map((d: any) => (
                    <button
                      key={d.id}
                      onClick={() => handleResultClick(d, 'discussions')}
                      className={`w-full flex items-center gap-3 px-4 py-3 ${resultHover} transition-colors border-t ${resultDivider}`}
                    >
                      <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-xs font-semibold">D</span>
                      </div>
                      <div className="text-left min-w-0 flex-1">
                        <div className={`text-sm font-medium truncate ${resultText}`}>{d.title}</div>
                        <div className="text-xs text-violet-400">{d.category}</div>
                      </div>
                    </button>
                  ))}

                  {searchResults.total > 0 && (
                    <button
                      onClick={() => {
                        onViewAllSearchResults?.(searchQuery, searchResults);
                        clearSearch();
                      }}
                      className={`w-full px-4 py-3 text-sm text-violet-400 ${resultHover} transition-colors border-t ${resultDivider} text-center rounded-b-2xl`}
                    >
                      View all {searchResults.total} results
                    </button>
                  )}

                  {searchResults.total === 0 && (
                    <div className={`px-4 py-5 text-center text-sm ${resultSub}`}>
                      No results for "{searchQuery}"
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2.5 ml-auto">
          {/* Theme toggle */}
          <button
            onClick={onToggleDark}
            title={isDark ? 'Light mode' : 'Dark mode'}
            className={`p-2.5 rounded-xl transition-colors ${toggleBg}`}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* AI Assistant */}
          <button className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-violet-900/25">
            <Sparkles className="h-4 w-4" />
            <span>AI ASSISTANT</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default V2Header;
