import { useState } from 'react';
import { Heart, MessageCircle, Share2, Bookmark, Calendar, FlaskConical, Sparkles, X, TrendingUp } from 'lucide-react';
import { V3Theme } from './V3Theme';

interface V3HomeTabProps {
  currentUser: any;
  theme: V3Theme;
}

const MOCK_INSIGHT = {
  paperTitle: 'Non-Euclidean Tensor Networks',
  citationCount: 4,
  trend: 'Quantum Topology',
  message: 'Your paper on',
  suffix: 'has been cited in 4 new studies today. Analysis suggests a high correlation with emerging trends in Quantum Topology.',
};

const MOCK_FEATURED = {
  image: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&h=400&fit=crop',
  badge: 'TRENDING PUBLICATION',
  title: 'The Architecture of Synaptic Plasticity',
  author: 'Dr. Elena Volkov',
  authorRole: 'Cognitive Science Dept.',
  authorAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=60&h=60&fit=crop&crop=face',
  excerpt: 'A new meta-analysis of over 2,000 synaptic pathways reveals a fractal-like organization that prioritizes energy efficiency over signal speed...',
  likes: '1.2k',
  comments: 342,
};

const MOCK_CARDS = [
  {
    type: 'LAB REPORT',
    icon: FlaskConical,
    iconColor: '#2F5A8C',
    iconBg: '#EFF4FA',
    title: 'Graphene Superconductivity at 40K',
    excerpt: 'Preliminary data from the CERN cluster suggests a 15% increase in phase stability...',
    meta: 'Applied Physics Lab',
    metaColor: '#0284C7',
    action: null,
    accentBar: '#2F5A8C',
    timestamp: '2h ago',
  },
  {
    type: 'UPCOMING',
    icon: Calendar,
    iconColor: '#12345C',
    iconBg: '#EFF4FA',
    title: 'Global AI Ethics Summit',
    excerpt: 'Join Dr. Aris for a keynote presentation on algorithmic transparency next Tuesday.',
    meta: null,
    metaColor: null,
    action: 'Add to Calendar',
    accentBar: '#12345C',
    timestamp: '5h ago',
  },
];

