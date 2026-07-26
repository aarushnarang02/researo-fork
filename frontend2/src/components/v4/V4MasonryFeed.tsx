import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Heart,
  MessageCircle,
  Clock,
  MessageSquare,
  User,
  GraduationCap,
  Building2,
  Calendar,
  DollarSign,
  ExternalLink,
  Play,
} from 'lucide-react';
import { API_URL } from '../../constants';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Author {
  id: string;
  name: string;
  avatar?: string;
  subtitle: string;
}

interface Post {
  id: string;
  content: string;
  mediaUrls: string[];
  mediaType?: string;
  linkUrl?: string;
  linkPreview?: { type: string; videoId?: string; thumbnail?: string };
  authorType: string;
  author?: Author;
  likes: number;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
}

interface Project {
  id: string;
  topic?: string;
  content?: string;
  techDescription?: string;
  type?: string;
  category?: string;
  status: string;
  tags?: string[];
  duration?: string;
  deadline?: string;
  isFunded?: boolean;
  allowedApplicantTypes?: ('STUDENT' | 'PROFESSOR' | 'BUSINESS')[];
  createdAt: string;
  professor?: { id: string; fullName: string; photoUrl?: string; university?: string; department?: string };
  business?: { id: string; companyName: string; profileImageUrl?: string; industry?: string };
  student?: { id: string; fullName: string; imageUrl?: string; university?: string };
}

interface Discussion {
  id: string;
  title: string;
  content: string;
  authorType: string;
  author?: Author;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
}

type CardItem =
  | (Post & { itemType: 'post' })
  | (Project & { itemType: 'project' })
  | (Discussion & { itemType: 'discussion' });

// ─── Constants ────────────────────────────────────────────────────────────────

const CARD_SHADOW = 'rgba(19,19,22,0.7) 0px 1px 5px -4px, rgba(34,42,53,0.08) 0px 0px 0px 1px, rgba(34,42,53,0.05) 0px 4px 8px 0px';
const CARD_SHADOW_HOVER = 'rgba(19,19,22,0.9) 0px 2px 12px -4px, rgba(34,42,53,0.14) 0px 0px 0px 1px, rgba(34,42,53,0.10) 0px 12px 24px 0px';
const PAGE_SIZE = 18;
const COL_WIDTH = 380; // px — CSS will auto-fit as many columns as possible

const ACCENT = {
  post:       { bg: '#eff6ff', border: '#3b82f6', text: '#1d4ed8', label: 'Post',       icon: '#3b82f6' },
  project:    { bg: '#fffbeb', border: '#f59e0b', text: '#b45309', label: 'Project',    icon: '#f59e0b' },
  discussion: { bg: '#f5f3ff', border: '#7c3aed', text: '#5b21b6', label: 'Discussion', icon: '#7c3aed' },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  const mo = Math.floor(d / 30);
  if (mo < 12) return `${mo}mo ago`;
  return `${Math.floor(mo / 12)}y ago`;
}

function truncate(text: string, max: number): string {
  if (!text) return '';
  return text.length > max ? text.slice(0, max).trimEnd() + '…' : text;
}

function AuthorAvatar({ avatar, type, bg, color }: { avatar?: string; type: string; bg: string; color: string }) {
  const Icon = type?.toLowerCase() === 'professor' ? GraduationCap
    : type?.toLowerCase() === 'business' ? Building2
    : User;
  return avatar ? (
    <img src={avatar} alt="" className="w-11 h-11 rounded-full object-cover flex-shrink-0 border border-gray-100" />
  ) : (
    <div className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0"
      style={{ background: bg, color }}>
      <Icon className="w-5 h-5" />
    </div>
  );
}

function CategoryBadge({ label, bg, text, border }: { label: string; bg: string; text: string; border: string }) {
  return (
    <span className="text-[12px] font-semibold px-2.5 py-1 rounded-full"
      style={{ background: bg, color: text, border: `1px solid ${border}30` }}>
      {label}
    </span>
  );
}

