import { useState, useEffect } from 'react';
import {
  Zap, Heart, MessageCircle, Share2, Bookmark,
  MoreHorizontal, FileText, FlaskConical, Network,
  Briefcase, User, Building2, GraduationCap, Image as ImageIcon,
  CheckCircle2, Clock, TrendingUp, ChevronRight
} from 'lucide-react';
import { API_URL } from '../../constants';

interface V2HomeTabProps {
  isDark: boolean;
  currentUser: any;
  onManageProject?: (projectId: string) => void;
  onNavigateToProjects?: () => void;
  refreshTrigger?: number;
}

interface FeedPost {
  id: string;
  content: string;
  mediaUrls: string[];
  mediaType?: string;
  authorType: string;
  author?: { id: string; name: string; avatar?: string; subtitle: string };
  likes: number;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  itemType: 'post';
}

interface FeedProject {
  id: string;
  topic?: string;
  content?: string;
  status: string;
  duration?: string;
  tags?: string[];
  isFunded?: boolean;
  createdAt: string;
  professor?: { id: string; fullName: string; photoUrl?: string; university?: string; department?: string };
  business?: { id: string; companyName: string; profileImageUrl?: string };
  student?: { id: string; fullName: string; imageUrl?: string; university?: string };
  itemType: 'project';
}

type FeedItem = FeedPost | FeedProject;

interface UserProject {
  id: string;
  topic?: string;
  status: string;
  createdAt: string;
}

