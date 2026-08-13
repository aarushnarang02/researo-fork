import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home,
  Users,
  Briefcase,
  MessageSquare,
  Bell,
  Bookmark,
  LogOut,
  BarChart3,
} from 'lucide-react';
import { V3Theme } from './V3Theme';
import { API_URL } from '../../constants';
import logoSvg from '../../../static/logo.svg?url';

interface V3SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  currentUser: any;
  theme: V3Theme;
  isDark: boolean;
  notificationCount?: number;
}

const menuItems = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'network', label: 'Network', icon: Users },
  { id: 'projects', label: 'Projects', icon: Briefcase },
  { id: 'discussions', label: 'Discuss', icon: MessageSquare },
  { id: 'notifications', label: 'Alerts', icon: Bell },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'saved', label: 'Saved', icon: Bookmark },
];

const V3Sidebar = ({ activeTab, onTabChange, currentUser, theme, isDark, notificationCount = 0 }: V3SidebarProps) => {
  const navigate = useNavigate();

  const getUserAvatar = () =>
    currentUser?.photoUrl || currentUser?.imageUrl || currentUser?.profileImageUrl;

  const getUserDisplayName = () =>
    currentUser?.fullName || currentUser?.name || currentUser?.companyName || 'User';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('fullName');
    localStorage.removeItem('companyName');
    navigate('/login');
  };

  return (
    <aside
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        height: '100vh',
        width: '80px',
        background: theme.sidebar,
        borderRight: `1px solid ${theme.border}`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '20px 0 16px',
        zIndex: 50,
        transition: 'background 0.3s',
      }}
    >
      {/* Logo */}
      <div style={{ marginBottom: '28px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
        <img
          src={logoSvg}
          alt="Researo"
          style={{ width: '44px', height: '44px', objectFit: 'contain', mixBlendMode: isDark ? 'screen' : 'multiply' }}
        />
        <span style={{ fontSize: '8px', fontWeight: 700, color: theme.accent, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          RESEARO
        </span>
      </div>

      {/* Nav Items */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', width: '100%', padding: '0 8px' }}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const hasBadge = item.id === 'notifications' && notificationCount > 0;

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              title={item.label}
              style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '3px',
                padding: '10px 4px',
                borderRadius: '12px',
                background: isActive ? theme.accentLight : 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: isActive ? theme.accentText : theme.textMuted,
                width: '100%',
                transition: 'all 0.18s ease',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLButtonElement).style.background = theme.borderLight;
                  (e.currentTarget as HTMLButtonElement).style.color = theme.textSecondary;
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                  (e.currentTarget as HTMLButtonElement).style.color = theme.textMuted;
                }
              }}
            >
              <div style={{ position: 'relative' }}>
                <Icon size={18} strokeWidth={isActive ? 2.2 : 1.8} />
                {hasBadge && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-4px',
                      right: '-5px',
                      background: theme.accent,
                      color: 'white',
                      fontSize: '9px',
                      fontWeight: 700,
                      borderRadius: '9999px',
                      padding: '0 4px',
                      minWidth: '14px',
                      textAlign: 'center',
                      lineHeight: '14px',
                    }}
                  >
                    {notificationCount > 9 ? '9+' : notificationCount}
                  </span>
                )}
              </div>
              <span style={{ fontSize: '9px', fontWeight: isActive ? 600 : 400, letterSpacing: '0.01em' }}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Bottom: Avatar + Logout */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', paddingTop: '12px', borderTop: `1px solid ${theme.borderLight}`, width: '100%', paddingLeft: '8px', paddingRight: '8px' }}>
        <div
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            overflow: 'hidden',
            border: `2px solid ${theme.accent}`,
            cursor: 'pointer',
            flexShrink: 0,
          }}
          onClick={() => onTabChange('profile')}
          title="View Profile"
        >
          {getUserAvatar() ? (
            <img src={getUserAvatar()} alt={getUserDisplayName()} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, #2F5A8C, #0284C7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '14px' }}>
              {getUserDisplayName()[0]?.toUpperCase()}
            </div>
          )}
        </div>
        <button
          onClick={handleLogout}
          title="Log out"
          style={{
            background: 'transparent',
            border: 'none',
            color: theme.textMuted,
            cursor: 'pointer',
            padding: '6px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.18s',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = '#2F5A8C'; (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.1)'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = theme.textMuted; (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
        >
          <LogOut size={15} />
        </button>
      </div>
    </aside>
  );
};

export default V3Sidebar;
