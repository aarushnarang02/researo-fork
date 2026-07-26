import { useState, useEffect, useRef } from 'react';
import { V3Theme } from './V3Theme';
import { API_URL } from '../../constants';

interface Props {
  currentUser: any;
  theme: V3Theme;
}

interface ScoreData {
  totalScore: number;
  primaryScore: number;
  secondaryScore: number;
  counts: {
    tasksCompleted: number;
    milestonesCompleted: number;
    projectsCompleted: number;
    postsCreated: number;
    projectsCreated: number;
    discussionsStarted: number;
    publicationsContributed: number;
    projectMemberships: number;
    discussionsAnswered: number;
    connectionsAccepted: number;
  };
  league: { name: string; color: string; emoji: string; min: number; max: number };
  weights: Record<string, number>;
}

interface LeagueMember {
  id: string;
  name: string;
  avatar: string | null;
  role: string;
  score: number;
  rank: number;
  isCurrentUser: boolean;
}

interface LeagueData {
  members: LeagueMember[];
  myRank: number;
  myScore: number;
  league: { name: string; color: string; emoji: string; min: number; max: number };
  weekNum: number;
}

const LEAGUE_TIERS = [
  { name: 'Bronze',   color: '#CD7C2F', bg: 'rgba(205,124,47,0.12)',  emoji: '▲', min: 0,    max: 300  },
  { name: 'Silver',   color: '#9CA3AF', bg: 'rgba(156,163,175,0.12)', emoji: '◆', min: 300,  max: 800  },
  { name: 'Gold',     color: '#FCD34D', bg: 'rgba(252,211,77,0.12)',  emoji: '★', min: 800,  max: 2000 },
  { name: 'Platinum', color: '#C084FC', bg: 'rgba(192,132,252,0.12)', emoji: '✦', min: 2000, max: 5000 },
  { name: 'Diamond',  color: '#67E8F9', bg: 'rgba(103,232,249,0.12)', emoji: '💎', min: 5000, max: Infinity },
];

const PRIMARY_CATEGORIES = [
  { key: 'tasksCompleted',    label: 'Tasks Completed',     icon: '✓', pts: 15,  color: '#06B6D4' },
  { key: 'milestonesCompleted', label: 'Milestones Hit',   icon: '⚑', pts: 20,  color: '#7C3AED' },
  { key: 'projectsCompleted', label: 'Projects Delivered', icon: '🏁', pts: 50, color: '#10B981' },
  { key: 'postsCreated',      label: 'Posts Published',    icon: '✎', pts: 5,   color: '#F59E0B' },
  { key: 'projectsCreated',   label: 'Projects Created',   icon: '⊕', pts: 30,  color: '#EC4899' },
  { key: 'discussionsStarted',label: 'Discussions Started',icon: '◎', pts: 10,  color: '#8B5CF6' },
];

const SECONDARY_CATEGORIES = [
  { key: 'publicationsContributed', label: 'Publications',       icon: '📄', pts: 20, color: '#06B6D4' },
  { key: 'projectMemberships',      label: 'Team Participations',icon: '👥', pts: 10, color: '#7C3AED' },
  { key: 'discussionsAnswered',     label: 'Answers Given',      icon: '💬', pts: 8,  color: '#10B981' },
  { key: 'connectionsAccepted',     label: 'Connections',        icon: '🔗', pts: 2,  color: '#F59E0B' },
];

const ACHIEVEMENTS = [
  { id: 'task_master',   label: 'Task Master',     desc: '10+ tasks done',        icon: '⚡', key: 'tasksCompleted',         threshold: 10  },
  { id: 'pioneer',       label: 'Pioneer',         desc: '3+ projects created',   icon: '🚀', key: 'projectsCreated',         threshold: 3   },
  { id: 'closer',        label: 'Closer',          desc: '2+ projects delivered', icon: '🏆', key: 'projectsCompleted',       threshold: 2   },
  { id: 'thought_leader',label: 'Thought Leader',  desc: '5+ discussions',        icon: '💡', key: 'discussionsStarted',      threshold: 5   },
  { id: 'author',        label: 'Published Author',desc: '1+ publication',        icon: '📚', key: 'publicationsContributed', threshold: 1   },
  { id: 'team_player',   label: 'Team Player',     desc: '5+ project memberships',icon: '🤝', key: 'projectMemberships',      threshold: 5   },
  { id: 'networker',     label: 'Networker',       desc: '10+ connections',       icon: '🌐', key: 'connectionsAccepted',     threshold: 10  },
  { id: 'milestone_hero',label: 'Milestone Hero',  desc: '5+ milestones done',    icon: '🎯', key: 'milestonesCompleted',     threshold: 5   },
  { id: 'influencer',    label: 'Influencer',      desc: '10+ posts created',     icon: '✨', key: 'postsCreated',            threshold: 10  },
  { id: 'sage',          label: 'Sage',            desc: '10+ answers given',     icon: '🦉', key: 'discussionsAnswered',     threshold: 10  },
];

