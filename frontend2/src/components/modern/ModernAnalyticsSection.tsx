import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { API_URL } from '../../constants';

interface Props {
  currentUser: any;
}

interface ScoreCounts {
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
}

interface ScoreData {
  totalScore: number;
  primaryScore: number;
  secondaryScore: number;
  counts: ScoreCounts;
  league: { name: string; color: string; emoji: string; min: number; max: number };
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
  { name: 'Bronze',   color: '#D4A017', bgClass: 'bg-orange-50',   borderClass: 'border-orange-200', textClass: 'text-orange-600',  emoji: '▲', min: 0,    max: 300  },
  { name: 'Silver',   color: '#64768B', bgClass: 'bg-gray-50',     borderClass: 'border-gray-200',   textClass: 'text-gray-500',    emoji: '◆', min: 300,  max: 800  },
  { name: 'Gold',     color: '#D4A017', bgClass: 'bg-amber-50',    borderClass: 'border-amber-200',  textClass: 'text-amber-600',   emoji: '★', min: 800,  max: 2000 },
  { name: 'Platinum', color: '#2F5A8C', bgClass: 'bg-violet-50',   borderClass: 'border-violet-200', textClass: 'text-violet-600',  emoji: '✦', min: 2000, max: 5000 },
  { name: 'Diamond',  color: '#0284C7', bgClass: 'bg-cyan-50',     borderClass: 'border-cyan-200',   textClass: 'text-cyan-600',    emoji: '💎', min: 5000, max: Infinity },
];

const PRIMARY_CATS = [
  { key: 'tasksCompleted',     label: 'Tasks Completed',      icon: '✓', pts: 15, color: '#0284C7', bg: 'bg-cyan-50',    text: 'text-cyan-600'    },
  { key: 'milestonesCompleted',label: 'Milestones Achieved',  icon: '⚑', pts: 20, color: '#2F5A8C', bg: 'bg-violet-50', text: 'text-violet-600'  },
  { key: 'projectsCompleted',  label: 'Projects Delivered',   icon: '🏁', pts: 50, color: '#15803D', bg: 'bg-emerald-50',text: 'text-emerald-600' },
  { key: 'postsCreated',       label: 'Posts Published',      icon: '✎', pts: 5,  color: '#D4A017', bg: 'bg-amber-50',  text: 'text-amber-600'   },
  { key: 'projectsCreated',    label: 'Projects Created',     icon: '⊕', pts: 30, color: '#12345C', bg: 'bg-pink-50',   text: 'text-pink-600'    },
  { key: 'discussionsStarted', label: 'Discussions Started',  icon: '◎', pts: 10, color: '#2F5A8C', bg: 'bg-purple-50', text: 'text-purple-600'  },
];

const SECONDARY_CATS = [
  { key: 'publicationsContributed', label: 'Publications',        icon: '📄', pts: 20, text: 'text-cyan-600'    },
  { key: 'projectMemberships',      label: 'Team Participations', icon: '👥', pts: 10, text: 'text-violet-600'  },
  { key: 'discussionsAnswered',     label: 'Answers Given',       icon: '💬', pts: 8,  text: 'text-emerald-600' },
  { key: 'connectionsAccepted',     label: 'Connections',         icon: '🔗', pts: 2,  text: 'text-amber-600'   },
];

