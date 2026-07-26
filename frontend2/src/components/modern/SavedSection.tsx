import { useState, useEffect } from 'react';
import {
  Heart,
  MessageCircle,
  Bookmark,
  BookmarkX,
  Clock,
  GraduationCap,
  Building2,
  User,
  Briefcase,
  Calendar,
  DollarSign,
  Eye,
  Hash
} from 'lucide-react';
import { API_URL } from '../../constants';

interface Post {
  id: string;
  title?: string;
  content: string;
  postType: string;
  mediaUrls: string[];
  mediaType?: string;
  linkUrl?: string;
  linkPreview?: {
    type: string;
    videoId?: string;
    thumbnail?: string;
    embedUrl?: string;
  };
  authorType: string;
  author?: {
    id: string;
    name: string;
    avatar?: string;
    subtitle: string;
  };
  likes: number;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  savedAt?: string;
  itemType: 'POST';
}

interface Project {
  id: string;
  topic?: string;
  content?: string;
  techDescription?: string;
  status: string;
  duration?: string;
  deadline?: string;
  tags?: string[];
  isFunded?: boolean;
  createdAt: string;
  savedAt?: string;
  itemType: 'PROJECT';
  allowedApplicantTypes?: string[];
  professor?: {
    id: string;
    fullName: string;
    photoUrl?: string;
    university?: string;
    department?: string;
  };
  business?: {
    id: string;
    companyName: string;
    profileImageUrl?: string;
    industry?: string;
  };
  student?: {
    id: string;
    fullName: string;
    imageUrl?: string;
    university?: string;
  };
}

type SavedItem = Post | Project;

interface SavedSectionProps {
  currentUser: any;
}

