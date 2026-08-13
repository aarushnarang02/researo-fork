import { useState, useEffect } from 'react';
import { MessageCircle, Sparkles, Send, Users } from 'lucide-react';
import { V3Theme } from './V3Theme';
import { API_URL } from '../../constants';
import socketService from '../../lib/socket';

interface V3NetworkNodesProps {
  currentUser: any;
  theme: V3Theme;
  onOpenChat?: (user: any) => void;
}

interface Connection {
  id: string;
  name?: string;
  fullName?: string;
  companyName?: string;
  role: 'student' | 'professor' | 'business';
  photoUrl?: string;
  imageUrl?: string;
  profileImageUrl?: string;
  isOnline?: boolean;
}

const SECTION_LABELS: Record<string, string> = {
  student: 'RESEARCH STUDENTS',
  professor: 'FACULTY PEERS',
  business: 'INDUSTRY PARTNERS',
};

const STATUS_TEXT: Record<string, string[]> = {
  student: ['Working on Thesis', 'Simulations Running...', 'In Lab', 'Reviewing Papers', 'Data Analysis'],
  professor: ['Offline', 'In a Meeting', 'Office Hours', 'Peer Review', 'Lecture Prep'],
  business: ['Available', 'In a Call', 'Reviewing Proposals', 'Busy'],
};

function getStatusText(role: string, index: number, isOnline: boolean) {
  if (!isOnline && role === 'professor') return 'Offline';
  const arr = STATUS_TEXT[role] || STATUS_TEXT['student'];
  return arr[index % arr.length];
}

const MOCK_PILOT_SUGGESTION = "I can draft a summary of the synaptic plasticity paper for your lecture tomorrow.";