function ApplicantBadge({ type }: { type: string }) {
  const config: Record<string, { label: string; color: string }> = {
    STUDENT:   { label: 'Students',   color: '#3b82f6' },
    PROFESSOR: { label: 'Professors', color: '#7c3aed' },
    BUSINESS:  { label: 'Businesses', color: '#f59e0b' },
  };
  const c = config[type] || { label: type, color: '#6b7280' };
  return (
    <span style={{ background: `${c.color}18`, color: c.color, border: `1px solid ${c.color}30` }}
      className="text-[12px] font-medium px-2.5 py-0.5 rounded-full">
      {c.label}
    </span>
  );
}

// Shared card header: avatar + name + subtitle + badge + time
function CardHeader({
  avatar, name, subtitle, authorType, badge, bg, accentColor, createdAt,
}: {
  avatar?: string; name: string; subtitle: string; authorType: string;
  badge: React.ReactNode; bg: string; accentColor: string; createdAt: string;
}) {
  return (
    <div className="flex items-start justify-between mb-4">
      <div className="flex items-center gap-3 min-w-0">
        <AuthorAvatar avatar={avatar} type={authorType} bg={bg} color={accentColor} />
        <div className="min-w-0">
          <p className="text-[15px] font-semibold text-[#242424] truncate leading-tight">{name}</p>
          <p className="text-[13px] text-[#898989] truncate leading-tight mt-0.5">{subtitle}</p>
        </div>
      </div>
      <div className="flex flex-col items-end gap-1.5 flex-shrink-0 ml-3">
        {badge}
        <span className="text-[12px] text-[#898989]">{relativeTime(createdAt)}</span>
      </div>
    </div>
  );
}

// Shared card footer: stat pills
function CardFooter({ likes, comments }: { likes: number; comments: number }) {
  return (
    <div className="flex items-center gap-5 pt-3 border-t border-gray-100 mt-1">
      <span className="flex items-center gap-1.5 text-[13px] text-[#898989]">
        <Heart className="w-4 h-4" />
        {likes}
      </span>
      <span className="flex items-center gap-1.5 text-[13px] text-[#898989]">
        <MessageCircle className="w-4 h-4" />
        {comments}
      </span>
    </div>
  );
}

// ─── Card: Post ───────────────────────────────────────────────────────────────