const V2HomeTab = ({ isDark, currentUser, onManageProject, onNavigateToProjects, refreshTrigger }: V2HomeTabProps) => {
  const [feedItems, setFeedItems] = useState<FeedItem[]>([]);
  const [userProjects, setUserProjects] = useState<UserProject[]>([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'trending' | 'connections'>('trending');
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [savedPosts, setSavedPosts] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchFeedItems();
    fetchUserProjects();
  }, [refreshTrigger]);

  const fetchFeedItems = async () => {
    try {
      const token = localStorage.getItem('token');
      const userRole = localStorage.getItem('userRole');
      if (!token) return;

      const [postsRes, projectsRes] = await Promise.all([
        fetch(`${API_URL}/posts`, {
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
        }).catch(() => null),
        fetch(`${API_URL}/project${userRole ? `?userRole=${userRole}` : ''}`, {
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
        })
      ]);

      const items: FeedItem[] = [];
      if (postsRes?.ok) {
        const posts = await postsRes.json();
        posts.forEach((p: any) => items.push({ ...p, itemType: 'post' }));
      }
      if (projectsRes.ok) {
        const projects = await projectsRes.json();
        projects.forEach((p: any) => items.push({ ...p, itemType: 'project' }));
      }

      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setFeedItems(items);
    } catch {}
    setFeedLoading(false);
  };

  const fetchUserProjects = async () => {
    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      const userRole = localStorage.getItem('userRole');
      if (!token || !userId || !userRole) return;
      const res = await fetch(`${API_URL}/project/${userRole}/${userId}/projects`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        const data = await res.json();
        setUserProjects(data);
      }
    } catch {}
    setProjectsLoading(false);
  };

  const toggleLike = (postId: string) => {
    setLikedPosts(prev => {
      const next = new Set(prev);
      if (next.has(postId)) next.delete(postId); else next.add(postId);
      return next;
    });
  };

  const toggleSave = (postId: string) => {
    setSavedPosts(prev => {
      const next = new Set(prev);
      if (next.has(postId)) next.delete(postId); else next.add(postId);
      return next;
    });
  };

  const getUserDisplayName = () =>
    currentUser?.fullName || currentUser?.name || currentUser?.companyName || 'User';

  const getTitle = () => {
    const role = currentUser?.role;
    if (role === 'professor') return `Prof. ${currentUser?.fullName?.split(' ')[1] || getUserDisplayName()}`;
    if (role === 'student') return getUserDisplayName();
    return getUserDisplayName();
  };

  // Project progress stats
  const totalProjects = userProjects.length;
  const activeProjects = userProjects.filter(p =>
    p.status === 'OPEN' || p.status === 'ONGOING' || p.status === 'ACTIVE'
  ).length;
  const completedProjects = userProjects.filter(p =>
    p.status === 'COMPLETED' || p.status === 'CLOSED'
  ).length;
  const progressPct = totalProjects > 0 ? Math.round((completedProjects / totalProjects) * 100) : 0;

  // Format time ago
  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const h = Math.floor(diff / 3600000);
    const d = Math.floor(diff / 86400000);
    if (h < 1) return 'just now';
    if (h < 24) return `${h}h ago`;
    return `${d}d ago`;
  };

  // Theme tokens
  const pageBg = isDark ? 'bg-[#0d1117]' : 'bg-gray-50';
  const cardBg = isDark ? 'bg-[#161b2e] border-white/[0.07]' : 'bg-white border-gray-200';
  const cardBgAlt = isDark ? 'bg-[#0f1623] border-white/[0.05]' : 'bg-gray-50 border-gray-100';
  const textPrimary = isDark ? 'text-white' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-500';
  const textMuted = isDark ? 'text-gray-600' : 'text-gray-400';
  const divider = isDark ? 'border-white/[0.07]' : 'border-gray-100';
  const tabActive = isDark ? 'bg-violet-500/15 text-violet-400' : 'bg-violet-50 text-violet-700';
  const tabInactive = isDark ? 'text-gray-500 hover:text-gray-300 hover:bg-white/[0.04]' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100';
  const progressTrack = isDark ? 'bg-white/[0.07]' : 'bg-gray-100';
  const skeletonBg = isDark ? 'bg-white/[0.07] animate-pulse' : 'bg-gray-200 animate-pulse';
  const actionBtn = isDark
    ? 'text-gray-500 hover:text-gray-300 hover:bg-white/[0.05]'
    : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100';
  const tagPill = isDark ? 'bg-white/[0.07] text-gray-400' : 'bg-gray-100 text-gray-500';
  const insightCard = isDark
    ? 'bg-gradient-to-br from-[#1a1535] to-[#0f1623] border-violet-500/20'
    : 'bg-gradient-to-br from-violet-50 to-indigo-50 border-violet-200';
  const progressCard = isDark
    ? 'bg-[#161b2e] border-white/[0.07]'
    : 'bg-white border-gray-200';

  // Feed item renderers
  const renderPost = (post: FeedPost) => {
    const isLiked = likedPosts.has(post.id);
    const isSaved = savedPosts.has(post.id);
    const hasImage = post.mediaUrls?.length > 0;

    return (
      <div key={post.id} className={`${cardBg} border rounded-2xl overflow-hidden`}>
        {/* Author row */}
        <div className="flex items-start gap-3 p-4 pb-3">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-violet-600/20 flex items-center justify-center flex-shrink-0">
            {post.author?.avatar ? (
              <img src={post.author.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              <User className="h-5 w-5 text-violet-400" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className={`text-sm font-semibold ${textPrimary}`}>{post.author?.name || 'Unknown'}</div>
            <div className={`text-xs ${textSecondary}`}>
              {post.author?.subtitle} · <span>{timeAgo(post.createdAt)}</span>
            </div>
          </div>
          <button className={`p-1.5 rounded-lg transition-colors ${actionBtn}`}>
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className={`px-4 pb-3 text-sm ${textSecondary} leading-relaxed line-clamp-3`}>
          {post.content}
        </div>

        {/* Media */}
        {hasImage && (
          <div className="relative mx-4 mb-3 rounded-xl overflow-hidden bg-black/20" style={{ aspectRatio: '16/9' }}>
            <img
              src={post.mediaUrls[0]}
              alt=""
              className="w-full h-full object-cover"
              onError={e => { (e.target as HTMLImageElement).parentElement!.style.display = 'none'; }}
            />
            {/* Draft / Lab / Graph overlay buttons */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-black/60 backdrop-blur-sm rounded-xl p-1">
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors">
                <FileText className="h-3 w-3" />
                <span>Draft</span>
              </button>
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-white/10 text-white/60 text-xs font-medium transition-colors">
                <FlaskConical className="h-3 w-3" />
                <span>Lab</span>
              </button>
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-white/10 text-white/60 text-xs font-medium transition-colors">
                <Network className="h-3 w-3" />
                <span>Graph</span>
              </button>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className={`flex items-center gap-1 px-4 py-3 border-t ${divider}`}>
          <button
            onClick={() => toggleLike(post.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
              isLiked ? 'text-pink-500 bg-pink-500/10' : actionBtn
            }`}
          >
            <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
            <span>{(post.likesCount || post.likes || 0) + (isLiked ? 1 : 0)}</span>
          </button>
          <button className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${actionBtn}`}>
            <MessageCircle className="h-4 w-4" />
            <span>{post.commentsCount || 0}</span>
          </button>
          <button className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${actionBtn}`}>
            <Share2 className="h-4 w-4" />
          </button>
          <div className="flex-1" />
          <button
            onClick={() => toggleSave(post.id)}
            className={`p-1.5 rounded-xl transition-colors ${isSaved ? 'text-violet-500 bg-violet-500/10' : actionBtn}`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>
    );
  };

  const renderProject = (project: FeedProject) => {
    const author = project.professor || project.business || project.student;
    const authorName = project.professor?.fullName || project.business?.companyName || project.student?.fullName || 'Unknown';
    const authorAvatar = project.professor?.photoUrl || project.business?.profileImageUrl || project.student?.imageUrl;
    const authorSub = project.professor?.department || project.business?.companyName || project.student?.university || '';
    const AuthorIcon = project.professor ? GraduationCap : project.business ? Building2 : User;

    return (
      <div key={project.id} className={`${cardBg} border rounded-2xl overflow-hidden`}>
        {/* Header */}
        <div className="flex items-start gap-3 p-4 pb-3">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-violet-600/20 flex items-center justify-center flex-shrink-0">
            {authorAvatar ? (
              <img src={authorAvatar} alt="" className="w-full h-full object-cover" />
            ) : (
              <AuthorIcon className="h-5 w-5 text-violet-400" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className={`text-sm font-semibold ${textPrimary}`}>{authorName}</div>
            <div className={`text-xs ${textSecondary}`}>{authorSub} · {timeAgo(project.createdAt)}</div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className={`text-[10px] font-bold px-2 py-1 rounded-lg uppercase tracking-wide ${
              project.isFunded
                ? 'bg-emerald-500/15 text-emerald-400'
                : 'bg-violet-500/15 text-violet-400'
            }`}>
              {project.isFunded ? 'Funded' : 'Open'}
            </span>
            <span className={`text-[10px] font-semibold uppercase ${textMuted}`}>Project</span>
          </div>
        </div>

        {/* Title */}
        <div className={`px-4 pb-2 text-sm font-semibold ${textPrimary} line-clamp-2`}>
          {project.topic || 'Research Project'}
        </div>

        {/* Description */}
        {project.content && (
          <div className={`px-4 pb-3 text-sm ${textSecondary} leading-relaxed line-clamp-2`}>
            {project.content}
          </div>
        )}

        {/* Tags */}
        {project.tags && project.tags.length > 0 && (
          <div className="px-4 pb-3 flex flex-wrap gap-1.5">
            {project.tags.slice(0, 4).map(tag => (
              <span key={tag} className={`text-xs px-2.5 py-1 rounded-lg ${tagPill}`}>{tag}</span>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className={`flex items-center gap-2 px-4 py-3 border-t ${divider}`}>
          {project.duration && (
            <div className={`flex items-center gap-1 text-xs ${textMuted}`}>
              <Clock className="h-3.5 w-3.5" />
              <span>{project.duration}</span>
            </div>
          )}
          <div className="flex-1" />
          <button
            onClick={() => onManageProject?.(project.id)}
            className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
          >
            View Project <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className={`text-3xl font-bold ${textPrimary}`}>
          Welcome back,{' '}
          <span className="text-violet-500">{getTitle()}</span>
        </h1>
        <p className={`text-sm mt-1 ${textSecondary}`}>
          Synthesizing latest research updates for your current projects.
        </p>
      </div>

      {/* Top cards: AI Insight + Projects Progress */}
      <div className="grid grid-cols-2 gap-4">
        {/* AI Research Insight */}
        <div className={`${insightCard} border rounded-2xl p-5`}>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 bg-violet-500/20 rounded-lg flex items-center justify-center">
              <Zap className="h-3.5 w-3.5 text-violet-400" />
            </div>
            <span className={`text-[10px] font-bold tracking-widest uppercase ${isDark ? 'text-violet-400' : 'text-violet-600'}`}>
              AI Research Insight
            </span>
          </div>
          <p className={`text-sm font-semibold leading-snug mb-3 ${textPrimary}`}>
            New correlations found in your latest project activity and trending research topics.
          </p>
          <p className={`text-xs leading-relaxed mb-4 ${textSecondary}`}>
            This aligns with your current research direction. Would you like to generate a comparative analysis?
          </p>
          <div className="flex items-center gap-2">
            <button className="flex-1 bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold py-2 px-4 rounded-xl transition-colors">
              Execute Analysis
            </button>
            <button className={`text-xs font-semibold py-2 px-4 rounded-xl transition-colors ${
              isDark ? 'bg-white/[0.07] text-gray-300 hover:bg-white/[0.1]' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}>
              Archive
            </button>
          </div>
        </div>

        {/* Projects Progress */}
        <div className={`${progressCard} border rounded-2xl p-5`}>
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className={`text-[10px] font-bold tracking-widest uppercase mb-1 ${textMuted}`}>
                Projects Progress
              </div>
              {projectsLoading ? (
                <div className={`h-10 w-16 rounded-lg ${skeletonBg}`} />
              ) : (
                <div className={`text-4xl font-bold ${textPrimary}`}>
                  {totalProjects > 0 ? `${progressPct}%` : '—'}
                </div>
              )}
              <div className={`text-xs mt-1 ${textSecondary}`}>
                {projectsLoading ? '' : `${completedProjects}/${totalProjects} completed`}
              </div>
            </div>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              isDark ? 'bg-violet-500/15' : 'bg-violet-50'
            }`}>
              <Briefcase className="h-4 w-4 text-violet-400" />
            </div>
          </div>

          {/* Progress bar */}
          <div className={`h-1.5 rounded-full ${progressTrack} mb-4 overflow-hidden`}>
            <div
              className="h-full bg-violet-500 rounded-full transition-all duration-700"
              style={{ width: projectsLoading ? '0%' : `${progressPct}%` }}
            />
          </div>

          {/* Active projects list */}
          {!projectsLoading && (
            <div className="space-y-2">
              {userProjects
                .filter(p => p.status === 'OPEN' || p.status === 'ONGOING' || p.status === 'ACTIVE')
                .slice(0, 2)
                .map(p => (
                  <div key={p.id} className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-violet-400 flex-shrink-0" />
                    <span className={`text-xs truncate flex-1 ${textSecondary}`}>
                      {p.topic || 'Research Project'}
                    </span>
                    <span className={`text-[10px] font-semibold uppercase ${
                      p.status === 'ONGOING' ? 'text-amber-500' : 'text-emerald-500'
                    }`}>{p.status}</span>
                  </div>
                ))}
              {totalProjects === 0 && (
                <button
                  onClick={onNavigateToProjects}
                  className="text-xs text-violet-400 hover:text-violet-300 font-medium transition-colors"
                >
                  Create your first project →
                </button>
              )}
              {activeProjects > 2 && (
                <button
                  onClick={onNavigateToProjects}
                  className="text-xs text-violet-400 hover:text-violet-300 font-medium transition-colors"
                >
                  +{activeProjects - 2} more active projects →
                </button>
              )}
            </div>
          )}

          {projectsLoading && (
            <div className="space-y-2">
              {[1, 2].map(i => (
                <div key={i} className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${skeletonBg}`} />
                  <div className={`h-3 rounded flex-1 ${skeletonBg}`} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Academic Feed */}
      <div>
        {/* Feed header */}
        <div className="flex items-center justify-between mb-4">
          <span className={`text-[10px] font-bold tracking-widest uppercase ${textMuted}`}>
            Academic Feed
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab('trending')}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'trending' ? tabActive : tabInactive
              }`}
            >
              Trending
            </button>
            <button
              onClick={() => setActiveTab('connections')}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'connections' ? tabActive : tabInactive
              }`}
            >
              Connections
            </button>
          </div>
        </div>

        {/* Feed items */}
        {feedLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className={`${cardBg} border rounded-2xl p-4 space-y-3`}>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full ${skeletonBg}`} />
                  <div className="flex-1 space-y-2">
                    <div className={`h-3.5 rounded-lg ${skeletonBg} w-1/3`} />
                    <div className={`h-2.5 rounded-lg ${skeletonBg} w-1/4`} />
                  </div>
                </div>
                <div className={`h-16 rounded-xl ${skeletonBg}`} />
              </div>
            ))}
          </div>
        ) : feedItems.length === 0 ? (
          <div className={`${cardBg} border rounded-2xl p-10 text-center`}>
            <TrendingUp className={`w-10 h-10 mx-auto mb-3 ${textMuted}`} />
            <p className={`text-sm font-medium ${textSecondary}`}>No feed items yet</p>
            <p className={`text-xs mt-1 ${textMuted}`}>Start connecting with researchers to see their work here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {feedItems.slice(0, 10).map(item => {
              if (item.itemType === 'post') return renderPost(item as FeedPost);
              if (item.itemType === 'project') return renderProject(item as FeedProject);
              return null;
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default V2HomeTab;
