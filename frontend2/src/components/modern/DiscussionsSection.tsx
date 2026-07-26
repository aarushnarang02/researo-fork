import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Plus,
  MessageSquare,
  Filter,
  ChevronDown,
  ChevronUp,
  Heart,
  Send,
  User,
  GraduationCap,
  Building2,
  MoreHorizontal,
  Reply,
  Trash2,
  X,
  Image,
  Video,
  Link2,
  Play,
  Copy,
  Hash
} from 'lucide-react';
import { API_URL } from '../../constants';
import { CONTENT_LIMITS } from '../../constants/contentLimits';
import { sanitizeText, truncate } from '../../utils/sanitize';
import { toast } from 'react-hot-toast';

interface Author {
  id: string;
  name: string;
  avatar?: string;
  subtitle: string;
}

interface Comment {
  id: string;
  content: string;
  authorType: string;
  authorId: string;
  author?: Author;
  createdAt: string;
  replies?: Comment[];
}

interface Discussion {
  id: string;
  title: string;
  content: string;
  authorType: string;
  author?: Author;
  likesCount: number;
  commentsCount: number;
  comments: Comment[];
  createdAt: string;
}

interface DiscussionsSectionProps {
  currentUser: any;
  shouldCreate?: boolean;
  onCreateComplete?: () => void;
  onViewProfile?: (userId: string, userRole: 'student' | 'professor' | 'business') => void;
}

