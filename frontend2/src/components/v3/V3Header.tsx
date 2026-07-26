import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Bell, Sparkles, Sun, Moon, X } from 'lucide-react';
import logoSvg from '../../../static/logo.svg?url';
import { V3Theme } from './V3Theme';
import { API_URL } from '../../constants';

interface V3HeaderProps {
  currentUser: any;
  theme: V3Theme;
  isDark: boolean;
  onToggleDark: () => void;
  notificationCount: number;
  onViewProfile: (userId: string, userRole: 'student' | 'professor' | 'business') => void;
  onViewAllSearchResults: (query: string, results: any) => void;
  onTabChange: (tab: string) => void;
}

const V3Header = ({
  currentUser,
  theme,
  isDark,
  onToggleDark,
  notificationCount,
  onViewProfile,
  onViewAllSearchResults,
  onTabChange,
}: V3HeaderProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const getUserAvatar = () =>
    currentUser?.photoUrl || currentUser?.imageUrl || currentUser?.profileImageUrl;
  const getUserDisplayName = () =>
    currentUser?.fullName || currentUser?.name || currentUser?.companyName || 'User';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.trim().length < 2) {
      setSearchResults(null);
      setShowResults(false);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/search?q=${encodeURIComponent(value)}&limit=6`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data);
          setShowResults(true);
        }
      } catch { /* silent */ } finally {
        setIsSearching(false);
      }
    }, 300);
  };

  const allResults = searchResults
    ? [
        ...(searchResults.students || []).map((u: any) => ({ ...u, _type: 'student' })),
        ...(searchResults.professors || []).map((u: any) => ({ ...u, _type: 'professor' })),
        ...(searchResults.businesses || []).map((u: any) => ({ ...u, _type: 'business' })),
      ].slice(0, 6)
    : [];

  const iconButtonStyle = {
    background: theme.inputBg,
    border: `1px solid ${theme.border}`,
    borderRadius: '10px',
    padding: '8px',
    cursor: 'pointer',
    color: theme.textSecondary,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative' as const,
    transition: 'all 0.18s',
  };

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: '80px',
        right: '280px',
        height: '68px',
        background: theme.header,
        borderBottom: `1px solid ${theme.border}`,
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
        gap: '16px',
        zIndex: 40,
        transition: 'background 0.3s',
      }}
    >
      {/* Logo + back link */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginRight: '8px', flexShrink: 0, alignItems: 'flex-start' }}>
        <img src={logoSvg} alt="Researo" style={{ height: '32px', width: 'auto', objectFit: 'contain', mixBlendMode: isDark ? 'screen' : 'multiply' }} />
        <Link
          to="/dashboard"
          style={{ fontSize: '10px', color: theme.textMuted, letterSpacing: '0.02em', textDecoration: 'none', transition: 'color 0.15s' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = theme.accentText; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = theme.textMuted; }}
          title="Switch to classic UI"
        >
          ← Classic UI
        </Link>
      </div>

      {/* Search bar */}
      <div ref={searchRef} style={{ flex: 1, position: 'relative', maxWidth: '520px', margin: '0 auto' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: theme.inputBg,
            border: `1px solid ${theme.border}`,
            borderRadius: '12px',
            padding: '9px 14px',
            transition: 'all 0.18s',
          }}
        >
          <Search size={16} color={theme.textMuted} strokeWidth={1.8} />
          <input
            type="text"
            placeholder="Quantum Physics Research..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            onFocus={() => allResults.length > 0 && setShowResults(true)}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: '13.5px',
              color: theme.textPrimary,
              fontFamily: 'inherit',
            }}
          />
          {searchQuery && (
            <button onClick={() => { setSearchQuery(''); setShowResults(false); }} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: theme.textMuted, display: 'flex', padding: 0 }}>
              <X size={14} />
            </button>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: '3px', flexShrink: 0 }}>
            <kbd style={{ background: theme.borderLight, border: `1px solid ${theme.border}`, borderRadius: '5px', padding: '1px 5px', fontSize: '10px', color: theme.textMuted, fontFamily: 'inherit' }}>⌘K</kbd>
          </div>
        </div>

        {/* Search Results Dropdown */}
        {showResults && allResults.length > 0 && (
          <div
            style={{
              position: 'absolute',
              top: 'calc(100% + 8px)',
              left: 0,
              right: 0,
              background: theme.card,
              border: `1px solid ${theme.border}`,
              borderRadius: '14px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
              overflow: 'hidden',
              zIndex: 100,
            }}
          >
            {allResults.map((result: any, i: number) => {
              const name = result.fullName || result.name || result.companyName || 'Unknown';
              const role = result._type;
              const avatar = result.photoUrl || result.imageUrl || result.profileImageUrl;
              return (
                <div
                  key={i}
                  onClick={() => { onViewProfile(result.id, role); setShowResults(false); setSearchQuery(''); }}
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', cursor: 'pointer', borderBottom: i < allResults.length - 1 ? `1px solid ${theme.borderLight}` : 'none', transition: 'background 0.15s' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.background = theme.cardHover; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}
                >
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', overflow: 'hidden', background: 'linear-gradient(135deg,#7C3AED,#06B6D4)', flexShrink: 0 }}>
                    {avatar ? <img src={avatar} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '12px' }}>{name[0]}</div>
                    )}
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: theme.textPrimary }}>{name}</div>
                    <div style={{ fontSize: '11px', color: theme.textMuted, textTransform: 'capitalize' }}>{role}</div>
                  </div>
                </div>
              );
            })}
            <div
              onClick={() => { onViewAllSearchResults(searchQuery, searchResults); setShowResults(false); }}
              style={{ padding: '10px 14px', textAlign: 'center', fontSize: '12px', color: theme.accentText, cursor: 'pointer', fontWeight: 600 }}
            >
              View all results →
            </div>
          </div>
        )}
      </div>

      {/* Right actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto', flexShrink: 0 }}>
        {/* Theme toggle */}
        <button
          onClick={onToggleDark}
          style={{ ...iconButtonStyle }}
          title={isDark ? 'Light mode' : 'Dark mode'}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = theme.accent; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = theme.border; }}
        >
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* AI / Sparkles */}
        <button
          style={{ ...iconButtonStyle, color: theme.accentText, borderColor: theme.accentLight }}
          title="AI Features"
        >
          <Sparkles size={16} />
        </button>

        {/* Notifications */}
        <button
          onClick={() => onTabChange('notifications')}
          style={{ ...iconButtonStyle, position: 'relative' }}
          title="Notifications"
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = theme.accent; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = theme.border; }}
        >
          <Bell size={16} />
          {notificationCount > 0 && (
            <span style={{ position: 'absolute', top: '-4px', right: '-4px', background: theme.accent, color: 'white', fontSize: '9px', fontWeight: 700, borderRadius: '9999px', padding: '0 4px', minWidth: '14px', textAlign: 'center', lineHeight: '14px' }}>
              {notificationCount > 9 ? '9+' : notificationCount}
            </span>
          )}
        </button>

        {/* User Avatar */}
        <div
          onClick={() => onTabChange('profile')}
          style={{ width: '36px', height: '36px', borderRadius: '50%', overflow: 'hidden', cursor: 'pointer', border: `2px solid ${theme.accent}`, flexShrink: 0, transition: 'box-shadow 0.18s' }}
          title="Profile"
        >
          {getUserAvatar() ? (
            <img src={getUserAvatar()} alt={getUserDisplayName()} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg,#7C3AED,#06B6D4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '13px' }}>
              {getUserDisplayName()[0]?.toUpperCase()}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default V3Header;