const ACHIEVEMENTS = [
  { id: 'task_master',   label: 'Task Master',      desc: '10+ tasks done',         icon: '⚡', key: 'tasksCompleted',          threshold: 10 },
  { id: 'pioneer',       label: 'Pioneer',          desc: '3+ projects created',    icon: '🚀', key: 'projectsCreated',          threshold: 3  },
  { id: 'closer',        label: 'Closer',           desc: '2+ projects delivered',  icon: '🏆', key: 'projectsCompleted',        threshold: 2  },
  { id: 'thought_leader',label: 'Thought Leader',   desc: '5+ discussions started', icon: '💡', key: 'discussionsStarted',       threshold: 5  },
  { id: 'author',        label: 'Published Author', desc: '1+ publication',         icon: '📚', key: 'publicationsContributed',  threshold: 1  },
  { id: 'team_player',   label: 'Team Player',      desc: '5+ project memberships', icon: '🤝', key: 'projectMemberships',       threshold: 5  },
  { id: 'networker',     label: 'Networker',        desc: '10+ connections',        icon: '🌐', key: 'connectionsAccepted',      threshold: 10 },
  { id: 'milestone_hero',label: 'Milestone Hero',   desc: '5+ milestones done',     icon: '🎯', key: 'milestonesCompleted',      threshold: 5  },
  { id: 'influencer',    label: 'Influencer',       desc: '10+ posts created',      icon: '✨', key: 'postsCreated',             threshold: 10 },
  { id: 'sage',          label: 'Sage',             desc: '10+ answers given',      icon: '🦉', key: 'discussionsAnswered',      threshold: 10 },
];

