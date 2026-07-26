import { useState, useEffect } from 'react';
import { MessageSquare, Plus, Radio } from 'lucide-react';
import { API_URL } from '../../constants';

interface V2RightSidebarProps {
  isDark: boolean;
  currentUser: any;
  onNavigateToDiscover?: () => void;
}

const V2RightSidebar = ({ isDark, currentUser, onNavigateToDiscover }: V2RightSidebarProps) => {
  const [connections, setConnections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) fetchConnections();
  }, [currentUser]);

  const fetchConnections = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const res = await fetch(`${API_URL}/connections`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        const data = await res.json();
        const professors = (data.connections?.professors || []).map((p: any) => ({ ...p, role: 'professor' }));
        const businesses = (data.connections?.businesses || []).map((b: any) => ({ ...b, role: 'business' }));
        const students = (data.connections?.students || []).map((s: any) => ({ ...s, role: 'student' }));
        setConnections([...professors, ...businesses, ...students].slice(0, 8));
      }
    } catch {}
    setLoading(false);
  };

  const peers = connections.filter(c => c.role === 'professor' || c.role === 'business');
  const mentees = connections.filter(c => c.role === 'student');

  const getName = (c: any) => c.fullName || c.name || c.companyName || 'User';
  const getAvatar = (c: any) => c.photoUrl || c.imageUrl || c.profileImageUrl;
  const getSubtitle = (c: any) => {
    if (c.role === 'professor') return c.department || c.university || 'Professor';
    if (c.role === 'student') return c.university || 'Graduate Student';
    return c.industry || 'Business';
  };

  // Theme tokens
  const bg = isDark ? 'bg-[#0d1117] border-white/[0.07]' : 'bg-white border-gray-200';
  const textPrimary = isDark ? 'text-white' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-500';
  const textMuted = isDark ? 'text-gray-600' : 'text-gray-400';
  const sectionLabel = isDark ? 'text-gray-600' : 'text-gray-400';
  const hoverBg = isDark ? 'hover:bg-white/[0.04]' : 'hover:bg-gray-50';
  const iconBtn = isDark
    ? 'text-gray-600 hover:text-gray-300 hover:bg-white/[0.06]'
    : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100';
  const plusBtn = isDark
    ? 'bg-white/[0.06] hover:bg-white/[0.1] text-gray-400'
    : 'bg-gray-100 hover:bg-gray-200 text-gray-500';
  const notifCard = isDark
    ? 'bg-[#161b2e] border-white/[0.07]'
    : 'bg-violet-50 border-violet-100';
  const skeletonBg = isDark ? 'bg-white/[0.08]' : 'bg-gray-200';
  const avatarRingColor = isDark ? 'border-[#0d1117]' : 'border-white';

  const UserRow = ({ person, showBadge = false }: { person: any; showBadge?: boolean }) => (
    <div className={`flex items-center gap-3 px-2 py-2 rounded-xl ${hoverBg} transition-colors cursor-pointer`}>
      <div className="relative flex-shrink-0">
        <div className="w-9 h-9 rounded-full overflow-hidden bg-violet-600/20 flex items-center justify-center">
          {getAvatar(person) ? (
            <img src={getAvatar(person)} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="text-sm font-semibold text-violet-400">{getName(person)[0]?.toUpperCase()}</span>
          )}
        </div>
        {/* online dot */}
        <span
          className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 ${avatarRingColor} bg-gray-400`}
        />
      </div>

      <div className="flex-1 min-w-0">
        <div className={`text-sm font-medium truncate ${textPrimary}`}>{getName(person)}</div>
        <div className={`text-xs truncate ${textSecondary}`}>{getSubtitle(person)}</div>
      </div>

      <div className="relative flex-shrink-0">
        <button className={`p-1.5 rounded-lg transition-colors ${iconBtn}`}>
          <MessageSquare className="h-3.5 w-3.5" />
        </button>
        {showBadge && (
          <span className="absolute -top-1 -right-1 bg-violet-600 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">2</span>
        )}
      </div>
    </div>
  );

  const SkeletonRow = () => (
    <div className="flex items-center gap-3 px-2 py-2 animate-pulse">
      <div className={`w-9 h-9 rounded-full ${skeletonBg} flex-shrink-0`} />
      <div className="flex-1 space-y-1.5">
        <div className={`h-3 rounded-md ${skeletonBg} w-3/4`} />
        <div className={`h-2.5 rounded-md ${skeletonBg} w-1/2`} />
      </div>
    </div>
  );

  return (
    <div className={`fixed right-0 top-0 h-screen w-[280px] ${bg} border-l flex flex-col`}>
      {/* Header */}
      <div className="h-16 px-5 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-bold tracking-widest uppercase ${sectionLabel}`}>
            Network Nodes
          </span>
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] text-emerald-400 font-semibold tracking-wider uppercase">Live</span>
          </div>
        </div>
        <button
          onClick={onNavigateToDiscover}
          title="Discover people"
          className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${plusBtn}`}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Connections list */}
      <div className="flex-1 overflow-y-auto px-3 pb-4">
        {loading ? (
          <div className="space-y-1 pt-2">
            {[1, 2, 3, 4, 5].map(i => <SkeletonRow key={i} />)}
          </div>
        ) : (
          <>
            {/* Faculty Peers */}
            <div className="mb-4">
              <div className={`text-[10px] font-bold tracking-widest uppercase px-2 mb-1.5 ${sectionLabel}`}>
                Faculty Peers
              </div>
              {peers.length > 0 ? (
                <div className="space-y-0.5">
                  {peers.slice(0, 3).map(p => <UserRow key={p.id} person={p} />)}
                </div>
              ) : (
                <p className={`text-xs px-2 py-2 ${textMuted}`}>No faculty connections yet</p>
              )}
            </div>

            {/* Mentees & Students */}
            <div className="mb-4">
              <div className={`text-[10px] font-bold tracking-widest uppercase px-2 mb-1.5 ${sectionLabel}`}>
                Mentees &amp; Students
              </div>
              {mentees.length > 0 ? (
                <div className="space-y-0.5">
                  {mentees.slice(0, 3).map((p, i) => <UserRow key={p.id} person={p} showBadge={i === 1} />)}
                </div>
              ) : (
                <p className={`text-xs px-2 py-2 ${textMuted}`}>No student connections yet</p>
              )}
            </div>

            {connections.length === 0 && (
              <div className="text-center py-8">
                <p className={`text-sm ${textSecondary}`}>No connections yet</p>
                <button
                  onClick={onNavigateToDiscover}
                  className="mt-3 text-xs text-violet-500 hover:text-violet-400 font-medium transition-colors"
                >
                  Discover people →
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Upcoming event card */}
      <div className="px-4 pb-5 flex-shrink-0">
        <div className={`${notifCard} border rounded-2xl p-4`}>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-violet-600/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <Radio className="h-4 w-4 text-violet-400" />
            </div>
            <div>
              <div className={`text-sm font-semibold ${textPrimary}`}>Joint Lecture</div>
              <div className={`text-xs mt-0.5 ${textSecondary}`}>Starting in 12 minutes</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default V2RightSidebar;