function PostCard({ item }: { item: Post & { itemType: 'post' } }) {
  const acc = ACCENT.post;
  const hasImage = item.mediaUrls?.length > 0 && (!item.mediaType || item.mediaType === 'image');
  const hasVideo = item.mediaUrls?.length > 0 && item.mediaType === 'video';
  const hasYoutube = item.linkPreview?.type === 'youtube';

  return (
    <div
      className="bg-white rounded-2xl mb-6 overflow-hidden transition-all duration-200 cursor-default"
      style={{ boxShadow: CARD_SHADOW, breakInside: 'avoid' }}
      onMouseEnter={e => (e.currentTarget.style.boxShadow = CARD_SHADOW_HOVER)}
      onMouseLeave={e => (e.currentTarget.style.boxShadow = CARD_SHADOW)}
    >
      <div className="h-1 w-full" style={{ background: acc.border }} />
      <div className="p-5">
        <CardHeader
          avatar={item.author?.avatar}
          name={item.author?.name || 'Unknown'}
          subtitle={item.author?.subtitle || item.authorType}
          authorType={item.authorType}
          badge={<CategoryBadge label="Post" bg={acc.bg} text={acc.text} border={acc.border} />}
          bg={acc.bg}
          accentColor={acc.border}
          createdAt={item.createdAt}
        />

        <p className="text-[15px] text-[#444] leading-relaxed mb-4 font-inter">
          {truncate(item.content, 300)}
        </p>

        {/* Media */}
        {hasImage && (
          <div className="rounded-xl overflow-hidden mb-4 bg-gray-50 relative" style={{ maxHeight: 260 }}>
            <img src={item.mediaUrls[0]} alt="" className="w-full object-cover" style={{ maxHeight: 260 }} />
            {item.mediaUrls.length > 1 && (
              <div className="absolute bottom-2 right-2 bg-black/60 text-white text-[12px] px-2 py-0.5 rounded-full">
                +{item.mediaUrls.length - 1}
              </div>
            )}
          </div>
        )}
        {hasVideo && (
          <div className="rounded-xl bg-gray-900 flex items-center justify-center mb-4 h-36">
            <Play className="w-10 h-10 text-white opacity-80" />
          </div>
        )}
        {hasYoutube && item.linkPreview?.thumbnail && (
          <div className="rounded-xl overflow-hidden mb-4 relative" style={{ maxHeight: 200 }}>
            <img src={item.linkPreview.thumbnail} alt="" className="w-full object-cover" style={{ maxHeight: 200 }} />
            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
              <div className="w-11 h-11 bg-red-600 rounded-full flex items-center justify-center shadow-lg">
                <Play className="w-5 h-5 text-white ml-0.5" />
              </div>
            </div>
          </div>
        )}
        {item.linkUrl && !hasYoutube && (
          <a href={item.linkUrl} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 text-[13px] mb-4 truncate hover:underline"
            style={{ color: acc.border }}
            onClick={e => e.stopPropagation()}>
            <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{item.linkUrl}</span>
          </a>
        )}

        <CardFooter likes={item.likesCount || item.likes || 0} comments={item.commentsCount || 0} />
      </div>
    </div>
  );
}

// ─── Card: Project ────────────────────────────────────────────────────────────