const V3HomeTab = ({ currentUser, theme }: V3HomeTabProps) => {
  const [insightDismissed, setInsightDismissed] = useState(false);
  const [featuredLiked, setFeaturedLiked] = useState(false);
  const [featuredSaved, setFeaturedSaved] = useState(false);

  const getUserDisplayName = () => {
    const full = currentUser?.fullName || currentUser?.name || currentUser?.companyName || 'Researcher';
    return full.split(' ')[0]; // first name only
  };

  const cardStyle = {
    background: theme.card,
    border: `1px solid ${theme.border}`,
    borderRadius: '20px',
    boxShadow: theme.shadow,
    overflow: 'hidden' as const,
    transition: 'transform 0.18s, box-shadow 0.18s',
  };

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Welcome Heading */}
      <div style={{ paddingTop: '8px' }}>
        <h1 style={{ fontSize: '36px', fontWeight: 800, color: theme.textPrimary, letterSpacing: '-0.03em', lineHeight: 1.15, margin: 0 }}>
          Welcome back,{' '}
          <span style={{ color: theme.accentText }}>{getUserDisplayName()}</span>
        </h1>
      </div>

      {/* AI Research Insight */}
      {!insightDismissed && (
        <div
          style={{
            ...cardStyle,
            padding: '20px',
            display: 'flex',
            gap: '16px',
            alignItems: 'flex-start',
            borderLeft: `4px solid ${theme.accent}`,
          }}
        >
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: theme.accentLight,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Sparkles size={18} color={theme.accent} />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ margin: '0 0 6px', fontSize: '14px', fontWeight: 700, color: theme.textPrimary }}>
              AI Research Insight
            </p>
            <p style={{ margin: '0 0 14px', fontSize: '13.5px', color: theme.textSecondary, lineHeight: 1.55 }}>
              {MOCK_INSIGHT.message}{' '}
              <span style={{ color: theme.accentText, fontWeight: 600, textDecoration: 'underline', textDecorationStyle: 'dotted', cursor: 'pointer' }}>
                "{MOCK_INSIGHT.paperTitle}"
              </span>{' '}
              {MOCK_INSIGHT.suffix}
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                style={{
                  background: theme.accent,
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '8px 18px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  transition: 'opacity 0.15s',
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '0.88'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '1'; }}
              >
                Explore Citations
              </button>
              <button
                onClick={() => setInsightDismissed(true)}
                style={{
                  background: 'transparent',
                  color: theme.textSecondary,
                  border: `1px solid ${theme.border}`,
                  borderRadius: '10px',
                  padding: '8px 18px',
                  fontSize: '13px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = theme.accent; (e.currentTarget as HTMLButtonElement).style.color = theme.accentText; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = theme.border; (e.currentTarget as HTMLButtonElement).style.color = theme.textSecondary; }}
              >
                Dismiss
              </button>
            </div>
          </div>
          <button
            onClick={() => setInsightDismissed(true)}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: theme.textMuted, padding: '2px', display: 'flex', flexShrink: 0 }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Featured Publication Card */}
      <div style={cardStyle}>
        {/* Image */}
        <div style={{ position: 'relative', height: '240px', overflow: 'hidden' }}>
          <img
            src={MOCK_FEATURED.image}
            alt={MOCK_FEATURED.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
              const parent = (e.target as HTMLImageElement).parentElement;
              if (parent) parent.style.background = 'linear-gradient(135deg,#0D1B2A,#12345C)';
            }}
          />
          {/* Gradient overlay */}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10,5,30,0.85) 0%, transparent 60%)' }} />
          {/* Badge */}
          <div style={{ position: 'absolute', bottom: '16px', left: '16px' }}>
            <span style={{ background: theme.cyan, color: 'white', fontSize: '10px', fontWeight: 700, letterSpacing: '0.08em', padding: '4px 10px', borderRadius: '20px', textTransform: 'uppercase' }}>
              {MOCK_FEATURED.badge}
            </span>
          </div>
          {/* Title over image */}
          <h2 style={{ position: 'absolute', bottom: '0', left: '16px', right: '16px', margin: 0, fontSize: '20px', fontWeight: 800, color: 'white', lineHeight: 1.25, paddingBottom: '20px' }}>
            {MOCK_FEATURED.title}
          </h2>
        </div>

        {/* Content below image */}
        <div style={{ padding: '16px 20px 20px' }}>
          {/* Author row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', overflow: 'hidden', border: `2px solid ${theme.border}` }}>
                <img src={MOCK_FEATURED.authorAvatar} alt={MOCK_FEATURED.author} style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => {
                    const el = e.target as HTMLImageElement;
                    el.style.display = 'none';
                    const p = el.parentElement;
                    if (p) { p.style.background = 'linear-gradient(135deg,#2F5A8C,#0284C7)'; p.innerHTML = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-size:12px">E</div>`; }
                  }}
                />
              </div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: theme.textPrimary }}>{MOCK_FEATURED.author}</div>
                <div style={{ fontSize: '11px', color: theme.textMuted }}>{MOCK_FEATURED.authorRole}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setFeaturedSaved(!featuredSaved)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: featuredSaved ? theme.accent : theme.textMuted, padding: '4px', display: 'flex' }}
              >
                <Bookmark size={18} fill={featuredSaved ? theme.accent : 'none'} />
              </button>
              <button style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: theme.textMuted, padding: '4px', display: 'flex' }}>
                <Share2 size={18} />
              </button>
            </div>
          </div>

          {/* Excerpt */}
          <p style={{ fontSize: '13.5px', color: theme.textSecondary, lineHeight: 1.6, margin: '0 0 14px' }}>
            {MOCK_FEATURED.excerpt}
          </p>

          {/* Stats */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            <button
              onClick={() => setFeaturedLiked(!featuredLiked)}
              style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'transparent', border: 'none', cursor: 'pointer', color: featuredLiked ? '#2F5A8C' : theme.textMuted, fontSize: '13px', fontWeight: 500, padding: 0, fontFamily: 'inherit' }}
            >
              <Heart size={16} fill={featuredLiked ? '#2F5A8C' : 'none'} />
              {MOCK_FEATURED.likes}
            </button>
            <button style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'transparent', border: 'none', cursor: 'pointer', color: theme.textMuted, fontSize: '13px', fontWeight: 500, padding: 0, fontFamily: 'inherit' }}>
              <MessageCircle size={16} />
              {MOCK_FEATURED.comments}
            </button>
            <button style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'transparent', border: 'none', cursor: 'pointer', color: theme.accentText, fontSize: '13px', fontWeight: 600, padding: 0, fontFamily: 'inherit' }}>
              <TrendingUp size={15} />
              Read Full Paper
            </button>
          </div>
        </div>
      </div>

      {/* Bottom 2-col Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', paddingBottom: '24px' }}>
        {MOCK_CARDS.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              style={{
                ...cardStyle,
                padding: '18px',
                borderTop: `3px solid ${card.accentBar}`,
                position: 'relative',
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.transform = 'translateY(-2px)';
                el.style.boxShadow = '0 6px 20px rgba(0,0,0,0.1)';
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.transform = 'translateY(0)';
                el.style.boxShadow = theme.shadow;
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: card.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={17} color={card.iconColor} />
                </div>
                <span style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.08em', color: card.iconColor, background: card.iconBg, padding: '3px 8px', borderRadius: '20px', textTransform: 'uppercase' }}>
                  {card.type}
                </span>
              </div>
              <h3 style={{ margin: '0 0 6px', fontSize: '14px', fontWeight: 700, color: theme.textPrimary, lineHeight: 1.3 }}>
                {card.title}
              </h3>
              <p style={{ margin: '0 0 12px', fontSize: '12px', color: theme.textSecondary, lineHeight: 1.5 }}>
                {card.excerpt}
              </p>
              {card.meta && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: card.metaColor || theme.accent, flexShrink: 0 }} />
                  <span style={{ fontSize: '11px', color: theme.textSecondary }}>{card.meta}</span>
                </div>
              )}
              {card.action && (
                <button
                  style={{
                    width: '100%',
                    background: 'transparent',
                    border: `1.5px solid ${card.accentBar}`,
                    borderRadius: '10px',
                    padding: '8px',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: card.iconColor,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = card.iconBg; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
                >
                  {card.action}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default V3HomeTab;