const SavedSection: React.FC<SavedSectionProps> = ({ currentUser }) => {
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'POST' | 'PROJECT'>('ALL');

  useEffect(() => {
    fetchSavedItems();
    fetchLikedPostIds();
  }, []);

  const fetchLikedPostIds = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const response = await fetch(`${API_URL}/posts/liked-ids`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setLikedPosts(new Set(data.likedIds || data || []));
      }
    } catch (error) {
      console.error('Error fetching liked post IDs:', error);
    }
  };

  const fetchSavedItems = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const response = await fetch(`${API_URL}/posts/saved`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (response.ok) {
        const data = await response.json();
        setSavedItems(data);
      }
    } catch (error) {
      console.error('Error fetching saved items:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const toggleLike = async (postId: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const response = await fetch(`${API_URL}/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (response.ok) {
        const newLiked = new Set(likedPosts);
        newLiked.has(postId) ? newLiked.delete(postId) : newLiked.add(postId);
        setLikedPosts(newLiked);
        setSavedItems(items =>
          items.map(item =>
            item.itemType === 'POST' && item.id === postId
              ? { ...item, likesCount: likedPosts.has(postId) ? item.likesCount - 1 : item.likesCount + 1 }
              : item
          )
        );
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const unsaveItem = async (itemId: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const response = await fetch(`${API_URL}/posts/${itemId}/save`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (response.ok) setSavedItems(items => items.filter(item => item.id !== itemId));
    } catch (error) {
      console.error('Error unsaving item:', error);
    }
  };

  const getProjectCreatorInfo = (project: Project) => {
    if (project.professor) return {
      name: project.professor.fullName,
      avatar: project.professor.photoUrl,
      subtitle: project.professor.department
        ? `${project.professor.department}${project.professor.university ? ` at ${project.professor.university}` : ''}`
        : project.professor.university || 'Professor',
      type: 'professor',
      icon: User,
    };
    if (project.business) return {
      name: project.business.companyName,
      avatar: project.business.profileImageUrl,
      subtitle: project.business.industry || 'Industry Partner',
      type: 'business',
      icon: Building2,
    };
    if (project.student) return {
      name: project.student.fullName,
      avatar: project.student.imageUrl,
      subtitle: project.student.university || 'Student Researcher',
      type: 'student',
      icon: GraduationCap,
    };
    return { name: 'Unknown', avatar: null, subtitle: '', type: 'unknown', icon: User };
  };

  // ─── Post Card ────────────────────────────────────────────────────────────────
  const renderPostCard = (post: Post) => {
    const isLiked = likedPosts.has(post.id);
    const isCommentsOpen = activeCommentPostId === post.id;

    return (
      <article
        key={post.id}
        className="bg-white rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
        style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 ring-2 ring-gray-100">
                {post.author?.avatar ? (
                  <img src={post.author.avatar} alt={post.author.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-500 to-amber-600">
                    <span className="text-white font-bold text-[1.13rem]">
                      {post.author?.name?.[0]?.toUpperCase() || 'U'}
                    </span>
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-[1.13rem] text-gray-900 hover:text-amber-600 cursor-pointer transition-colors">
                    {post.author?.name || 'Unknown'}
                  </h3>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[0.92rem] font-semibold flex-shrink-0 ${
                    post.authorType === 'PROFESSOR' ? 'bg-purple-100 text-purple-700' :
                    post.authorType === 'BUSINESS'  ? 'bg-green-100 text-green-700' :
                                                      'bg-blue-100 text-blue-700'
                  }`}>
                    {post.authorType?.toLowerCase()}
                  </span>
                </div>
                <p className="text-[0.92rem] text-teal-600 mt-0.5 line-clamp-1">{post.author?.subtitle}</p>
                <p className="text-[0.83rem] text-gray-400 mt-0.5">
                  {getTimeAgo(post.createdAt)}
                  {post.savedAt && (
                    <span className="ml-2 text-amber-500 font-medium">• Saved {getTimeAgo(post.savedAt)}</span>
                  )}
                </p>
              </div>
            </div>
            <button
              onClick={() => unsaveItem(post.id)}
              className="p-2 rounded-full hover:bg-amber-50 transition-colors group flex-shrink-0"
              title="Remove from saved"
            >
              <BookmarkX className="h-5 w-5 text-gray-400 group-hover:text-amber-500 transition-colors" />
            </button>
          </div>
        </div>

        {/* Content */}
        {post.content && (
          <div className="px-6 pb-4">
            <p className="text-[1.09rem] text-gray-900 leading-relaxed whitespace-pre-line line-clamp-4">
              {post.content}
            </p>
          </div>
        )}

        {/* Media */}
        {post.mediaUrls && post.mediaUrls.length > 0 && (
          <div className="px-6 pb-4">
            <div className={`grid gap-2 ${
              post.mediaUrls.length === 1 ? 'grid-cols-1' :
              post.mediaUrls.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
            }`}>
              {post.mediaUrls.map((url, index) => (
                <div key={index}>
                  {post.mediaType === 'VIDEO' ? (
                    <div className="relative aspect-video bg-gray-900 rounded-xl overflow-hidden">
                      <video src={url} className="w-full h-full object-cover" controls />
                    </div>
                  ) : (
                    <img src={url} alt={`Media ${index + 1}`} className="w-full aspect-square object-cover rounded-xl" />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* YouTube */}
        {post.linkPreview?.type === 'youtube' && post.linkPreview.videoId && (
          <div className="px-6 pb-4">
            <div className="relative aspect-video bg-gray-900 rounded-xl overflow-hidden">
              <iframe
                src={`https://www.youtube.com/embed/${post.linkPreview.videoId}`}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="px-6 py-4 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <button
                onClick={() => toggleLike(post.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[1.09rem] font-semibold transition-all duration-200 ${
                  isLiked ? 'text-amber-600 bg-amber-50' : 'text-gray-500 hover:text-amber-600 hover:bg-amber-50'
                }`}
              >
                <Heart className={`h-[1.21rem] w-[1.21rem] ${isLiked ? 'fill-current' : ''}`} />
                <span>{post.likesCount || 0}</span>
              </button>
              <button
                onClick={() => setActiveCommentPostId(isCommentsOpen ? null : post.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[1.09rem] font-semibold transition-all duration-200 ${
                  isCommentsOpen ? 'text-blue-600 bg-blue-50' : 'text-gray-500 hover:text-blue-600 hover:bg-blue-50'
                }`}
              >
                <MessageCircle className="h-[1.21rem] w-[1.21rem]" />
                <span>{post.commentsCount || 0}</span>
              </button>
            </div>
            <button
              onClick={() => unsaveItem(post.id)}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-[0.92rem] font-semibold text-amber-600 bg-amber-50 border border-amber-200 hover:bg-amber-100 transition-all duration-200"
            >
              <Bookmark className="h-[1.09rem] w-[1.09rem] fill-current" />
              <span>Saved</span>
            </button>
          </div>
          {isCommentsOpen && (
            <div className="mt-3 pt-3 border-t border-gray-100">
              <a href={`/posts/${post.id}`} className="text-[1.09rem] text-amber-600 hover:underline font-medium">
                View post to add a comment →
              </a>
            </div>
          )}
        </div>
      </article>
    );
  };

  // ─── Project Card ─────────────────────────────────────────────────────────────
  const renderProjectCard = (project: Project) => {
    const creator = getProjectCreatorInfo(project);
    const CreatorIcon = creator.icon;

    const avatarRing: Record<string, string> = {
      professor: 'linear-gradient(135deg, #c4b5fd, #a78bfa)',
      business:  'linear-gradient(135deg, #6ee7b7, #34d399)',
      student:   'linear-gradient(135deg, #93c5fd, #60a5fa)',
    };
    const ring = avatarRing[creator.type] ?? 'linear-gradient(135deg, #fcd34d, #F5A623)';

    const statusStyles: Record<string, { pill: string; dot: string }> = {
      OPEN:      { pill: 'bg-green-50 text-green-700',   dot: 'bg-green-500' },
      ONGOING:   { pill: 'bg-blue-50 text-blue-700',     dot: 'bg-blue-500' },
      CLOSED:    { pill: 'bg-gray-100 text-gray-600',    dot: 'bg-gray-400' },
      COMPLETED: { pill: 'bg-purple-50 text-purple-700', dot: 'bg-purple-500' },
    };
    const statusStyle = statusStyles[project.status?.toUpperCase()] ?? { pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' };

    const metaItems = [
      project.duration ? {
        icon: <Clock className="h-5 w-5 text-purple-600" />, iconBg: 'bg-purple-100',
        label: 'Duration', value: project.duration, valueClass: 'text-gray-900',
      } : null,
      project.deadline ? {
        icon: <Calendar className="h-5 w-5 text-blue-600" />, iconBg: 'bg-blue-100',
        label: 'Due Date', value: new Date(project.deadline).toLocaleDateString('en-GB'), valueClass: 'text-gray-900',
      } : null,
      project.isFunded ? {
        icon: <DollarSign className="h-5 w-5 text-green-600" />, iconBg: 'bg-green-100',
        label: 'Funding', value: 'Funded', valueClass: 'text-green-600',
      } : null,
    ].filter(Boolean) as { icon: React.ReactNode; iconBg: string; label: string; value: string; valueClass: string }[];

    const gridCols = metaItems.length === 1 ? 'grid-cols-1' : metaItems.length === 2 ? 'grid-cols-2' : 'grid-cols-3';

    return (
      <article
        key={project.id}
        className="bg-white rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
        style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-4 min-w-0 flex-1">
              <div className="flex-shrink-0 rounded-full p-[3px]" style={{ background: ring }}>
                <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-100">
                  {creator.avatar ? (
                    <img src={creator.avatar} alt={creator.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-500 to-amber-600">
                      <span className="text-white font-bold text-[1.13rem]">{creator.name[0]?.toUpperCase()}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="font-bold text-[1.13rem] text-gray-900 hover:text-amber-600 cursor-pointer transition-colors">
                    {creator.name}
                  </h3>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[0.92rem] font-semibold flex-shrink-0 ${
                    creator.type === 'professor' ? 'bg-purple-100 text-purple-700' :
                    creator.type === 'business'  ? 'bg-green-100 text-green-700' :
                                                   'bg-blue-100 text-blue-700'
                  }`}>
                    <CreatorIcon className="h-[1.09rem] w-[1.09rem]" />
                    <span className="capitalize">{creator.type}</span>
                  </span>
                </div>
                <p className="text-[0.92rem] text-teal-600 mt-0.5 line-clamp-1">{creator.subtitle}</p>
                <p className="text-[0.83rem] text-teal-500 mt-0.5 flex items-center gap-1.5">
                  <Briefcase className="h-[0.95rem] w-[0.95rem] flex-shrink-0" />
                  <span>Project • {getTimeAgo(project.createdAt)}</span>
                  {project.savedAt && (
                    <span className="text-amber-500 font-medium">• Saved {getTimeAgo(project.savedAt)}</span>
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[0.92rem] font-bold ${statusStyle.pill}`}>
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${statusStyle.dot}`} />
                {project.status}
              </span>
              <button
                onClick={() => unsaveItem(project.id)}
                className="p-2 rounded-full hover:bg-amber-50 transition-colors group"
                title="Remove from saved"
              >
                <BookmarkX className="h-5 w-5 text-gray-400 group-hover:text-amber-500 transition-colors" />
              </button>
            </div>
          </div>
        </div>

        {/* Title + Description */}
        <div className="px-6 pb-4">
          <h4 className="text-[1.38rem] font-bold text-gray-900 mb-2.5 hover:text-amber-600 cursor-pointer transition-colors leading-snug line-clamp-2">
            {project.topic || 'Untitled Project'}
          </h4>
          <p className="text-[1.09rem] text-gray-600 leading-relaxed line-clamp-3">
            {project.content || project.techDescription || 'No description available'}
          </p>
        </div>

        {/* Tags */}
        {project.tags && project.tags.length > 0 && (
          <div className="px-6 pb-5">
            <div className="flex flex-wrap gap-2">
              {project.tags.slice(0, 5).map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-gray-200 bg-white text-[0.92rem] text-gray-600 font-medium hover:border-amber-300 hover:text-amber-700 hover:bg-amber-50 cursor-pointer transition-colors"
                >
                  <Hash className="h-[0.9rem] w-[0.9rem]" />
                  {tag}
                </span>
              ))}
              {project.tags.length > 5 && (
                <span className="px-2.5 py-1.5 text-[0.83rem] text-gray-400">+{project.tags.length - 5} more</span>
              )}
            </div>
          </div>
        )}

        {/* Meta cards */}
        {metaItems.length > 0 && (
          <div className={`px-6 pb-5 grid ${gridCols} gap-3`}>
            {metaItems.map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-3.5 rounded-2xl border border-gray-100 bg-gray-50/70">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${item.iconBg}`}>
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-[0.83rem] text-gray-500 font-medium">{item.label}</p>
                  <p className={`text-[1.05rem] font-bold truncate ${item.valueClass}`}>{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Open To */}
        {project.allowedApplicantTypes && project.allowedApplicantTypes.length > 0 && (
          <div className="px-6 pb-5 flex items-center gap-3 flex-wrap">
            <span className="text-[0.83rem] font-bold text-gray-400 uppercase tracking-widest">Open to:</span>
            {project.allowedApplicantTypes.includes('STUDENT') && (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-amber-50 text-amber-600 border border-amber-200 rounded-full text-[0.92rem] font-semibold">
                <GraduationCap className="h-[1.09rem] w-[1.09rem]" />
                Students
              </span>
            )}
            {project.allowedApplicantTypes.includes('PROFESSOR') && (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-purple-50 text-purple-600 border border-purple-200 rounded-full text-[0.92rem] font-semibold">
                <User className="h-[1.09rem] w-[1.09rem]" />
                Professors
              </span>
            )}
            {project.allowedApplicantTypes.includes('BUSINESS') && (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-green-50 text-green-600 border border-green-200 rounded-full text-[0.92rem] font-semibold">
                <Building2 className="h-[1.09rem] w-[1.09rem]" />
                Industries
              </span>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="px-6 py-4 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <button className="flex items-center gap-2 px-3 py-2 rounded-xl text-[1.09rem] font-semibold text-gray-500 hover:text-amber-600 hover:bg-amber-50 transition-all duration-200">
              <Eye className="h-[1.21rem] w-[1.21rem]" />
              <span>View Details</span>
            </button>
            <button
              onClick={() => unsaveItem(project.id)}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-[0.92rem] font-semibold text-amber-600 bg-amber-50 border border-amber-200 hover:bg-amber-100 transition-all duration-200"
            >
              <Bookmark className="h-[1.09rem] w-[1.09rem] fill-current" />
              <span>Saved</span>
            </button>
          </div>
        </div>
      </article>
    );
  };

  const filtered = activeFilter === 'ALL' ? savedItems : savedItems.filter(i => i.itemType === activeFilter);
  const postCount = savedItems.filter(i => i.itemType === 'POST').length;
  const projectCount = savedItems.filter(i => i.itemType === 'PROJECT').length;

  // ─── Loading ──────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-3xl p-6" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 bg-amber-200 rounded-xl animate-pulse" />
            <div className="space-y-2">
              <div className="h-5 w-32 bg-gray-200 rounded animate-pulse" />
              <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
            </div>
          </div>
        </div>
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-white rounded-3xl p-6 animate-pulse" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 bg-gray-200 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-3">
                <div className="h-4 bg-gray-200 rounded w-1/3" />
                <div className="h-3 bg-gray-200 rounded w-1/4" />
                <div className="h-16 bg-gray-200 rounded w-full mt-2" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // ─── Render ───────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Page header card */}
      <div
        className="bg-white rounded-3xl overflow-hidden"
        style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}
      >
        <div className="p-6 border-b border-amber-100" style={{ background: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center shadow-sm" style={{ background: 'linear-gradient(135deg, #F5A623, #e09315)' }}>
                <Bookmark className="h-[1.3rem] w-[1.3rem] text-white" />
              </div>
              <div>
                <h2 className="text-[1.38rem] font-cal font-bold text-orange-900">Saved Items</h2>
                <p className="text-[1.09rem] text-orange-700/70">
                  {savedItems.length} {savedItems.length === 1 ? 'item' : 'items'} saved
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filter tabs */}
        {savedItems.length > 0 && (
          <div className="px-6 py-3 flex items-center gap-2">
            {([['ALL', savedItems.length], ['POST', postCount], ['PROJECT', projectCount]] as const).map(([label, count]) => (
              <button
                key={label}
                onClick={() => setActiveFilter(label)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-[0.92rem] font-semibold transition-all duration-200 ${
                  activeFilter === label
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <span>{label === 'ALL' ? 'All' : label === 'POST' ? 'Posts' : 'Projects'}</span>
                <span className={`text-[0.83rem] px-1.5 py-0.5 rounded-full font-bold ${
                  activeFilter === label ? 'bg-white/30 text-white' : 'bg-white text-gray-600'
                }`}>
                  {count}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div
          className="bg-white rounded-3xl p-16 text-center"
          style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}
        >
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Bookmark className="h-8 w-8 text-amber-600" />
          </div>
          <h3 className="text-[1.38rem] font-bold text-gray-900 mb-2">Nothing saved yet</h3>
          <p className="text-[1.09rem] text-gray-500">
            Posts and projects you save will appear here.
          </p>
        </div>
      )}

      {/* Feed */}
      <div className="space-y-6">
        {filtered.map(item =>
          item.itemType === 'PROJECT'
            ? renderProjectCard(item as Project)
            : renderPostCard(item as Post)
        )}
      </div>
    </div>
  );
};

export default SavedSection;