function AnimatedNumber({ target, duration = 1400 }: { target: number; duration?: number }) {
  const [current, setCurrent] = useState(0);
  const rafRef = useRef<number>(0);
  useEffect(() => {
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setCurrent(Math.round(eased * target));
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);
  return <>{current.toLocaleString()}</>;
}

function Avatar({ src, name, size = 44 }: { src: string | null; name: string; size?: number }) {
  const hue = ((name.charCodeAt(0) || 0) * 37 + (name.charCodeAt(name.length - 1) || 0) * 13) % 360;
  if (src) return <img src={src} alt={name} className="rounded-full object-cover flex-shrink-0" style={{ width: size, height: size }} />;
  return (
    <div className="rounded-full flex items-center justify-center flex-shrink-0 text-white font-semibold"
      style={{ width: size, height: size, background: `hsl(${hue},55%,45%)`, fontSize: size * 0.38 }}>
      {(name[0] || '?').toUpperCase()}
    </div>
  );
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <span className="text-3xl">👑</span>;
  if (rank === 2) return <span className="text-2xl font-semibold text-gray-400">2nd</span>;
  if (rank === 3) return <span className="text-2xl font-semibold text-orange-400">3rd</span>;
  return <span className="text-lg font-semibold text-gray-400">#{rank}</span>;
}

function getDaysLeftInWeek() {
  const d = new Date().getDay();
  return d === 0 ? 0 : 7 - d;
}

export default function ModernAnalyticsSection({ currentUser }: Props) {
  const [scoreData, setScoreData] = useState<ScoreData | null>(null);
  const [leagueData, setLeagueData] = useState<LeagueData | null>(null);
  const [loadingScore, setLoadingScore] = useState(true);
  const [loadingLeague, setLoadingLeague] = useState(true);
  const [view, setView] = useState<'overview' | 'league' | 'achievements'>('overview');

  const userId = localStorage.getItem('userId') || '';
  const userRole = localStorage.getItem('userRole') || '';
  const token = localStorage.getItem('token') || '';

  useEffect(() => {
    if (!userId || !userRole) return;
    const h = { Authorization: `Bearer ${token}` };

    fetch(`${API_URL}/analysis/score/${userId}/${userRole}`, { headers: h })
      .then(r => r.json()).then(setScoreData).catch(() => {}).finally(() => setLoadingScore(false));

    fetch(`${API_URL}/analysis/league/${userId}/${userRole}`, { headers: h })
      .then(r => r.json()).then(setLeagueData).catch(() => {}).finally(() => setLoadingLeague(false));
  }, [userId, userRole]);

  const league = scoreData?.league ?? LEAGUE_TIERS[0];
  const score = scoreData?.totalScore ?? 0;
  const leagueMax = league.max === Infinity ? score + 500 : league.max;
  const leagueProgress = Math.min((score - league.min) / Math.max(leagueMax - league.min, 1), 1);
  const tierIdx = LEAGUE_TIERS.findIndex(t => t.name === league.name);
  const nextTier = LEAGUE_TIERS[tierIdx + 1];

  const TAB_CLASSES = (active: boolean) =>
    `px-6 py-2.5 rounded-xl text-2xl font-semibold transition-all cursor-pointer border-0 outline-none ${
      active
        ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-sm'
        : 'bg-white text-gray-500 hover:bg-amber-50 hover:text-amber-600'
    }`;

  if (loadingScore && loadingLeague) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto mb-4" />
          <p className="text-2xl text-gray-500 font-medium">Crunching your stats…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">

      {/* ── Hero ── */}
      <div className="bg-white rounded-3xl shadow-sm border border-amber-100 overflow-hidden">
        <div className="h-1.5 w-full" style={{ background: 'linear-gradient(90deg, #2F5A8C, #12345C, #D4A017, #12B76A)' }} />

        <div className="p-8 md:p-10">
          <div className="flex flex-wrap items-center gap-8">

            {/* Score donut */}
            <div className="relative flex-shrink-0" style={{ width: 148, height: 148 }}>
              <svg width="148" height="148" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="74" cy="74" r="62" fill="none" stroke="#EFF4FA" strokeWidth="11" />
                <circle cx="74" cy="74" r="62" fill="none"
                  stroke="#2F5A8C" strokeWidth="11" strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 62}`}
                  strokeDashoffset={`${2 * Math.PI * 62 * (1 - leagueProgress)}`}
                  style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(0.34,1.56,0.64,1)' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-semibold text-gray-800 leading-none">
                  {loadingScore ? '…' : <AnimatedNumber target={score} />}
                </span>
                <span className="text-base text-gray-400 font-semibold uppercase tracking-wide mt-0.5">pts</span>
              </div>
            </div>

            {/* Main info */}
            <div className="flex-1 min-w-0">
              {/* League badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border mb-3"
                style={{ background: `${league.color}15`, borderColor: `${league.color}44` }}>
                <span className="text-2xl">{league.emoji}</span>
                <span className="text-lg font-semibold" style={{ color: league.color }}>{league.name} League</span>
              </div>

              <h2 className="text-3xl font-semibold text-gray-800 mb-1 truncate">
                {currentUser?.fullName || currentUser?.companyName || 'Researcher'}
              </h2>
              <p className="text-lg text-gray-400 capitalize mb-5">
                {userRole} · {leagueData ? `#${leagueData.myRank} in your league this week` : 'Loading rank…'}
              </p>

              {/* Progress bar */}
              <div>
                <div className="flex justify-between text-base mb-2">
                  <span className="text-gray-400 font-medium">{score} / {league.max === Infinity ? '∞' : league.max} pts</span>
                  <span className="font-semibold" style={{ color: league.color }}>
                    {nextTier ? `${nextTier.min - score} pts to ${nextTier.name}` : 'Max tier! 🎉'}
                  </span>
                </div>
                <div className="h-3 rounded-full bg-gray-100 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-[1400ms] ease-out"
                    style={{
                      width: `${leagueProgress * 100}%`,
                      background: 'linear-gradient(90deg, #2F5A8C, #12345C)',
                    }} />
                </div>
              </div>
            </div>

            {/* Quick stat grid */}
            <div className="grid grid-cols-2 gap-3 flex-shrink-0">
              {[
                { label: 'Primary',  value: (scoreData?.primaryScore ?? 0).toLocaleString(),      color: '#2F5A8C' },
                { label: 'Bonus',    value: (scoreData?.secondaryScore ?? 0).toLocaleString(),    color: '#0284C7' },
                { label: 'Rank',     value: leagueData ? `#${leagueData.myRank}` : '–',           color: league.color },
                { label: 'Week',     value: leagueData ? `W${leagueData.weekNum % 52 + 1}` : '–', color: '#2F5A8C' },
              ].map(({ label, value, color }, index) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.35, delay: index * 0.07, type: 'spring', stiffness: 260, damping: 20 }}
                  className="bg-gray-50 rounded-xl px-5 py-3.5 text-center border border-gray-100 min-w-[90px]"
                >
                  <div className="text-2xl font-semibold" style={{ color }}>{value}</div>
                  <div className="text-base text-gray-400 font-semibold uppercase tracking-wide mt-0.5">{label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── View Tabs ── */}
      <div className="flex gap-2 flex-wrap">
        {(['overview', 'league', 'achievements'] as const).map(v => (
          <button key={v} className={TAB_CLASSES(view === v)} onClick={() => setView(v)}>
            {v === 'overview' ? '📊 Overview' : v === 'league' ? '🏅 League' : '🎖 Achievements'}
          </button>
        ))}
      </div>

      {/* ────────────── OVERVIEW ────────────── */}
      {view === 'overview' && (
        <div className="space-y-7">

          {/* Row 1: Primary Score (left, wider) + League Tiers (right) */}
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-3">

            {/* Primary Score — spans 2/3 */}
            <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-amber-100 p-7">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div className="min-w-0">
                  <h3 className="text-2xl font-semibold text-gray-800">Primary Score</h3>
                  <p className="text-base text-gray-400 mt-0.5">Direct contributions — full point value</p>
                </div>
                <div className="shrink-0 whitespace-nowrap bg-amber-50 text-amber-600 rounded-xl px-5 py-2 text-lg font-semibold border border-amber-100">
                  {(scoreData?.primaryScore ?? 0).toLocaleString()} pts
                </div>
              </div>

              {/* Two columns, not three. Tailwind breakpoints measure the
                  viewport, but this panel is two thirds of a column inside
                  the feed area — at xl the container is still only ~430px,
                  so grid-cols-3 produced 127px cards that nothing fits in. */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {PRIMARY_CATS.map(cat => {
                  const count = scoreData?.counts[cat.key as keyof ScoreCounts] ?? 0;
                  const pts = count * cat.pts;
                  const maxPts = Math.max(...PRIMARY_CATS.map(c => (scoreData?.counts[c.key as keyof ScoreCounts] ?? 0) * c.pts), 1);

                  return (
                    <div key={cat.key}
                      className={`${cat.bg} rounded-2xl p-4 border border-gray-100 hover:-translate-y-0.5 transition-transform cursor-default`}>
                      {/* min-w-0 is the fix: a flex item defaults to
                          min-width:auto, so the label refused to shrink below
                          its text width and pushed out of the card. The icon
                          gets shrink-0 so it is never squashed instead. */}
                      <div className="flex items-center gap-2 mb-3 min-w-0">
                        <div className="w-8 h-8 shrink-0 rounded-lg flex items-center justify-center text-base font-semibold"
                          style={{ background: `${cat.color}20`, color: cat.color }}>
                          {cat.icon}
                        </div>
                        <span className="min-w-0 text-base font-semibold text-gray-700 leading-tight">{cat.label}</span>
                      </div>
                      <div className="text-2xl font-semibold mb-1" style={{ color: cat.color }}>{pts} pts</div>
                      {/* nowrap keeps each figure on one line; the gap lets
                          them sit closer rather than wrapping mid phrase. */}
                      <div className="flex items-baseline justify-between gap-2 text-xs text-gray-400 mb-2">
                        <span className="whitespace-nowrap">{count} × {cat.pts} pts</span>
                        <span className="whitespace-nowrap">{count} done</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/80 overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${(pts / maxPts) * 100}%`, background: cat.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* League Tiers — spans 1/3 */}
            {/* Tighter padding than the Primary Score panel. This column is
                a third of ~562px, so every 4px of padding is 4px the text
                does not get. */}
            {/* flex column so the tier list can absorb the height the grid
                gives this panel. It stretches to match the taller Primary
                Score column, which previously left 164px of dead white
                space below Bronze. */}
            <div className="bg-white rounded-3xl shadow-sm border border-amber-100 p-5 flex flex-col">
              <h3 className="text-2xl font-semibold text-gray-800">League Tiers</h3>
              {/* "pts" stated once here so each row can drop the suffix and
                  keep its range on one line. */}
              <p className="text-xs text-gray-400 mt-0.5 mb-4">Points required</p>
              <div className="flex-1 flex flex-col gap-2">
                {[...LEAGUE_TIERS].reverse().map(tier => {
                  const isCurrent = tier.name === league.name;
                  return (
                    <div key={tier.name}
                      className={`flex-1 flex items-center gap-2 p-2 rounded-2xl border transition-all ${
                        isCurrent ? `${tier.bgClass} ${tier.borderClass}` : 'border-gray-100 hover:bg-gray-50'
                      }`}>
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm shrink-0 ${tier.bgClass}`}>
                        {tier.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        {/* Wraps rather than truncates: at 75px the name and
                            the YOU pill cannot share a line, and clipping a
                            six letter tier name to "Bronz…" is worse than
                            letting the pill drop below it. */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`text-base font-semibold ${isCurrent ? tier.textClass : 'text-gray-700'}`}>
                            {tier.name}
                          </span>
                          {isCurrent && (
                            <span className="shrink-0 text-[10px] font-semibold leading-none text-white px-1.5 py-0.5 rounded-full"
                              style={{ background: tier.color }}>YOU</span>
                          )}
                        </div>
                        {/* "+" means "and above", so pairing it with an upper
                            bound contradicted itself: "2000+–5000". Only the
                            open ended top tier gets the plus. */}
                        <div className="text-xs text-gray-400 whitespace-nowrap">
                          {tier.max === Infinity ? `${tier.min}+` : `${tier.min}–${tier.max}`}
                        </div>
                        {isCurrent && (
                          <div className="text-xs font-semibold whitespace-nowrap" style={{ color: tier.color }}>
                            {score} pts · {Math.round(leagueProgress * 100)}%
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Row 2: Participation Bonus — full width */}
          <div className="bg-white rounded-3xl shadow-sm border border-amber-100 p-7">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-2xl font-semibold text-gray-800">Participation Bonus</h3>
                <p className="text-base text-gray-400 mt-0.5">Collaboration & community — 50% point value</p>
              </div>
              <div className="bg-cyan-50 text-cyan-600 rounded-xl px-5 py-2 text-lg font-semibold border border-cyan-100">
                {(scoreData?.secondaryScore ?? 0).toLocaleString()} pts
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {SECONDARY_CATS.map(cat => {
                const count = scoreData?.counts[cat.key as keyof ScoreCounts] ?? 0;
                const raw = count * cat.pts;
                const final = Math.floor(raw * 0.5);
                return (
                  <div key={cat.key}
                    className="bg-gray-50 rounded-2xl p-5 border border-gray-100 hover:-translate-y-0.5 transition-transform cursor-default">
                    <div className="text-3xl mb-2.5">{cat.icon}</div>
                    <div className="text-lg font-semibold text-gray-700 mb-1.5">{cat.label}</div>
                    <div className="text-3xl font-semibold text-gray-800 mb-1.5">{count}</div>
                    <div className="text-base text-gray-400">
                      {raw} raw → <span className={`font-semibold ${cat.text}`}>+{final} pts</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ────────────── LEAGUE ────────────── */}
      {view === 'league' && (
        <div className="bg-white rounded-3xl shadow-sm border border-amber-100 p-7">
          <div className="flex items-center justify-between mb-7">
            <div>
              <h3 className="text-2xl font-semibold text-gray-800">
                {league.emoji} {league.name} League
              </h3>
              <p className="text-base text-gray-400 mt-0.5">
                20 researchers competing this week — {getDaysLeftInWeek()} days left
              </p>
            </div>
            {leagueData && (
              <div className="text-center px-5 py-3 rounded-2xl border"
                style={{ background: `${league.color}12`, borderColor: `${league.color}40` }}>
                <div className="text-3xl font-semibold" style={{ color: league.color }}>
                  #{leagueData.myRank}
                </div>
                <div className="text-base text-gray-400 font-semibold uppercase tracking-wide">Your Rank</div>
              </div>
            )}
          </div>

          {loadingLeague ? (
            <div className="text-center py-12 text-2xl text-gray-400">Loading league…</div>
          ) : leagueData ? (
            <div className="space-y-2">
              {leagueData.members.map((member, idx) => {
                const isMe = member.isCurrentUser;
                const topScore = leagueData.members[0]?.score || 1;
                const bar = member.score / topScore;
                const podiumColor = idx === 0 ? '#D4A017' : idx === 1 ? '#64768B' : idx === 2 ? '#D4A017' : '#2F5A8C';

                return (
                  <motion.div key={member.id}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: Math.min(idx * 0.05, 0.4), ease: 'easeOut' }}
                    className={`flex items-center gap-4 px-5 py-4 rounded-2xl border transition-all ${
                      isMe
                        ? 'border-amber-200 bg-gradient-to-r from-red-50 to-orange-50'
                        : idx < 3
                          ? 'border-gray-100 bg-gray-50'
                          : 'border-transparent hover:bg-gray-50'
                    }`}>
                    <div className="w-10 text-center flex-shrink-0">
                      <RankBadge rank={member.rank} />
                    </div>

                    <Avatar src={member.avatar} name={member.name} size={44} />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className={`text-lg font-semibold truncate ${isMe ? 'text-amber-600' : 'text-gray-800'}`}>
                          {isMe ? `${member.name} (You)` : member.name}
                        </span>
                        <span className="text-base text-gray-300 capitalize flex-shrink-0">{member.role}</span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${bar * 100}%`,
                            background: isMe
                              ? 'linear-gradient(90deg, #2F5A8C, #12345C)'
                              : podiumColor,
                          }} />
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div className={`text-lg font-semibold ${isMe ? 'text-amber-600' : 'text-gray-700'}`}>
                        {member.score.toLocaleString()}
                      </div>
                      <div className="text-base text-gray-300">pts</div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-2xl text-gray-400 py-10">League data unavailable.</p>
          )}
        </div>
      )}

      {/* ────────────── ACHIEVEMENTS ────────────── */}
      {view === 'achievements' && (
        <div className="bg-white rounded-3xl shadow-sm border border-amber-100 p-7">
          <div className="mb-6">
            <h3 className="text-2xl font-semibold text-gray-800">Achievements</h3>
            <p className="text-base text-gray-400 mt-0.5">
              {ACHIEVEMENTS.filter(a => (scoreData?.counts[a.key as keyof ScoreCounts] ?? 0) >= a.threshold).length} / {ACHIEVEMENTS.length} unlocked
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {ACHIEVEMENTS.map((ach, index) => {
              const count = scoreData?.counts[ach.key as keyof ScoreCounts] ?? 0;
              const unlocked = count >= ach.threshold;
              const pct = Math.min(count / ach.threshold, 1);

              return (
                <motion.div key={ach.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.6), type: 'spring', stiffness: 240, damping: 22 }}
                  whileHover={{ y: -4 }}
                  className={`rounded-2xl p-5 border flex flex-col items-center text-center gap-2.5 cursor-default ${
                    unlocked
                      ? 'bg-gradient-to-b from-red-50 to-orange-50 border-amber-200'
                      : 'bg-gray-50 border-gray-100 opacity-60'
                  }`}>
                  <div className={`text-4xl transition-all ${unlocked ? '' : 'grayscale'}`}>
                    {ach.icon}
                  </div>
                  <div className="text-base font-semibold text-gray-800">{ach.label}</div>
                  <div className="text-base text-gray-400">{ach.desc}</div>

                  {unlocked && (
                    <div className="text-base font-semibold text-amber-500 bg-amber-50 rounded-full px-2.5 py-0.5 border border-amber-200">
                      ✓ Unlocked
                    </div>
                  )}

                  <div className="w-full space-y-1">
                    <div className="flex justify-between text-base text-gray-300">
                      <span>{count}</span><span>{ach.threshold}</span>
                    </div>
                    <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${pct * 100}%`,
                          background: unlocked
                            ? 'linear-gradient(90deg, #2F5A8C, #12345C)'
                            : '#BBCEE4',
                        }} />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