function AnimatedNumber({ target, duration = 1400 }: { target: number; duration?: number }) {
  const [current, setCurrent] = useState(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const start = performance.now();
    const animate = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(Math.round(eased * target));
      if (progress < 1) rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);

  return <>{current.toLocaleString()}</>;
}

function ScoreRing({ score, max, color, size = 140 }: { score: number; max: number; color: string; size?: number }) {
  const r = (size - 16) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(score / Math.max(max, 1), 1);
  const [offset, setOffset] = useState(circ);

  useEffect(() => {
    const t = setTimeout(() => setOffset(circ * (1 - pct)), 100);
    return () => clearTimeout(t);
  }, [circ, pct]);

  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={10} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={10} strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(0.34,1.56,0.64,1)' }}
      />
    </svg>
  );
}

function Avatar({ src, name, size = 32 }: { src: string | null; name: string; size?: number }) {
  const initial = (name || '?')[0].toUpperCase();
  const hue = (name.charCodeAt(0) * 37 + name.charCodeAt(name.length - 1) * 13) % 360;

  if (src) {
    return (
      <img
        src={src} alt={name}
        style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
      />
    );
  }
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', flexShrink: 0,
      background: `hsl(${hue},60%,45%)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#fff', fontWeight: 700, fontSize: size * 0.38,
    }}>
      {initial}
    </div>
  );
}

function RankMedal({ rank }: { rank: number }) {
  if (rank === 1) return <span style={{ fontSize: '18px' }}>👑</span>;
  if (rank === 2) return <span style={{ fontSize: '16px', color: '#9CA3AF' }}>◆</span>;
  if (rank === 3) return <span style={{ fontSize: '16px', color: '#CD7C2F' }}>▲</span>;
  return <span style={{ fontSize: '12px', color: '#6B7280', fontWeight: 700 }}>#{rank}</span>;
}

const V3AnalyticsTab = ({ currentUser, theme }: Props) => {
  const [scoreData, setScoreData] = useState<ScoreData | null>(null);
  const [leagueData, setLeagueData] = useState<LeagueData | null>(null);
  const [loadingScore, setLoadingScore] = useState(true);
  const [loadingLeague, setLoadingLeague] = useState(true);
  const [activeView, setActiveView] = useState<'overview' | 'league' | 'achievements'>('overview');

  const userId = localStorage.getItem('userId') || '';
  const userRole = localStorage.getItem('userRole') || '';
  const token = localStorage.getItem('token') || '';

  useEffect(() => {
    if (!userId || !userRole) return;
    const headers = { Authorization: `Bearer ${token}` };

    setLoadingScore(true);
    fetch(`${API_URL}/analysis/score/${userId}/${userRole}`, { headers })
      .then((r) => r.json())
      .then((d) => setScoreData(d))
      .catch(() => {})
      .finally(() => setLoadingScore(false));

    setLoadingLeague(true);
    fetch(`${API_URL}/analysis/league/${userId}/${userRole}`, { headers })
      .then((r) => r.json())
      .then((d) => setLeagueData(d))
      .catch(() => {})
      .finally(() => setLoadingLeague(false));
  }, [userId, userRole]);

  const isDark = theme.bg === '#0D0B1A';
  const card = theme.card;
  const border = theme.border;
  const accent = theme.accent;

  const league = scoreData?.league ?? LEAGUE_TIERS[0];
  const score = scoreData?.totalScore ?? 0;
  const leagueMax = league.max === Infinity ? score + 500 : league.max;
  const leagueProgress = Math.min((score - league.min) / Math.max(leagueMax - league.min, 1), 1);

  // Tabs
  const tabStyle = (active: boolean) => ({
    padding: '8px 20px',
    borderRadius: '10px',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'Manrope, sans-serif',
    fontWeight: 600,
    fontSize: '13px',
    transition: 'all 0.18s',
    background: active ? accent : 'transparent',
    color: active ? '#fff' : theme.textSecondary,
  });

  const sectionCard = {
    background: card,
    borderRadius: '20px',
    border: `1px solid ${border}`,
    padding: '24px',
    marginBottom: '20px',
  };

  if (loadingScore && loadingLeague) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 44, height: 44,
            border: `3px solid ${theme.accentLight}`,
            borderTop: `3px solid ${accent}`,
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
            margin: '0 auto 14px',
          }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <p style={{ color: theme.textSecondary, fontSize: '14px', fontFamily: 'Manrope, sans-serif' }}>
            Crunching your stats…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: 'Manrope, sans-serif', maxWidth: '860px', margin: '0 auto' }}>

      {/* ── Hero / Score Card ── */}
      <div style={{
        ...sectionCard,
        background: `linear-gradient(135deg, ${isDark ? '#1A1730' : '#FFFFFF'} 0%, ${isDark ? '#13102A' : '#F5F3FF'} 100%)`,
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative blobs */}
        <div style={{
          position: 'absolute', top: -60, right: -60, width: 200, height: 200,
          borderRadius: '50%', background: `${league.color}18`, pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: -40, left: 80, width: 140, height: 140,
          borderRadius: '50%', background: `${accent}10`, pointerEvents: 'none',
        }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '32px', flexWrap: 'wrap', position: 'relative' }}>
          {/* Ring */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <ScoreRing score={score - league.min} max={leagueMax - league.min} color={league.color} size={140} />
            <div style={{
              position: 'absolute', top: '50%', left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '24px', fontWeight: 800, color: theme.textPrimary, lineHeight: 1 }}>
                {loadingScore ? '…' : <AnimatedNumber target={score} />}
              </div>
              <div style={{ fontSize: '10px', color: theme.textMuted, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                pts
              </div>
            </div>
          </div>

          {/* Info */}
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <div style={{
                background: `${league.color}22`,
                border: `1.5px solid ${league.color}55`,
                borderRadius: '10px',
                padding: '4px 12px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}>
                <span style={{ fontSize: '16px' }}>{league.emoji}</span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: league.color }}>{league.name} League</span>
              </div>
            </div>

            <div style={{ fontSize: '22px', fontWeight: 800, color: theme.textPrimary, marginBottom: '4px' }}>
              {currentUser?.fullName || currentUser?.companyName || 'Researcher'}
            </div>
            <div style={{ fontSize: '13px', color: theme.textSecondary, marginBottom: '16px', textTransform: 'capitalize' }}>
              {userRole} · {leagueData ? `#${leagueData.myRank} in your league` : 'Loading rank…'}
            </div>

            {/* League progress bar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '11px', color: theme.textMuted, fontWeight: 600 }}>
                  {score} / {league.max === Infinity ? '∞' : league.max} pts
                </span>
                <span style={{ fontSize: '11px', color: league.color, fontWeight: 700 }}>
                  {league.max !== Infinity
                    ? `${league.max - score} pts to ${LEAGUE_TIERS[LEAGUE_TIERS.findIndex(l => l.name === league.name) + 1]?.name ?? 'Max'}`
                    : 'Max tier reached 🎉'}
                </span>
              </div>
              <div style={{ height: 8, borderRadius: 99, background: isDark ? 'rgba(255,255,255,0.07)' : '#F3F4F6', overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  borderRadius: 99,
                  background: `linear-gradient(90deg, ${league.color}, ${league.color}99)`,
                  width: `${leagueProgress * 100}%`,
                  transition: 'width 1.4s cubic-bezier(0.34,1.56,0.64,1)',
                }} />
              </div>
            </div>
          </div>

          {/* Quick stats */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', flexShrink: 0 }}>
            {[
              { label: 'Primary', value: scoreData?.primaryScore ?? 0, color: accent },
              { label: 'Bonus', value: scoreData?.secondaryScore ?? 0, color: theme.cyan },
              { label: 'Rank', value: leagueData ? `#${leagueData.myRank}` : '–', color: league.color },
              { label: 'Week', value: leagueData ? `W${leagueData.weekNum % 52 + 1}` : '–', color: theme.magenta },
            ].map(({ label, value, color }) => (
              <div key={label} style={{
                background: isDark ? 'rgba(255,255,255,0.04)' : '#F9F8FF',
                borderRadius: '12px',
                padding: '10px 14px',
                textAlign: 'center',
                border: `1px solid ${border}`,
              }}>
                <div style={{ fontSize: '16px', fontWeight: 800, color }}>{typeof value === 'number' ? value.toLocaleString() : value}</div>
                <div style={{ fontSize: '10px', color: theme.textMuted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Nav Tabs ── */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        {(['overview', 'league', 'achievements'] as const).map((v) => (
          <button key={v} style={tabStyle(activeView === v)} onClick={() => setActiveView(v)}>
            {v === 'overview' ? '📊 Overview' : v === 'league' ? '🏅 League' : '🎖 Achievements'}
          </button>
        ))}
      </div>

      {/* ────────────── OVERVIEW ────────────── */}
      {activeView === 'overview' && (
        <>
          {/* Primary score breakdown */}
          <div style={sectionCard}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: theme.textPrimary }}>Primary Score</h3>
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: theme.textSecondary }}>Direct contributions — full point value</p>
              </div>
              <div style={{
                background: `${accent}15`, color: accent,
                borderRadius: '10px', padding: '4px 14px',
                fontSize: '14px', fontWeight: 800,
              }}>
                {(scoreData?.primaryScore ?? 0).toLocaleString()} pts
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '14px' }}>
              {PRIMARY_CATEGORIES.map((cat) => {
                const count = scoreData?.counts[cat.key as keyof typeof scoreData.counts] ?? 0;
                const pts = count * cat.pts;
                const maxPts = Math.max(...PRIMARY_CATEGORIES.map(c => (scoreData?.counts[c.key as keyof typeof scoreData.counts] ?? 0) * c.pts), 1);
                const barPct = pts / maxPts;

                return (
                  <div key={cat.key} style={{
                    background: isDark ? 'rgba(255,255,255,0.03)' : '#FAFAFA',
                    borderRadius: '14px',
                    padding: '14px 16px',
                    border: `1px solid ${border}`,
                    transition: 'transform 0.15s',
                  }}
                    onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
                    onMouseLeave={e => (e.currentTarget.style.transform = 'none')}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: '10px',
                          background: `${cat.color}18`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '15px', color: cat.color,
                        }}>{cat.icon}</div>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: theme.textPrimary }}>{cat.label}</span>
                      </div>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: cat.color }}>{pts} pts</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '12px', color: theme.textSecondary }}>{count} × {cat.pts} pts</span>
                      <span style={{ fontSize: '11px', color: theme.textMuted }}>{count} done</span>
                    </div>
                    <div style={{ height: 5, borderRadius: 99, background: isDark ? 'rgba(255,255,255,0.06)' : '#EBEBEB', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', borderRadius: 99,
                        background: `linear-gradient(90deg, ${cat.color}, ${cat.color}88)`,
                        width: `${barPct * 100}%`,
                        transition: 'width 1s ease',
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Secondary score breakdown */}
          <div style={sectionCard}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: theme.textPrimary }}>Participation Bonus</h3>
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: theme.textSecondary }}>Collaboration & community — 50% point value</p>
              </div>
              <div style={{
                background: `${theme.cyan}15`, color: theme.cyan,
                borderRadius: '10px', padding: '4px 14px',
                fontSize: '14px', fontWeight: 800,
              }}>
                {(scoreData?.secondaryScore ?? 0).toLocaleString()} pts
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '14px' }}>
              {SECONDARY_CATEGORIES.map((cat) => {
                const count = scoreData?.counts[cat.key as keyof typeof scoreData.counts] ?? 0;
                const rawPts = count * cat.pts;
                const finalPts = Math.floor(rawPts * 0.5);

                return (
                  <div key={cat.key} style={{
                    background: isDark ? 'rgba(255,255,255,0.03)' : '#FAFAFA',
                    borderRadius: '14px',
                    padding: '16px',
                    border: `1px solid ${border}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    transition: 'transform 0.15s',
                  }}
                    onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
                    onMouseLeave={e => (e.currentTarget.style.transform = 'none')}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '18px' }}>{cat.icon}</span>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: theme.textPrimary }}>{cat.label}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                      <span style={{ fontSize: '22px', fontWeight: 800, color: cat.color }}>{count}</span>
                      <span style={{ fontSize: '11px', color: theme.textMuted }}>{count === 1 ? 'time' : 'times'}</span>
                    </div>
                    <div style={{ fontSize: '12px', color: theme.textSecondary }}>
                      {rawPts} raw → <strong style={{ color: cat.color }}>+{finalPts} pts</strong>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* League tiers reference */}
          <div style={sectionCard}>
            <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: 700, color: theme.textPrimary }}>League Tiers</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[...LEAGUE_TIERS].reverse().map((tier) => {
                const isCurrentTier = tier.name === league.name;
                return (
                  <div key={tier.name} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    padding: '12px 16px',
                    borderRadius: '14px',
                    background: isCurrentTier ? tier.bg : 'transparent',
                    border: isCurrentTier ? `1.5px solid ${tier.color}55` : `1px solid ${border}`,
                    transition: 'all 0.18s',
                  }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: '50%',
                      background: `${tier.color}22`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '16px',
                    }}>{tier.emoji}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '14px', fontWeight: 700, color: isCurrentTier ? tier.color : theme.textPrimary }}>
                          {tier.name}
                        </span>
                        {isCurrentTier && (
                          <span style={{
                            fontSize: '10px', fontWeight: 700,
                            background: tier.color, color: '#000',
                            borderRadius: '6px', padding: '1px 7px',
                          }}>YOU ARE HERE</span>
                        )}
                      </div>
                      <div style={{ fontSize: '12px', color: theme.textMuted }}>
                        {tier.min}+ points{tier.max !== Infinity ? ` up to ${tier.max}` : ''}
                      </div>
                    </div>
                    {/* Mini progress if current tier */}
                    {isCurrentTier && (
                      <div style={{ textAlign: 'right', minWidth: 80 }}>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: tier.color }}>{score} pts</div>
                        <div style={{ fontSize: '11px', color: theme.textMuted }}>{Math.round(leagueProgress * 100)}% through</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* ────────────── LEAGUE ────────────── */}
      {activeView === 'league' && (
        <div style={sectionCard}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: theme.textPrimary }}>
                {league.emoji} {league.name} League
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: '12px', color: theme.textSecondary }}>
                20 researchers compete this week — ends in {getDaysLeftInWeek()} days
              </p>
            </div>
            {leagueData && (
              <div style={{
                background: `${league.color}18`,
                border: `1px solid ${league.color}44`,
                borderRadius: '12px',
                padding: '8px 16px',
                textAlign: 'center',
              }}>
                <div style={{ fontSize: '20px', fontWeight: 800, color: league.color }}>#{leagueData.myRank}</div>
                <div style={{ fontSize: '10px', color: theme.textMuted, fontWeight: 600, textTransform: 'uppercase' }}>Your Rank</div>
              </div>
            )}
          </div>

          {loadingLeague ? (
            <div style={{ textAlign: 'center', padding: '40px', color: theme.textSecondary }}>Loading league…</div>
          ) : leagueData ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {leagueData.members.map((member, idx) => {
                const isMe = member.isCurrentUser;
                const topScore = leagueData.members[0]?.score || 1;
                const barPct = member.score / topScore;

                return (
                  <div key={member.id} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    borderRadius: '14px',
                    background: isMe
                      ? `linear-gradient(90deg, ${league.color}18, ${accent}10)`
                      : idx < 3
                        ? isDark ? 'rgba(255,255,255,0.03)' : '#FAFAFA'
                        : 'transparent',
                    border: isMe
                      ? `1.5px solid ${league.color}44`
                      : `1px solid ${idx < 3 ? border : 'transparent'}`,
                    transition: 'all 0.15s',
                  }}
                    onMouseEnter={e => { if (!isMe) e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.04)' : '#F9F8FF'; }}
                    onMouseLeave={e => { if (!isMe) e.currentTarget.style.background = idx < 3 ? (isDark ? 'rgba(255,255,255,0.03)' : '#FAFAFA') : 'transparent'; }}
                  >
                    {/* Rank */}
                    <div style={{ width: 32, textAlign: 'center', flexShrink: 0 }}>
                      <RankMedal rank={member.rank} />
                    </div>

                    {/* Avatar */}
                    <Avatar src={member.avatar} name={member.name} size={36} />

                    {/* Name + role */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{
                          fontSize: '14px', fontWeight: isMe ? 700 : 600,
                          color: isMe ? league.color : theme.textPrimary,
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}>
                          {isMe ? `${member.name} (You)` : member.name}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                        <span style={{
                          fontSize: '10px', fontWeight: 600, textTransform: 'capitalize',
                          color: theme.textMuted,
                          background: isDark ? 'rgba(255,255,255,0.06)' : '#F3F4F6',
                          padding: '1px 7px', borderRadius: '5px',
                        }}>{member.role}</span>
                        {/* Mini bar */}
                        <div style={{ flex: 1, height: 4, borderRadius: 99, background: isDark ? 'rgba(255,255,255,0.07)' : '#EBEBEB', overflow: 'hidden' }}>
                          <div style={{
                            height: '100%', borderRadius: 99,
                            background: isMe ? league.color : (idx === 0 ? '#FCD34D' : idx === 1 ? '#9CA3AF' : idx === 2 ? '#CD7C2F' : accent),
                            width: `${barPct * 100}%`,
                          }} />
                        </div>
                      </div>
                    </div>

                    {/* Score */}
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: '15px', fontWeight: 800, color: isMe ? league.color : theme.textPrimary }}>
                        {member.score.toLocaleString()}
                      </div>
                      <div style={{ fontSize: '10px', color: theme.textMuted }}>pts</div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p style={{ color: theme.textSecondary, textAlign: 'center', padding: '40px' }}>League data unavailable.</p>
          )}
        </div>
      )}

      {/* ────────────── ACHIEVEMENTS ────────────── */}
      {activeView === 'achievements' && (
        <div style={sectionCard}>
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: theme.textPrimary }}>Achievements</h3>
            <p style={{ margin: '2px 0 0', fontSize: '12px', color: theme.textSecondary }}>
              {ACHIEVEMENTS.filter(a => (scoreData?.counts[a.key as keyof typeof scoreData.counts] ?? 0) >= a.threshold).length} / {ACHIEVEMENTS.length} unlocked
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '14px' }}>
            {ACHIEVEMENTS.map((ach) => {
              const count = scoreData?.counts[ach.key as keyof typeof scoreData.counts] ?? 0;
              const unlocked = count >= ach.threshold;
              const pct = Math.min(count / ach.threshold, 1);

              return (
                <div key={ach.id} style={{
                  borderRadius: '16px',
                  padding: '18px',
                  background: unlocked
                    ? (isDark ? 'rgba(124,58,237,0.12)' : '#F5F3FF')
                    : (isDark ? 'rgba(255,255,255,0.02)' : '#FAFAFA'),
                  border: unlocked ? `1.5px solid ${accent}44` : `1px solid ${border}`,
                  opacity: unlocked ? 1 : 0.65,
                  transition: 'all 0.18s',
                  position: 'relative',
                  overflow: 'hidden',
                }}
                  onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-3px)')}
                  onMouseLeave={e => (e.currentTarget.style.transform = 'none')}
                >
                  {unlocked && (
                    <div style={{
                      position: 'absolute', top: 8, right: 10,
                      fontSize: '10px', fontWeight: 700,
                      color: accent,
                    }}>✓ UNLOCKED</div>
                  )}
                  <div style={{ fontSize: '28px', marginBottom: '10px', filter: unlocked ? 'none' : 'grayscale(1)' }}>
                    {ach.icon}
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: theme.textPrimary, marginBottom: '4px' }}>
                    {ach.label}
                  </div>
                  <div style={{ fontSize: '12px', color: theme.textSecondary, marginBottom: '12px' }}>
                    {ach.desc}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '11px', color: theme.textMuted }}>{count} / {ach.threshold}</span>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: unlocked ? accent : theme.textMuted }}>
                      {Math.round(pct * 100)}%
                    </span>
                  </div>
                  <div style={{ height: 5, borderRadius: 99, background: isDark ? 'rgba(255,255,255,0.06)' : '#EBEBEB', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', borderRadius: 99,
                      background: unlocked
                        ? `linear-gradient(90deg, ${accent}, ${theme.cyan})`
                        : (isDark ? 'rgba(255,255,255,0.2)' : '#CBD5E1'),
                      width: `${pct * 100}%`,
                      transition: 'width 1s ease',
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

function getDaysLeftInWeek() {
  const now = new Date();
  const day = now.getDay(); // 0=Sun, 6=Sat
  return day === 0 ? 0 : 7 - day;
}

export default V3AnalyticsTab;