const DiscussionsSection: React.FC<DiscussionsSectionProps> = ({ currentUser, shouldCreate, onCreateComplete, onViewProfile }) => {
  const [activeTab, setActiveTab] = useState<'browse' | 'my-discussions'>('browse');
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [myDiscussions, setMyDiscussions] = useState<Discussion[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'popular' | 'mostReplies'>('recent');
  const [showFilters, setShowFilters] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [expandedDiscussion, setExpandedDiscussion] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<{ discussionId: string; commentId?: string } | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);

  // Create discussion form state
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [creating, setCreating] = useState(false);
  const [newMediaFiles, setNewMediaFiles] = useState<File[]>([]);
  const [newMediaPreviews, setNewMediaPreviews] = useState<{ url: string; type: 'image' | 'video'; name: string }[]>([]);
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [showNewLinkInput, setShowNewLinkInput] = useState(false);
  const newImageInputRef = useRef<HTMLInputElement>(null);
  const newVideoInputRef = useRef<HTMLInputElement>(null);

  // Like/menu state
  const [likedDiscussions, setLikedDiscussions] = useState<Set<string>>(new Set());
  const [openMenuDiscussionId, setOpenMenuDiscussionId] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab === 'browse') {
      fetchAllDiscussions();
    } else {
      fetchMyDiscussions();
    }
  }, [activeTab, sortBy, searchQuery]);

  useEffect(() => {
    fetchLikedDiscussionIds();
  }, []);

  useEffect(() => {
    if (shouldCreate) {
      setShowCreateModal(true);
      if (onCreateComplete) {
        onCreateComplete();
      }
    }
  }, [shouldCreate, onCreateComplete]);

  const fetchAllDiscussions = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const url = new URL(`${API_URL}/posts/discussions`);
      url.searchParams.append('sortBy', sortBy);
      if (searchQuery) {
        url.searchParams.append('search', searchQuery);
      }

      const response = await fetch(url.toString(), {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Fetched discussions:', data);
        setDiscussions(data);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Failed to fetch discussions:', response.status, errorData);
      }
    } catch (error) {
      console.error('Error fetching discussions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyDiscussions = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/posts/my-discussions`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setMyDiscussions(data);
      }
    } catch (error) {
      console.error('Error fetching my discussions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDiscussion = async () => {
    if (!newTitle.trim() || !newContent.trim()) return;

    setCreating(true);
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('title', newTitle);
      formData.append('content', newContent);
      formData.append('postType', 'DISCUSSION');
      if (newLinkUrl.trim()) formData.append('linkUrl', newLinkUrl.trim());
      newMediaFiles.forEach(file => formData.append('media', file));

      const response = await fetch(`${API_URL}/posts`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (response.ok) {
        setNewTitle('');
        setNewContent('');
        setNewMediaFiles([]);
        setNewMediaPreviews([]);
        setNewLinkUrl('');
        setShowNewLinkInput(false);
        setShowCreateModal(false);
        fetchAllDiscussions();
      }
    } catch (error) {
      console.error('Error creating discussion:', error);
    } finally {
      setCreating(false);
    }
  };

  const handleAddReply = async (discussionId: string, parentId?: string) => {
    if (!replyContent.trim()) return;

    setSubmittingReply(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/posts/${discussionId}/comments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          content: replyContent,
          parentId: parentId
        })
      });

      if (response.ok) {
        setReplyContent('');
        setReplyingTo(null);
        // Refresh the discussions to show new reply
        if (activeTab === 'browse') {
          fetchAllDiscussions();
        } else {
          fetchMyDiscussions();
        }
      }
    } catch (error) {
      console.error('Error adding reply:', error);
    } finally {
      setSubmittingReply(false);
    }
  };

  const fetchLikedDiscussionIds = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const response = await fetch(`${API_URL}/posts/liked-ids`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (response.ok) {
        const data = await response.json();
        setLikedDiscussions(new Set(data.likedIds || []));
      }
    } catch (error) {
      console.error('Error fetching liked discussions:', error);
    }
  };

  const handleToggleLike = async (discussionId: string) => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const response = await fetch(`${API_URL}/posts/${discussionId}/like`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (response.ok) {
        const wasLiked = likedDiscussions.has(discussionId);
        const newLiked = new Set(likedDiscussions);
        if (wasLiked) { newLiked.delete(discussionId); } else { newLiked.add(discussionId); }
        setLikedDiscussions(newLiked);
        const list = activeTab === 'browse' ? discussions : myDiscussions;
        const setter = activeTab === 'browse' ? setDiscussions : setMyDiscussions;
        setter(list.map(d => d.id === discussionId
          ? { ...d, likesCount: wasLiked ? d.likesCount - 1 : d.likesCount + 1 }
          : d
        ));
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleDeleteDiscussion = async (discussionId: string) => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const response = await fetch(`${API_URL}/posts/${discussionId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (response.ok) {
        setDiscussions(prev => prev.filter(d => d.id !== discussionId));
        setMyDiscussions(prev => prev.filter(d => d.id !== discussionId));
        toast.success('Discussion deleted');
      }
    } catch (error) {
      toast.error('Failed to delete discussion');
    }
  };

  const handleNewMediaSelect = (event: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const files = event.target.files;
    if (!files) return;
    const newFiles: File[] = [];
    const newPreviews: { url: string; type: 'image' | 'video'; name: string }[] = [];
    Array.from(files).slice(0, 8 - newMediaFiles.length).forEach(file => {
      newFiles.push(file);
      newPreviews.push({ url: URL.createObjectURL(file), type, name: file.name });
    });
    setNewMediaFiles(prev => [...prev, ...newFiles]);
    setNewMediaPreviews(prev => [...prev, ...newPreviews]);
    event.target.value = '';
  };

  const removeNewMedia = (index: number) => {
    if (newMediaPreviews[index].url) URL.revokeObjectURL(newMediaPreviews[index].url);
    setNewMediaFiles(prev => prev.filter((_, i) => i !== index));
    setNewMediaPreviews(prev => prev.filter((_, i) => i !== index));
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

  const getAuthorIcon = (type: string) => {
    switch (type) {
      case 'PROFESSOR': return User;
      case 'STUDENT': return GraduationCap;
      case 'BUSINESS': return Building2;
      default: return User;
    }
  };

  const getAuthorBadgeColor = (type: string) => {
    switch (type) {
      case 'PROFESSOR': return 'bg-purple-100 text-purple-700';
      case 'STUDENT': return 'bg-blue-100 text-blue-700';
      case 'BUSINESS': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const renderDiscussionCard = (discussion: Discussion, index = 0) => {
    const isExpanded = expandedDiscussion === discussion.id;
    const isLiked = likedDiscussions.has(discussion.id);
    const isMenuOpen = openMenuDiscussionId === discussion.id;
    const AuthorIcon = getAuthorIcon(discussion.authorType);
    const authorRole = discussion.authorType?.toLowerCase() as 'student' | 'professor' | 'business';
    const isOwn = discussion.author?.id === currentUser?.id;

    const handleAuthorClick = () => {
      if (onViewProfile && discussion.author?.id) {
        onViewProfile(discussion.author.id, authorRole);
      }
    };

    return (
      <motion.div
        key={discussion.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: Math.min(index * 0.07, 0.5), ease: 'easeOut' }}
        className="bg-white rounded-2xl overflow-hidden hover:shadow-lg transition-all duration-200 max-w-full"
        style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}
      >
        {/* Discussion Header */}
        <div className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4 flex-1">
              {/* Author Avatar */}
              {(() => {
                const ringGrad = discussion.authorType === 'PROFESSOR' ? 'from-purple-500 to-purple-700' :
                                 discussion.authorType === 'BUSINESS' ? 'from-green-500 to-green-700' :
                                 'from-blue-500 to-blue-700';
                return (
                  <div
                    className={`w-14 h-14 rounded-full p-[3px] bg-gradient-to-br ${ringGrad} flex-shrink-0 cursor-pointer`}
                    onClick={handleAuthorClick}
                  >
                    <div className="w-full h-full rounded-full overflow-hidden bg-gray-100">
                      {discussion.author?.avatar ? (
                        <img
                          src={discussion.author.avatar}
                          alt={discussion.author.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-500 to-amber-600">
                          <span className="text-white font-bold text-lg">
                            {discussion.author?.name?.[0]?.toUpperCase() || 'U'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              <div className="flex-1 min-w-0">
                {/* Author Info */}
                <div className="flex items-center space-x-2 mb-1">
                  <span
                    className="text-[1.13rem] font-semibold text-gray-900 hover:text-amber-600 cursor-pointer transition-colors"
                    onClick={handleAuthorClick}
                  >
                    {discussion.author?.name || 'Unknown'}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[0.83rem] font-medium flex items-center space-x-1 ${getAuthorBadgeColor(discussion.authorType)}`}>
                    <AuthorIcon className="h-3 w-3" />
                    <span className="capitalize">{discussion.authorType?.toLowerCase()}</span>
                  </span>
                </div>
                <p className="text-[0.92rem] text-teal-600 mb-2">
                  {discussion.author?.subtitle} • {getTimeAgo(discussion.createdAt)}
                </p>

                {/* Discussion Title */}
                <h3 className="text-[1.38rem] font-semibold text-gray-900 mb-2 hover:text-amber-600 cursor-pointer transition-colors break-words" style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
                  {truncate(sanitizeText(discussion.title || ''), CONTENT_LIMITS.DISCUSSION_TITLE_DISPLAY)}
                </h3>

                {/* Discussion Content Preview */}
                <p
                  className="text-[1.09rem] text-gray-600 leading-relaxed break-words"
                  style={{ wordBreak: 'break-word', overflowWrap: 'anywhere', ...((!isExpanded) ? { display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' as const, overflow: 'hidden' } : {}) }}
                >
                  {isExpanded
                    ? sanitizeText(discussion.content || '')
                    : truncate(sanitizeText(discussion.content || ''), CONTENT_LIMITS.DISCUSSION_CONTENT_DISPLAY)}
                </p>
                {!isExpanded && sanitizeText(discussion.content || '').length > CONTENT_LIMITS.DISCUSSION_CONTENT_DISPLAY && (
                  <button
                    onClick={() => setExpandedDiscussion(discussion.id)}
                    className="mt-1 text-sm text-amber-600 hover:text-amber-700 font-medium"
                  >
                    Read more
                  </button>
                )}
              </div>
            </div>

            {/* 3-dot menu */}
            <div className="relative">
              <button
                onClick={() => setOpenMenuDiscussionId(isMenuOpen ? null : discussion.id)}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <MoreHorizontal className="h-5 w-5 text-gray-500" />
              </button>
              {isMenuOpen && (
                <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-lg border border-gray-200 py-1 z-10 min-w-[150px]">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`${window.location.origin}/discussions/${discussion.id}`).then(() => toast.success('Link copied'));
                      setOpenMenuDiscussionId(null);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                  >
                    <Copy className="h-4 w-4" />
                    <span>Copy link</span>
                  </button>
                  {isOwn && (
                    <button
                      onClick={() => { handleDeleteDiscussion(discussion.id); setOpenMenuDiscussionId(null); }}
                      className="w-full px-4 py-2 text-left text-sm text-amber-600 hover:bg-amber-50 flex items-center space-x-2"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Stats & Actions */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => handleToggleLike(discussion.id)}
                className={`flex items-center space-x-2 transition-colors ${isLiked ? 'text-amber-600' : 'text-gray-500 hover:text-amber-600'}`}
              >
                <Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
                <span className="text-[0.92rem] font-medium">{discussion.likesCount || 0}</span>
              </button>
              <button
                onClick={() => setExpandedDiscussion(isExpanded ? null : discussion.id)}
                className="flex items-center space-x-2 text-gray-500 hover:text-blue-600 transition-colors"
              >
                <MessageSquare className="h-5 w-5" />
                <span className="text-[0.92rem] font-medium">{discussion.commentsCount || 0} replies</span>
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
            </div>

            <button
              onClick={() => {
                setReplyingTo({ discussionId: discussion.id });
                setExpandedDiscussion(discussion.id);
              }}
              className="flex items-center space-x-2 px-4 py-2 bg-amber-50 text-amber-600 rounded-full hover:bg-amber-100 transition-colors text-[0.92rem] font-medium"
            >
              <Reply className="h-4 w-4" />
              <span>Reply</span>
            </button>
          </div>
        </div>

        {/* Expanded Replies Section */}
        {isExpanded && (
          <div className="border-t border-gray-100 bg-gray-50">
            {/* Reply Input */}
            {replyingTo?.discussionId === discussion.id && !replyingTo.commentId && (
              <div className="p-4 border-b border-gray-200 bg-white">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                    {currentUser?.photoUrl || currentUser?.imageUrl || currentUser?.profileImageUrl ? (
                      <img
                        src={currentUser.photoUrl || currentUser.imageUrl || currentUser.profileImageUrl}
                        alt="You"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-500 to-amber-600">
                        <span className="text-white font-bold text-sm">
                          {(currentUser?.fullName || currentUser?.companyName || 'U')[0]?.toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <textarea
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      placeholder="Write your reply..."
                      rows={3}
                      maxLength={CONTENT_LIMITS.COMMENT_INPUT}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 resize-none"
                    />
                    <div className="flex items-center justify-end space-x-2 mt-2">
                      <button
                        onClick={() => {
                          setReplyingTo(null);
                          setReplyContent('');
                        }}
                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors text-sm font-medium"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleAddReply(discussion.id)}
                        disabled={!replyContent.trim() || submittingReply}
                        className="px-4 py-2 text-white rounded-xl transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                        style={{ background: 'linear-gradient(135deg, #e02035, #c0152a)' }}
                      >
                        <Send className="h-4 w-4" />
                        <span>{submittingReply ? 'Posting...' : 'Post Reply'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Replies List */}
            <div className="divide-y divide-gray-200">
              {discussion.comments && discussion.comments.length > 0 ? (
                discussion.comments.map((comment) => (
                  <div key={comment.id} className="p-4">
                    {/* Comment */}
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                        {comment.author?.avatar ? (
                          <img
                            src={comment.author.avatar}
                            alt={comment.author.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-400 to-gray-500">
                            <span className="text-white font-bold text-sm">
                              {comment.author?.name?.[0]?.toUpperCase() || 'U'}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-medium text-gray-900 text-sm">
                            {comment.author?.name || 'Unknown'}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${getAuthorBadgeColor(comment.authorType)}`}>
                            {comment.authorType?.toLowerCase()}
                          </span>
                          <span className="text-xs text-gray-400">
                            {getTimeAgo(comment.createdAt)}
                          </span>
                        </div>
                        <p className="text-gray-700 text-sm leading-relaxed">
                          {comment.content}
                        </p>
                        <button
                          onClick={() => setReplyingTo({ discussionId: discussion.id, commentId: comment.id })}
                          className="mt-2 text-xs text-gray-500 hover:text-amber-600 font-medium flex items-center space-x-1"
                        >
                          <Reply className="h-3 w-3" />
                          <span>Reply</span>
                        </button>

                        {/* Reply Input for Comment */}
                        {replyingTo?.discussionId === discussion.id && replyingTo.commentId === comment.id && (
                          <div className="mt-3 flex items-start space-x-2">
                            <textarea
                              value={replyContent}
                              onChange={(e) => setReplyContent(e.target.value)}
                              placeholder="Write your reply..."
                              rows={2}
                              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 resize-none text-sm"
                            />
                            <div className="flex flex-col space-y-1">
                              <button
                                onClick={() => handleAddReply(discussion.id, comment.id)}
                                disabled={!replyContent.trim() || submittingReply}
                                className="p-2 text-white rounded-lg transition-colors disabled:opacity-50"
                                style={{ background: 'linear-gradient(135deg, #e02035, #c0152a)' }}
                              >
                                <Send className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setReplyingTo(null);
                                  setReplyContent('');
                                }}
                                className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Nested Replies */}
                        {comment.replies && comment.replies.length > 0 && (
                          <div className="mt-3 ml-4 pl-4 border-l-2 border-gray-200 space-y-3">
                            {comment.replies.map((reply) => (
                              <div key={reply.id} className="flex items-start space-x-2">
                                <div className="w-6 h-6 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                                  {reply.author?.avatar ? (
                                    <img
                                      src={reply.author.avatar}
                                      alt={reply.author.name}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-400 to-gray-500">
                                      <span className="text-white font-bold text-xs">
                                        {reply.author?.name?.[0]?.toUpperCase() || 'U'}
                                      </span>
                                    </div>
                                  )}
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center space-x-2 mb-0.5">
                                    <span className="font-medium text-gray-900 text-xs">
                                      {reply.author?.name || 'Unknown'}
                                    </span>
                                    <span className="text-xs text-gray-400">
                                      {getTimeAgo(reply.createdAt)}
                                    </span>
                                  </div>
                                  <p className="text-gray-700 text-xs leading-relaxed">
                                    {reply.content}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No replies yet. Be the first to respond!</p>
                </div>
              )}
            </div>
          </div>
        )}
      </motion.div>
    );
  };

  const displayDiscussions = activeTab === 'browse' ? discussions : myDiscussions;

  return (
    <div className="space-y-6">
      {/* Header card */}
      <div className="bg-white rounded-3xl overflow-hidden" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
        <div className="p-6" style={{ background: 'linear-gradient(135deg, #faf5ff 0%, #ede9fe 100%)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center shadow-sm" style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)' }}>
                <MessageSquare className="h-[1.3rem] w-[1.3rem] text-white" />
              </div>
              <div>
                <h2 className="text-[1.38rem] font-cal font-bold text-purple-900">Discussions</h2>
                <p className="text-[1.09rem] text-purple-700/70">Join conversations and share knowledge</p>
              </div>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center space-x-2 px-5 py-2 text-white rounded-full transition-colors font-medium"
              style={{ background: 'linear-gradient(135deg, #F5A623, #e8941a)' }}
            >
              <Plus className="h-4 w-4" />
              <span>Start Discussion</span>
            </button>
          </div>
        </div>
        {/* Tabs */}
        <div className="px-6 py-4 flex items-center gap-3">
          <button
            onClick={() => setActiveTab('browse')}
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-[1.09rem] font-semibold transition-colors ${
              activeTab === 'browse'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Search className="h-4 w-4" />
            <span>Browse Discussions</span>
          </button>
          <button
            onClick={() => setActiveTab('my-discussions')}
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-[1.09rem] font-semibold transition-colors ${
              activeTab === 'my-discussions'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            <span>My Discussions</span>
          </button>
        </div>
      </div>

      {/* Content card */}
      <div className="bg-white rounded-3xl overflow-hidden" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
      <div className="p-6">
        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search discussions by topic or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
            />
          </div>
          <div className="relative">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2 px-4 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <Filter className="h-5 w-5 text-gray-500" />
              <span className="font-medium text-gray-700">Filters</span>
              <ChevronDown className={`h-4 w-4 text-gray-500 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>

            {showFilters && (
              <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-10">
                <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase">Sort by</div>
                {[
                  { value: 'recent', label: 'Most Recent' },
                  { value: 'popular', label: 'Most Popular' },
                  { value: 'mostReplies', label: 'Most Replies' }
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setSortBy(option.value as any);
                      setShowFilters(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition-colors ${
                      sortBy === option.value ? 'text-amber-600 bg-amber-50' : 'text-gray-700'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Discussions List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-gray-50 rounded-2xl p-6 animate-pulse">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                  <div className="flex-1 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-16 bg-gray-200 rounded w-full"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : displayDiscussions.length === 0 ? (
          <div className="py-12 text-center">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="h-8 w-8 text-amber-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {activeTab === 'browse' ? 'No Discussions Yet' : 'You Haven\'t Started Any Discussions'}
            </h3>
            <p className="text-gray-600 mb-6">
              {activeTab === 'browse'
                ? 'Be the first to start a discussion and share your thoughts!'
                : 'Start a discussion to engage with the community.'
              }
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-3 text-white rounded-xl transition-colors font-medium"
              style={{ background: 'linear-gradient(135deg, #e02035, #c0152a)' }}
            >
              Start Discussion
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {displayDiscussions.map((discussion, index) => renderDiscussionCard(discussion, index))}
          </div>
        )}
      </div>
      </div>

      {/* Create Discussion Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900 font-cal">Start a New Discussion</h2>
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setNewTitle('');
                    setNewContent('');
                  }}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Discussion Title
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="What would you like to discuss?"
                  maxLength={CONTENT_LIMITS.DISCUSSION_TITLE_INPUT}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
                <p className="mt-1 text-xs text-gray-400 text-right">{newTitle.length}/{CONTENT_LIMITS.DISCUSSION_TITLE_INPUT}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Provide more details about your discussion topic..."
                  rows={5}
                  maxLength={CONTENT_LIMITS.DISCUSSION_CONTENT_INPUT}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 resize-none"
                />
                <p className="mt-1 text-xs text-gray-400 text-right">{newContent.length}/{CONTENT_LIMITS.DISCUSSION_CONTENT_INPUT}</p>
              </div>

              {/* Media Previews */}
              {newMediaPreviews.length > 0 && (
                <div className={`grid gap-2 max-h-48 overflow-hidden rounded-xl ${
                  newMediaPreviews.length === 1 ? 'grid-cols-1' :
                  newMediaPreviews.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
                }`}>
                  {newMediaPreviews.map((preview, index) => (
                    <div key={index} className="relative group">
                      {preview.type === 'video' ? (
                        <div className="relative aspect-video bg-gray-900 rounded-xl overflow-hidden">
                          <video src={preview.url} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-10 h-10 bg-white/80 rounded-full flex items-center justify-center">
                              <Play className="h-5 w-5 text-gray-900 ml-0.5" />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <img src={preview.url} alt="" className="w-full aspect-square object-cover rounded-xl" />
                      )}
                      <button
                        onClick={() => removeNewMedia(index)}
                        className="absolute top-1.5 right-1.5 p-1 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Link Input */}
              {showNewLinkInput && (
                <div className="flex items-center space-x-2">
                  <div className="flex-1 relative">
                    <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="url"
                      placeholder="Paste a URL..."
                      value={newLinkUrl}
                      onChange={(e) => setNewLinkUrl(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm"
                    />
                  </div>
                  <button onClick={() => { setShowNewLinkInput(false); setNewLinkUrl(''); }} className="p-2 text-gray-400 hover:text-gray-600">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Upload Buttons */}
              <div className="flex items-center space-x-2 pt-2 border-t border-gray-100">
                <span className="text-xs text-gray-500 font-medium">Add to discussion:</span>
                <button
                  onClick={() => newImageInputRef.current?.click()}
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
                >
                  <Image className="h-4 w-4" />
                  <span>Photo</span>
                </button>
                <button
                  onClick={() => newVideoInputRef.current?.click()}
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium"
                >
                  <Video className="h-4 w-4" />
                  <span>Video</span>
                </button>
                <button
                  onClick={() => setShowNewLinkInput(true)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-orange-50 text-orange-600 rounded-lg hover:bg-orange-100 transition-colors text-sm font-medium"
                >
                  <Link2 className="h-4 w-4" />
                  <span>Link</span>
                </button>
              </div>

              {/* Hidden file inputs */}
              <input ref={newImageInputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleNewMediaSelect(e, 'image')} />
              <input ref={newVideoInputRef} type="file" accept="video/*" className="hidden" onChange={(e) => handleNewMediaSelect(e, 'video')} />
            </div>

            <div className="p-6 border-t border-gray-100 flex items-center justify-end space-x-3">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setNewTitle('');
                  setNewContent('');
                  setNewMediaFiles([]);
                  setNewMediaPreviews([]);
                  setNewLinkUrl('');
                  setShowNewLinkInput(false);
                }}
                className="px-6 py-2.5 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateDiscussion}
                disabled={!newTitle.trim() || !newContent.trim() || creating}
                className="px-6 py-2.5 text-white rounded-xl transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: 'linear-gradient(135deg, #e02035, #c0152a)' }}
              >
                {creating ? 'Creating...' : 'Start Discussion'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiscussionsSection;