const V3NetworkNodes = ({ currentUser, theme, onOpenChat }: V3NetworkNodesProps) => {
  const [connections, setConnections] = useState<{ student: Connection[]; professor: Connection[]; business: Connection[] }>({
    student: [],
    professor: [],
    business: [],
  });
  const [onlineUsers, setOnlineUsers] = useState<Record<string, { isOnline: boolean }>>({});
  const [pingText, setPingText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchConnections();

    // Sync with socket online status
    const current = socketService.getOnlineUsers?.() || {};
    setOnlineUsers(current);

    const handleOnlineUpdate = (users: Record<string, { isOnline: boolean }>) => {
      setOnlineUsers(users);
    };

    socketService.on('onlineUsersUpdate', handleOnlineUpdate);
    return () => socketService.off('onlineUsersUpdate', handleOnlineUpdate);
  }, []);

  const fetchConnections = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const res = await fetch(`${API_URL}/connections`, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });

      if (res.ok) {
        const data = await res.json();
        const { students = [], professors = [], businesses = [] } = data.connections || {};
        setConnections({
          student: students.slice(0, 4).map((u: any) => ({ ...u, role: 'student' })),
          professor: professors.slice(0, 4).map((u: any) => ({ ...u, role: 'professor' })),
          business: businesses.slice(0, 2).map((u: any) => ({ ...u, role: 'business' })),
        });
      }
    } catch { /* silent */ } finally {
      setLoading(false);
    }
  };

  const getUserName = (u: Connection) => u.fullName || u.name || u.companyName || 'Unknown';
  const getUserAvatar = (u: Connection) => u.photoUrl || u.imageUrl || u.profileImageUrl;
  const isOnline = (id: string) => onlineUsers[id]?.isOnline || false;

  const allSections = Object.entries(connections).filter(([, users]) => users.length > 0);

  const renderSection = (role: string, users: Connection[]) => (
    <div key={role} style={{ marginBottom: '20px' }}>
      <p style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', color: theme.textMuted, marginBottom: '10px', textTransform: 'uppercase' }}>
        {SECTION_LABELS[role]}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {users.map((user, i) => {
          const online = isOnline(user.id);
          const statusText = getStatusText(role, i, online);
          const avatar = getUserAvatar(user);
          const name = getUserName(user);

          return (
            <div
              key={user.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 10px',
                borderRadius: '12px',
                transition: 'background 0.15s',
                cursor: 'default',
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.background = theme.borderLight; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}
            >
              {/* Avatar */}
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', overflow: 'hidden', border: `1.5px solid ${theme.border}` }}>
                  {avatar ? (
                    <img src={avatar} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg,#2F5A8C,#0284C7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '13px' }}>
                      {name[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
                {/* Online dot */}
                <div style={{
                  position: 'absolute',
                  bottom: '0',
                  right: '0',
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  background: online ? '#12B76A' : theme.textMuted,
                  border: `2px solid ${theme.sidebar}`,
                }} />
              </div>

              {/* Name + status */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '13px', fontWeight: 600, color: theme.textPrimary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {name}
                </div>
                <div style={{ fontSize: '11px', color: theme.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {statusText}
                </div>
              </div>

              {/* Message button */}
              <button
                onClick={() => onOpenChat && onOpenChat(user)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: theme.textMuted, padding: '4px', display: 'flex', borderRadius: '8px', transition: 'all 0.15s', flexShrink: 0 }}
                title={`Message ${name}`}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = theme.accentText; (e.currentTarget as HTMLButtonElement).style.background = theme.accentLight; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = theme.textMuted; (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
              >
                <MessageCircle size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <aside
      style={{
        position: 'fixed',
        right: 0,
        top: 0,
        height: '100vh',
        width: '280px',
        background: theme.sidebar,
        borderLeft: `1px solid ${theme.border}`,
        display: 'flex',
        flexDirection: 'column',
        zIndex: 40,
        transition: 'background 0.3s',
      }}
    >
      {/* Header */}
      <div style={{ padding: '20px 18px 14px', borderBottom: `1px solid ${theme.borderLight}`, flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '14px', fontWeight: 700, color: theme.textPrimary }}>Network Nodes</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#12B76A', boxShadow: '0 0 6px #12B76A' }} />
            <span style={{ fontSize: '10px', fontWeight: 700, color: '#12B76A', letterSpacing: '0.05em' }}>LIVE</span>
          </div>
        </div>
      </div>

      {/* Connections list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '14px 10px 0', scrollbarWidth: 'thin' }}>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '4px' }}>
            {[1, 2, 3].map((i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: theme.borderLight }} />
                <div style={{ flex: 1 }}>
                  <div style={{ height: '12px', background: theme.borderLight, borderRadius: '6px', marginBottom: '6px', width: '70%' }} />
                  <div style={{ height: '10px', background: theme.borderLight, borderRadius: '6px', width: '50%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : allSections.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 16px', color: theme.textMuted }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px', opacity: 0.4 }}>
              <Users size={32} />
            </div>
            <p style={{ fontSize: '13px', margin: 0 }}>No connections yet</p>
            <p style={{ fontSize: '11px', marginTop: '4px' }}>Connect with researchers to see them here</p>
          </div>
        ) : (
          allSections.map(([role, users]) => renderSection(role, users))
        )}
      </div>

      {/* Academic Pilot Card */}
      <div style={{ padding: '12px 14px', borderTop: `1px solid ${theme.borderLight}`, flexShrink: 0 }}>
        <div
          style={{
            background: theme.accentLight,
            border: `1px solid ${theme.border}`,
            borderRadius: '14px',
            padding: '12px 14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
            <Sparkles size={13} color={theme.accentText} />
            <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', color: theme.accentText, textTransform: 'uppercase' }}>
              Academic Pilot
            </span>
          </div>
          <p style={{ margin: '0 0 10px', fontSize: '12px', color: theme.textSecondary, lineHeight: 1.5, fontStyle: 'italic' }}>
            "{MOCK_PILOT_SUGGESTION}"
          </p>
          <button
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: theme.accentText,
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              padding: 0,
              fontFamily: 'inherit',
            }}
          >
            Draft Summary →
          </button>
        </div>
      </div>

      {/* Ping Input */}
      <div style={{ padding: '10px 14px 14px', flexShrink: 0 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: theme.inputBg,
            border: `1px solid ${theme.border}`,
            borderRadius: '12px',
            padding: '8px 12px',
          }}
        >
          <input
            type="text"
            placeholder="Send a quick ping..."
            value={pingText}
            onChange={(e) => setPingText(e.target.value)}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: '12.5px',
              color: theme.textPrimary,
              fontFamily: 'inherit',
            }}
          />
          <button
            style={{
              background: pingText.trim() ? theme.accent : 'transparent',
              border: 'none',
              cursor: pingText.trim() ? 'pointer' : 'default',
              color: pingText.trim() ? 'white' : theme.textMuted,
              display: 'flex',
              padding: '4px',
              borderRadius: '8px',
              transition: 'all 0.15s',
              flexShrink: 0,
            }}
          >
            <Send size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default V3NetworkNodes;
