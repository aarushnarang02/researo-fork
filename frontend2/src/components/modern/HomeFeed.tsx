import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  MoreHorizontal,
  Briefcase,
  Clock,
  DollarSign,
  Users,
  Calendar,
  GraduationCap,
  Building2,
  User,
  Eye,
  Sparkles,
  TrendingUp,
  Play,
  ExternalLink,
  Image as ImageIcon,
  Trash2,
  Copy,
  X,
  Hash
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { API_URL } from '../../constants';
import { CONTENT_LIMITS } from '../../constants/contentLimits';
import { sanitizeText, truncate } from '../../utils/sanitize';
import { ProjectDetailsModal } from './ProjectsSection';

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
  allowedApplicantTypes?: ('STUDENT' | 'PROFESSOR' | 'BUSINESS')[];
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
  professorApplications?: any[];
  studentApplications?: any[];
  businessApplications?: any[];
}

interface Post {
  id: string;
  content: string;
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
}

type FeedItem = (Project & { itemType: 'project' }) | (Post & { itemType: 'post' });

interface HomeFeedProps {
  currentUser: any;
  onViewProject?: (projectId: string) => void;
  onManageProject?: (projectId: string) => void;
  onNavigateToProjects?: () => void;
  onViewProfile?: (userId: string, userRole: 'student' | 'professor' | 'business') => void;
  refreshTrigger?: number;
}