function ProjectCard({ item }: { item: Project & { itemType: 'project' } }) {
  const acc = ACCENT.project;

  const creator = item.professor
    ? { name: item.professor.fullName, sub: item.professor.university || item.professor.department || 'Professor', type: 'professor', avatar: item.professor.photoUrl }
    : item.business
    ? { name: item.business.companyName, sub: item.business.industry || 'Business', type: 'business', avatar: item.business.profileImageUrl }
    : item.student
    ? { name: item.student.fullName, sub: item.student.university || 'Student', type: 'student', avatar: item.student.imageUrl }
    : null;

  const tags = item.tags?.slice(0, 4) || [];
  const description = truncate(item.content || item.techDescription || '', 260);

  return (
    <div
      className="bg-white rounded-2xl mb-6 overflow-hidden transition-all duration-200"
      style={{ boxShadow: CARD_SHADOW, breakInside: 'avoid' }}
      onMouseEnter={e => (e.currentTarget.style.boxShadow = CARD_SHADOW_HOVER)}
      onMouseLeave={e => (e.currentTarget.style.boxShadow = CARD_SHADOW)}
    >
      <div className="h-1 w-full" style={{ background: acc.border }} />
      <div className="p-5">
        <CardHeader
          avatar={creator?.avatar}
          name={creator?.name || 'Unknown'}
          subtitle={creator?.sub || ''}
          authorType={creator?.type || 'professor'}
          badge={<CategoryBadge label="Project" bg={acc.bg} text={acc.text} border={acc.border} />}
          bg={acc.bg}
          accentColor={acc.border}
          createdAt={item.createdAt}
        />

        <h3 className="font-cal text-[18px] font-semibold text-[#242424] leading-snug mb-2">
          {truncate(item.topic || 'Untitled Project', 100)}
        </h3>

        {description && (
          <p className="text-[14px] text-[#898989] leading-relaxed mb-4 font-inter">
            {description}
          </p>
        )}

        {/* Meta row */}
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 mb-4 text-[13px] text-[#898989]">
          {item.duration && (
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {item.duration}
            </span>
          )}
          {item.deadline && (
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(item.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          )}
          {item.isFunded && (
            <span className="flex items-center gap-1.5 font-medium" style={{ color: '#16a34a' }}>
              <DollarSign className="w-3.5 h-3.5" />
              Funded
            </span>
          )}
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {tags.map(tag => (
              <span key={tag}
                className="text-[12px] px-2.5 py-0.5 rounded-full font-medium"
                style={{ background: acc.bg, color: acc.text, border: `1px solid ${acc.border}25` }}>
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Applicant types */}
        {item.allowedApplicantTypes && item.allowedApplicantTypes.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-gray-100">
            <span className="text-[13px] text-[#898989] mr-0.5">Open to:</span>
            {item.allowedApplicantTypes.map(t => <ApplicantBadge key={t} type={t} />)}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Card: Discussion ─────────────────────────────────────────────────────────

function DiscussionCard({ item }: { item: Discussion & { itemType: 'discussion' } }) {
  const acc = ACCENT.discussion;

  return (
    <div
      className="bg-white rounded-2xl mb-6 overflow-hidden transition-all duration-200"
      style={{ boxShadow: CARD_SHADOW, breakInside: 'avoid' }}
      onMouseEnter={e => (e.currentTarget.style.boxShadow = CARD_SHADOW_HOVER)}
      onMouseLeave={e => (e.currentTarget.style.boxShadow = CARD_SHADOW)}
    >
      <div className="h-1 w-full" style={{ background: acc.border }} />
      <div className="p-5">
        <CardHeader
          avatar={item.author?.avatar}
          name={item.author?.name || 'Unknown'}
          subtitle={item.author?.subtitle || item.authorType}
          authorType={item.authorType}
          badge={<CategoryBadge label="Discussion" bg={acc.bg} text={acc.text} border={acc.border} />}
          bg={acc.bg}
          accentColor={acc.border}
          createdAt={item.createdAt}
        />

        <h3 className="font-cal text-[18px] font-semibold text-[#242424] leading-snug mb-2.5">
          {truncate(item.title, 120)}
        </h3>

        <p className="text-[14px] text-[#898989] leading-relaxed mb-4 font-inter">
          {truncate(item.content, 260)}
        </p>

        <CardFooter likes={item.likesCount || 0} comments={item.commentsCount || 0} />
      </div>
    </div>
  );
}

// ─── Skeleton Card ────────────────────────────────────────────────────────────

function SkeletonCard({ height }: { height: number }) {
  return (
    <div className="bg-white rounded-2xl mb-6 overflow-hidden animate-pulse"
      style={{ boxShadow: CARD_SHADOW, breakInside: 'avoid', height }}>
      <div className="h-1 w-full bg-gray-200" />
      <div className="p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-gray-100" />
          <div className="flex-1 space-y-2">
            <div className="h-3 bg-gray-100 rounded w-2/5" />
            <div className="h-2.5 bg-gray-100 rounded w-1/3" />
          </div>
        </div>
        <div className="h-4 bg-gray-100 rounded w-4/5" />
        <div className="h-3 bg-gray-100 rounded w-full" />
        <div className="h-3 bg-gray-100 rounded w-3/4" />
        <div className="h-3 bg-gray-100 rounded w-1/2" />
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

interface V4MasonryFeedProps {
  currentUser: any;
}

const V4MasonryFeed: React.FC<V4MasonryFeedProps> = ({ currentUser }) => {
  const [allItems, setAllItems] = useState<CardItem[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [estColumns, setEstColumns] = useState(3);
  const containerRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Track container width to estimate column count for skeleton rows
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      const gap = 24;
      setEstColumns(Math.max(1, Math.floor((w + gap) / (COL_WIDTH + gap))));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const userRole = localStorage.getItem('userRole');
      if (!token) return;

      const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };

      const [postsRes, projectsRes, discussionsRes] = await Promise.allSettled([
        fetch(`${API_URL}/posts`, { headers }),
        fetch(`${API_URL}/project${userRole ? `?userRole=${userRole}` : ''}`, { headers }),
        fetch(`${API_URL}/posts/discussions?sortBy=recent&limit=200`, { headers }),
      ]);

      const combined: CardItem[] = [];

      if (postsRes.status === 'fulfilled' && postsRes.value.ok) {
        const posts: Post[] = await postsRes.value.json();
        posts.forEach(p => combined.push({ ...p, itemType: 'post' }));
      }
      if (projectsRes.status === 'fulfilled' && projectsRes.value.ok) {
        const projects: Project[] = await projectsRes.value.json();
        projects.forEach(p => combined.push({ ...p, itemType: 'project' }));
      }
      if (discussionsRes.status === 'fulfilled' && discussionsRes.value.ok) {
        const discussions: Discussion[] = await discussionsRes.value.json();
        discussions.forEach(d => combined.push({ ...d, itemType: 'discussion' }));
      }

      combined.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setAllItems(combined);
    } catch (err) {
      console.error('V4 feed fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = useCallback(() => {
    if (loadingMore || visibleCount >= allItems.length) return;
    setLoadingMore(true);
    setTimeout(() => {
      setVisibleCount(prev => Math.min(prev + PAGE_SIZE, allItems.length));
      setLoadingMore(false);
    }, 400);
  }, [loadingMore, visibleCount, allItems.length]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      entries => { if (entries[0].isIntersecting) loadMore(); },
      { rootMargin: '300px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  const visible = allItems.slice(0, visibleCount);

  // ─── Render ─────────────────────────────────────────────────────────────────

  if (loading) {
    const heights = [220, 300, 200, 270, 250, 220, 310, 240, 260, 230, 270, 220];
    return (
      <div ref={containerRef} style={{ columnWidth: COL_WIDTH, columnGap: 24 }}>
        {heights.slice(0, estColumns * 3).map((h, i) => <SkeletonCard key={i} height={h} />)}
      </div>
    );
  }

  if (allItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-5"
          style={{ boxShadow: CARD_SHADOW }}>
          <MessageSquare className="w-7 h-7 text-gray-300" />
        </div>
        <p className="text-[17px] font-semibold text-[#242424] mb-1.5">Nothing here yet</p>
        <p className="text-[14px] text-[#898989]">Posts, projects, and discussions will appear here as they're created.</p>
      </div>
    );
  }

  return (
    <div ref={containerRef}>
      {/* Legend */}
      <div className="flex items-center gap-5 mb-6">
        {(Object.entries(ACCENT) as [keyof typeof ACCENT, typeof ACCENT[keyof typeof ACCENT]][]).map(([key, acc]) => (
          <span key={key} className="flex items-center gap-2 text-[13px] text-[#898989]">
            <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: acc.border }} />
            {acc.label}
          </span>
        ))}
        <span className="ml-auto text-[13px] text-[#898989]">{allItems.length} items</span>
      </div>

      {/* Masonry grid */}
      <div style={{ columnWidth: COL_WIDTH, columnGap: 24 }}>
        {visible.map(item => {
          if (item.itemType === 'post')       return <PostCard       key={`post-${item.id}`}       item={item} />;
          if (item.itemType === 'project')    return <ProjectCard    key={`project-${item.id}`}    item={item} />;
          if (item.itemType === 'discussion') return <DiscussionCard key={`discussion-${item.id}`} item={item} />;
          return null;
        })}
      </div>

      {/* Load-more skeletons */}
      {loadingMore && (
        <div style={{ columnWidth: COL_WIDTH, columnGap: 24 }}>
          {Array.from({ length: estColumns }).map((_, i) => (
            <SkeletonCard key={i} height={220 + i * 40} />
          ))}
        </div>
      )}

      <div ref={sentinelRef} className="h-10" />

      {!loadingMore && visibleCount >= allItems.length && (
        <div className="text-center py-10">
          <span className="text-[13px] text-[#898989]">You're all caught up</span>
        </div>
      )}
    </div>
  );
};

export default V4MasonryFeed;