const HomeFeed: React.FC<HomeFeedProps> = ({ currentUser, onViewProject, onManageProject, onNavigateToProjects, onViewProfile, refreshTrigger }) => {
  const [feedItems, setFeedItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedItems, setSavedItems] = useState<Set<string>>(new Set());
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [appliedProjectIds, setAppliedProjectIds] = useState<Set<string>>(new Set());
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [commentsByPost, setCommentsByPost] = useState<Record<string, any[]>>({});
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [submittingComment, setSubmittingComment] = useState<string | null>(null);
  const [openMenuPostId, setOpenMenuPostId] = useState<string | null>(null);
  const [expandedPosts, setExpandedPosts] = useState<Set<string>>(new Set());

  const CONTENT_CHAR_LIMIT = CONTENT_LIMITS.POST_CONTENT_DISPLAY;

  const togglePostExpand = (postId: string) => {
    setExpandedPosts(prev => {
      const next = new Set(prev);
      if (next.has(postId)) next.delete(postId);
      else next.add(postId);
      return next;
    });
  };

  useEffect(() => {
    fetchFeedItems();
    fetchSavedPostIds();
    fetchAppliedProjects();
    fetchLikedPostIds();
  }, [refreshTrigger]);

  const fetchAppliedProjects = async () => {
    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      const userRole = localStorage.getItem('userRole');
      if (!token || !userId || !userRole) return;

      const response = await fetch(`${API_URL}/project/applied/${userId}?userType=${userRole}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const ids = Array.isArray(data) ? data.map((p: any) => p.id) : [];
        setAppliedProjectIds(new Set(ids.filter(Boolean)));
      }
    } catch (error) {
      console.error('Error fetching applied projects:', error);
    }
  };

  const fetchLikedPostIds = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const response = await fetch(`${API_URL}/posts/liked-ids`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (response.ok) {
        const data = await response.json();
        setLikedPosts(new Set(data.likedIds || []));
      }
    } catch (error) {
      console.error('Error fetching liked post IDs:', error);
    }
  };

  const fetchComments = async (postId: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const response = await fetch(`${API_URL}/posts/${postId}/comments`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (response.ok) {
        const data = await response.json();
        setCommentsByPost(prev => ({ ...prev, [postId]: data }));
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const submitComment = async (postId: string) => {
    const text = commentInputs[postId]?.trim();
    if (!text) return;
    const token = localStorage.getItem('token');
    if (!token) return;
    setSubmittingComment(postId);
    try {
      const response = await fetch(`${API_URL}/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: text })
      });
      if (response.ok) {
        setCommentInputs(prev => ({ ...prev, [postId]: '' }));
        // Update comment count in feed
        setFeedItems(items => items.map(item =>
          item.itemType === 'post' && item.id === postId
            ? { ...item, commentsCount: (item.commentsCount || 0) + 1 }
            : item
        ));
        // Refresh comments for this post
        await fetchComments(postId);
      }
    } catch (error) {
      console.error('Error submitting comment:', error);
    } finally {
      setSubmittingComment(null);
    }
  };

  const deletePost = async (postId: string) => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const response = await fetch(`${API_URL}/posts/${postId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (response.ok) {
        setFeedItems(prev => prev.filter(item => item.id !== postId));
        toast.success('Post deleted');
      }
    } catch (error) {
      console.error('Error deleting post:', error);
      toast.error('Failed to delete post');
    }
  };

  const handleShare = (postId: string) => {
    const url = `${window.location.origin}/posts/${postId}`;
    navigator.clipboard.writeText(url).then(() => {
      toast.success('Link copied to clipboard');
    }).catch(() => {
      toast.error('Failed to copy link');
    });
  };

  const canApply = (project: Project) => {
    const userId = localStorage.getItem('userId');
    const userRole = currentUser?.role;
    // Creator can't apply to their own project
    if (project.professor?.id === userId || project.business?.id === userId || project.student?.id === userId) {
      return false;
    }
    // Check if user's role is in allowedApplicantTypes
    if (project.allowedApplicantTypes && project.allowedApplicantTypes.length > 0) {
      const roleMap: Record<string, string> = { student: 'STUDENT', professor: 'PROFESSOR', business: 'BUSINESS' };
      return project.allowedApplicantTypes.includes(roleMap[userRole] as any);
    }
    return true;
  };

  const fetchSavedPostIds = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_URL}/posts/saved-ids`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSavedItems(new Set(data.savedIds || []));
      }
    } catch (error) {
      console.error('Error fetching saved post IDs:', error);
    }
  };

  const fetchFeedItems = async () => {
    try {
      const token = localStorage.getItem('token');
      const userRole = localStorage.getItem('userRole');
      if (!token) return;

      // Fetch both posts and projects in parallel
      const [postsResponse, projectsResponse] = await Promise.all([
        fetch(`${API_URL}/posts`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }).catch(() => null),
        fetch(`${API_URL}/project${userRole ? `?userRole=${userRole}` : ''}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })
      ]);

      const items: FeedItem[] = [];

      // Add posts
      if (postsResponse?.ok) {
        const posts = await postsResponse.json();
        posts.forEach((post: Post) => {
          items.push({ ...post, itemType: 'post' });
        });
      }

      // Add projects
      if (projectsResponse.ok) {
        const projects = await projectsResponse.json();
        projects.forEach((project: Project) => {
          items.push({ ...project, itemType: 'project' });
        });
      }

      // Sort by creation date, newest first
      items.sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      setFeedItems(items);
    } catch (error) {
      console.error('Error fetching feed items:', error);
    } finally {
      setLoading(false);
    }
  };

  const getProjectCreatorInfo = (project: Project) => {
    if (project.professor) {
      return {
        name: project.professor.fullName,
        avatar: project.professor.photoUrl,
        subtitle: project.professor.department
          ? `${project.professor.department}${project.professor.university ? ` at ${project.professor.university}` : ''}`
          : project.professor.university || 'Professor',
        type: 'professor',
        icon: User
      };
    }
    if (project.business) {
      return {
        name: project.business.companyName,
        avatar: project.business.profileImageUrl,
        subtitle: project.business.industry || 'Industry Partner',
        type: 'business',
        icon: Building2
      };
    }
    if (project.student) {
      return {
        name: project.student.fullName,
        avatar: project.student.imageUrl,
        subtitle: project.student.university || 'Student Researcher',
        type: 'student',
        icon: GraduationCap
      };
    }
    return { name: 'Unknown', avatar: null, subtitle: '', type: 'unknown', icon: User };
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'OPEN':
        return 'bg-green-100 text-green-700';
      case 'ONGOING':
        return 'bg-blue-100 text-blue-700';
      case 'CLOSED':
        return 'bg-gray-100 text-gray-700';
      case 'COMPLETED':
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const toggleSave = async (itemId: string, itemType: 'POST' | 'PROJECT' = 'POST') => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const isSaved = savedItems.has(itemId);
      const method = isSaved ? 'DELETE' : 'POST';

      const response = await fetch(`${API_URL}/posts/${itemId}/save`, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ itemType })
      });

      if (response.ok) {
        const newSaved = new Set(savedItems);
        if (isSaved) {
          newSaved.delete(itemId);
        } else {
          newSaved.add(itemId);
        }
        setSavedItems(newSaved);
      }
    } catch (error) {
      console.error('Error toggling save:', error);
    }
  };

  const toggleLike = async (postId: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_URL}/posts/${postId}/like`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const newLiked = new Set(likedPosts);
        if (newLiked.has(postId)) {
          newLiked.delete(postId);
        } else {
          newLiked.add(postId);
        }
        setLikedPosts(newLiked);

        // Update the feed items to reflect the like change
        setFeedItems(items =>
          items.map(item => {
            if (item.itemType === 'post' && item.id === postId) {
              const wasLiked = likedPosts.has(postId);
              return {
                ...item,
                likesCount: wasLiked ? item.likesCount - 1 : item.likesCount + 1
              };
            }
            return item;
          })
        );
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const getTotalApplications = (project: Project) => {
    return (project.professorApplications?.length || 0) +
           (project.studentApplications?.length || 0) +
           (project.businessApplications?.length || 0);
  };

  const renderPostContent = (post: Post) => {
    const isLiked = likedPosts.has(post.id);
    const isSaved = savedItems.has(post.id);
    const isMenuOpen = openMenuPostId === post.id;
    const isCommentsOpen = activeCommentPostId === post.id;
    const postComments = commentsByPost[post.id] || [];
    const authorType = post.authorType?.toLowerCase() as 'student' | 'professor' | 'business';
    const isOwnPost = post.author?.id === currentUser?.id;

    const handleAuthorClick = () => {
      if (onViewProfile && post.author?.id) {
        onViewProfile(post.author.id, authorType);
      }
    };

    return (
      <article
        key={post.id}
        className="bg-white rounded-3xl overflow-hidden transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 border border-gray-200"
        style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 4px 8px rgba(34,42,53,0.05)' }}
      >
        {/* Post Header */}
        <div className="p-6 pb-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-4 min-w-0 flex-1">
              {(() => {
                const ringGrad = post.authorType === 'PROFESSOR' ? 'linear-gradient(135deg, #c4b5fd, #a78bfa)' :
                                 post.authorType === 'BUSINESS'  ? 'linear-gradient(135deg, #6ee7b7, #34d399)' :
                                 post.authorType === 'STUDENT'   ? 'linear-gradient(135deg, #93c5fd, #60a5fa)' :
                                                                   'linear-gradient(135deg, #fcd34d, #F5A623)';
                return (
                  <div
                    className="flex-shrink-0 rounded-full p-[3px] cursor-pointer"
                    style={{ background: ringGrad }}
                    onClick={handleAuthorClick}
                  >
                    <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-100">
                      {post.author?.avatar ? (
                        <img src={post.author.avatar} alt={post.author.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-500 to-amber-600">
                          <span className="text-white font-bold text-[1.13rem]">{post.author?.name?.[0]?.toUpperCase() || 'U'}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3
                    className="font-bold text-[1.13rem] text-gray-900 hover:text-amber-600 cursor-pointer transition-colors"
                    onClick={handleAuthorClick}
                  >
                    {post.author?.name || 'Unknown'}
                  </h3>
                  {(() => {
                    const RoleIcon = post.authorType === 'PROFESSOR' ? GraduationCap :
                                     post.authorType === 'BUSINESS'  ? Building2 : User;
                    return (
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[0.92rem] font-semibold flex-shrink-0 ${
                        post.authorType === 'PROFESSOR' ? 'bg-purple-100 text-purple-700' :
                        post.authorType === 'BUSINESS'  ? 'bg-green-100 text-green-700' :
                                                          'bg-blue-100 text-blue-700'
                      }`}>
                        <RoleIcon className="h-[1.09rem] w-[1.09rem]" />
                        <span className="capitalize">{post.authorType?.toLowerCase()}</span>
                      </span>
                    );
                  })()}
                </div>
                <p className="text-[0.92rem] text-teal-600 mt-0.5 line-clamp-1">
                  {post.author?.subtitle}
                </p>
                <p className="text-[0.83rem] text-gray-500 mt-0.5">
                  {getTimeAgo(post.createdAt)}
                </p>
              </div>
            </div>
            <div className="relative">
              <button
                onClick={() => setOpenMenuPostId(isMenuOpen ? null : post.id)}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <MoreHorizontal className="h-5 w-5 text-gray-500" />
              </button>
              {isMenuOpen && (
                <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-lg border border-gray-200 py-1 z-10 min-w-[140px]">
                  <button
                    onClick={() => { handleShare(post.id); setOpenMenuPostId(null); }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                  >
                    <Copy className="h-4 w-4" />
                    <span>Copy link</span>
                  </button>
                  {isOwnPost && (
                    <button
                      onClick={() => { deletePost(post.id); setOpenMenuPostId(null); }}
                      className="w-full px-4 py-2 text-left text-sm text-amber-600 hover:bg-amber-50 flex items-center space-x-2"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Delete post</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Post Content */}
        {post.content && (
          <div className="px-6 pb-4 overflow-hidden">
            <p className="text-[1.09rem] text-gray-900 leading-relaxed whitespace-pre-line break-words" style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
              {(() => {
                const clean = sanitizeText(post.content);
                return expandedPosts.has(post.id) || clean.length <= CONTENT_CHAR_LIMIT
                  ? clean
                  : truncate(clean, CONTENT_CHAR_LIMIT);
              })()}
            </p>
            {sanitizeText(post.content).length > CONTENT_CHAR_LIMIT && (
              <button
                onClick={() => togglePostExpand(post.id)}
                className="mt-1 text-[0.92rem] text-amber-600 hover:text-amber-700 font-medium"
              >
                {expandedPosts.has(post.id) ? 'Show less' : 'Read more'}
              </button>
            )}
          </div>
        )}

        {/* Media Content */}
        {post.mediaUrls && post.mediaUrls.length > 0 && (
          <div className="px-6 pb-4">
            <div className={`grid gap-2 ${
              post.mediaUrls.length === 1 ? 'grid-cols-1' :
              post.mediaUrls.length === 2 ? 'grid-cols-2' :
              'grid-cols-3'
            }`}>
              {post.mediaUrls.map((url, index) => (
                <div key={index} className="relative">
                  {post.mediaType === 'VIDEO' ? (
                    <div className="relative aspect-video bg-gray-900 rounded-xl overflow-hidden">
                      <video
                        src={url}
                        className="w-full h-full object-cover"
                        controls
                      />
                    </div>
                  ) : (
                    <img
                      src={url}
                      alt={`Media ${index + 1}`}
                      className="w-full aspect-square object-cover rounded-xl"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* YouTube Embed */}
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

        {/* External Link (non-YouTube) */}
        {post.linkUrl && !post.linkPreview?.videoId && (
          <div className="px-6 pb-4">
            <a
              href={post.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-2 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <ExternalLink className="h-5 w-5 text-gray-500" />
              <span className="text-sm text-gray-600 truncate">{post.linkUrl}</span>
            </a>
          </div>
        )}

        {/* Post Actions */}
        <div className="px-6 py-4 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1">
              <motion.button
                onClick={() => toggleLike(post.id)}
                whileTap={{ scale: 1.25 }}
                className={`flex items-center space-x-2 px-3 py-2 rounded-xl font-medium transition-all duration-200 ${
                  isLiked ? 'text-amber-600 bg-amber-50' : 'text-gray-600 hover:bg-amber-50'
                }`}
              >
                <motion.span
                  animate={isLiked ? { scale: [1, 1.4, 1] } : { scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 12 }}
                >
                  <Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
                </motion.span>
                <span className="text-[0.95rem] font-semibold">{post.likesCount || 0}</span>
              </motion.button>
              <button
                onClick={() => {
                  if (isCommentsOpen) {
                    setActiveCommentPostId(null);
                  } else {
                    setActiveCommentPostId(post.id);
                    if (!commentsByPost[post.id]) fetchComments(post.id);
                  }
                }}
                className={`flex items-center space-x-2 px-3 py-2 rounded-xl font-medium transition-all duration-200 ${
                  isCommentsOpen ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:bg-blue-50'
                }`}
              >
                <MessageCircle className="h-5 w-5" />
                <span className="text-[0.95rem] font-semibold">{post.commentsCount || 0}</span>
              </button>
              <button
                onClick={() => handleShare(post.id)}
                className="flex items-center space-x-2 px-3 py-2 rounded-xl font-medium transition-all duration-200 text-gray-600 hover:bg-gray-50"
              >
                <Send className="h-5 w-5" />
              </button>
            </div>

            <button
              onClick={() => toggleSave(post.id)}
              className={`p-2 rounded-xl transition-all duration-200 ${
                isSaved ? 'text-amber-600 bg-amber-50' : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              <Bookmark className={`h-5 w-5 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Comment Section */}
        {isCommentsOpen && (
          <div className="px-6 pb-4 border-t border-gray-100">
            {/* Existing Comments */}
            {postComments.length > 0 && (
              <div className="mt-3 space-y-3 max-h-48 overflow-y-auto">
                {postComments.map((comment: any) => (
                  <div key={comment.id} className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center flex-shrink-0">
                      {comment.author?.avatar ? (
                        <img src={comment.author.avatar} alt="" className="w-full h-full object-cover rounded-full" />
                      ) : (
                        <span className="text-white text-xs font-bold">
                          {comment.author?.name?.[0]?.toUpperCase() || 'U'}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 bg-gray-50 rounded-xl px-3 py-2">
                      <p className="text-[0.82rem] font-semibold text-gray-900">{comment.author?.name || 'Unknown'}</p>
                      <p className="text-[0.9rem] text-gray-700 mt-0.5 break-words" style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}>{comment.content}</p>
                      <button
                        onClick={() => {
                          const mention = `@${comment.author?.name || 'user'} `;
                          setCommentInputs(prev => ({ ...prev, [post.id]: mention }));
                          setActiveCommentPostId(post.id);
                          setTimeout(() => {
                            const input = document.getElementById(`comment-input-${post.id}`) as HTMLInputElement;
                            if (input) { input.focus(); input.setSelectionRange(mention.length, mention.length); }
                          }, 50);
                        }}
                        className="mt-1 text-[0.82rem] text-gray-400 hover:text-amber-600 font-medium transition-colors"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {/* Comment Input */}
            <div className="flex items-center space-x-3 mt-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs font-bold">
                  {currentUser?.fullName?.[0]?.toUpperCase() || currentUser?.name?.[0]?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="flex-1 flex items-center space-x-2">
                <input
                  id={`comment-input-${post.id}`}
                  type="text"
                  placeholder="Write a comment…"
                  value={commentInputs[post.id] || ''}
                  onChange={(e) => setCommentInputs(prev => ({ ...prev, [post.id]: e.target.value }))}
                  onKeyDown={(e) => e.key === 'Enter' && submitComment(post.id)}
                  maxLength={CONTENT_LIMITS.COMMENT_INPUT}
                  className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-[0.9rem] focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
                <button
                  onClick={() => submitComment(post.id)}
                  disabled={submittingComment === post.id || !commentInputs[post.id]?.trim()}
                  className="px-3 py-2 text-white rounded-xl text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  style={{ background: 'linear-gradient(135deg, #e02035, #c0152a)' }}
                >
                  {submittingComment === post.id ? '...' : 'Post'}
                </button>
              </div>
            </div>
          </div>
        )}
      </article>
    );
  };

  const renderProjectContent = (project: Project) => {
    const creator = getProjectCreatorInfo(project);
    const CreatorIcon = creator.icon;
    const isSaved = savedItems.has(project.id);
    const totalApplications = getTotalApplications(project);

    const creatorId = project.professor?.id || project.business?.id || project.student?.id;
    const handleCreatorClick = () => {
      if (onViewProfile && creatorId && creator.type !== 'unknown') {
        onViewProfile(creatorId, creator.type as 'student' | 'professor' | 'business');
      }
    };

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
      totalApplications > 0 ? {
        icon: <Users className="h-5 w-5 text-amber-600" />, iconBg: 'bg-amber-100',
        label: 'Applicants', value: `${totalApplications} applicant${totalApplications !== 1 ? 's' : ''}`, valueClass: 'text-gray-900',
      } : null,
    ].filter(Boolean) as { icon: React.ReactNode; iconBg: string; label: string; value: string; valueClass: string }[];

    const gridCols = metaItems.length <= 2 ? 'grid-cols-2' : metaItems.length === 3 ? 'grid-cols-3' : 'grid-cols-4';

    return (
      <article
        key={project.id}
        className="bg-white rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 border border-gray-200"
        style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 4px 8px rgba(34,42,53,0.05)' }}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-4 min-w-0 flex-1">
              <div
                className="flex-shrink-0 rounded-full p-[3px] cursor-pointer"
                style={{ background: ring }}
                onClick={handleCreatorClick}
              >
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
                  <h3
                    className="font-bold text-[1.13rem] text-gray-900 hover:text-amber-600 cursor-pointer transition-colors"
                    onClick={handleCreatorClick}
                  >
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
                  <span>Posted a new project • {getTimeAgo(project.createdAt)}</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[0.92rem] font-bold ${statusStyle.pill}`}>
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${statusStyle.dot}`} />
                {project.status}
              </span>
              <button className="p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                <MoreHorizontal className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Title + Description */}
        <div className="px-6 pb-4">
          <h4
            className="text-[1.38rem] font-bold text-gray-900 mb-2.5 cursor-pointer hover:text-amber-600 transition-colors leading-snug"
            style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', wordBreak: 'break-word' }}
            onClick={() => setSelectedProject(project)}
          >
            {truncate(sanitizeText(project.topic || 'Untitled Project'), CONTENT_LIMITS.PROJECT_TITLE_DISPLAY)}
          </h4>
          <p
            className="text-[1.09rem] text-gray-600 leading-relaxed"
            style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', wordBreak: 'break-word' }}
          >
            {truncate(sanitizeText(project.content || project.techDescription || 'No description available'), CONTENT_LIMITS.PROJECT_DESC_DISPLAY)}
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

        {/* Action bar */}
        <div className="px-6 py-4 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <button
                onClick={() => setSelectedProject(project)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-[1.09rem] font-semibold text-gray-500 hover:text-amber-600 hover:bg-amber-50 transition-all duration-200"
              >
                <Heart className="h-[1.21rem] w-[1.21rem]" />
                <span>Interested</span>
              </button>
              <button
                onClick={() => {
                  if (onNavigateToProjects) onNavigateToProjects();
                  toast('Use the Discussions tab to talk about this project', { icon: '💬' });
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-[1.09rem] font-semibold text-gray-500 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200"
              >
                <MessageCircle className="h-[1.21rem] w-[1.21rem]" />
                <span>Discuss</span>
              </button>
              <button
                onClick={() => {
                  const url = `${window.location.origin}/projects/${project.id}`;
                  navigator.clipboard.writeText(url).then(() => toast.success('Project link copied!'));
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-[1.09rem] font-semibold text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-all duration-200"
              >
                <Send className="h-[1.21rem] w-[1.21rem]" />
                <span>Share</span>
              </button>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleSave(project.id, 'PROJECT')}
                className={`p-2 rounded-xl transition-all duration-200 ${isSaved ? 'text-amber-600 bg-amber-100' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
              >
                <Bookmark className={`h-5 w-5 ${isSaved ? 'fill-current' : ''}`} />
              </button>
              <motion.button
                onClick={() => setSelectedProject(project)}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 px-6 py-2.5 text-white rounded-full text-[1.09rem] font-semibold shadow-sm"
                style={{ background: 'linear-gradient(135deg, #F5A623, #e09315)' }}
              >
                <Eye className="h-[1.21rem] w-[1.21rem]" />
                <span>View Details</span>
              </motion.button>
            </div>
          </div>
        </div>
      </article>
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-3xl p-6 animate-pulse" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
              <div className="flex-1 space-y-3">
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                <div className="h-20 bg-gray-200 rounded w-full mt-4"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (feedItems.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
        <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <ImageIcon className="h-8 w-8 text-amber-600" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">No Content Yet</h3>
        <p className="text-gray-600 mb-6">Be the first to share something on the platform</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 overflow-x-hidden">
      {/* Feed Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex items-center space-x-2"
      >
        <Sparkles className="h-[1.15rem] w-[1.15rem] text-amber-600" />
        <h2 className="text-[1.15rem] font-semibold text-gray-900 font-cal">Latest Activity</h2>
      </motion.div>

      {/* Feed Items */}
      {feedItems.map((item, index) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: Math.min(index * 0.07, 0.5), ease: 'easeOut' }}
        >
          {item.itemType === 'post'
            ? renderPostContent(item as Post & { itemType: 'post' })
            : renderProjectContent(item as Project & { itemType: 'project' })}
        </motion.div>
      ))}

      {/* Project Details Modal */}
      {selectedProject && (
        <ProjectDetailsModal
          project={selectedProject as any}
          currentUser={currentUser}
          onClose={() => setSelectedProject(null)}
          onApply={() => {
            // Navigate to projects section to apply
            if (onNavigateToProjects) onNavigateToProjects();
            setSelectedProject(null);
          }}
          canApply={canApply(selectedProject)}
          hasApplied={appliedProjectIds.has(selectedProject.id)}
          onDelete={() => {
            // Remove from feed
            setFeedItems(prev => prev.filter(item => item.id !== selectedProject.id));
          }}
          onManage={(projectId) => {
            if (onManageProject) {
              onManageProject(projectId);
            }
            setSelectedProject(null);
          }}
        />
      )}
    </div>
  );
};

export default HomeFeed;
