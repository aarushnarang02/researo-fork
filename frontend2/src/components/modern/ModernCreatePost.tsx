import { useState, useRef } from 'react';
import {
  Image,
  Video,
  Link2,
  X,
  Loader2,
  Play,
  FileText,
  Briefcase,
  GraduationCap,
  User,
  Building2,
  ChevronDown,
  MessageSquare
} from 'lucide-react';
import { API_URL } from '../../constants';
import { CONTENT_LIMITS } from '../../constants/contentLimits';
import { toast } from 'react-hot-toast';

type PostType = 'post' | 'discussion' | 'project';

interface ModernCreatePostProps {
  currentUser?: any;
  onPostCreated?: () => void;
  onCreateProject?: () => void;
  onCreateDiscussion?: () => void;
}

const ModernCreatePost: React.FC<ModernCreatePostProps> = ({ currentUser, onPostCreated, onCreateProject, onCreateDiscussion }) => {
  const [postType, setPostType] = useState<PostType>('post');
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [mediaPreviews, setMediaPreviews] = useState<{ url: string; type: 'image' | 'video' | 'heic'; name: string }[]>([]);
  const MAX_MEDIA = 8;
  const [linkUrl, setLinkUrl] = useState('');
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [youtubePreview, setYoutubePreview] = useState<{ id: string; thumbnail: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const canCreateProject = currentUser?.role === 'professor' || currentUser?.role === 'business' || currentUser?.role === 'student';

  const getUserAvatar = () => {
    if (currentUser?.photoUrl) return currentUser.photoUrl;
    if (currentUser?.imageUrl) return currentUser.imageUrl;
    if (currentUser?.profileImageUrl) return currentUser.profileImageUrl;
    return null;
  };

  const getUserName = () => {
    return currentUser?.fullName || currentUser?.companyName || currentUser?.name || 'User';
  };

  const extractYouTubeId = (url: string): string | null => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s?]+)/,
      /youtube\.com\/shorts\/([^&\s?]+)/
    ];
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  };

  const handleLinkChange = (url: string) => {
    setLinkUrl(url);
    const youtubeId = extractYouTubeId(url);
    if (youtubeId) {
      setYoutubePreview({
        id: youtubeId,
        thumbnail: `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
      });
    } else {
      setYoutubePreview(null);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const files = event.target.files;
    if (!files) return;

    const remaining = MAX_MEDIA - mediaFiles.length;
    if (remaining <= 0) {
      toast.error(`Maximum ${MAX_MEDIA} files allowed`);
      event.target.value = '';
      return;
    }

    const newFiles: File[] = [];
    const newPreviews: { url: string; type: 'image' | 'video' | 'heic'; name: string }[] = [];
    const allFiles = Array.from(files);

    allFiles.slice(0, remaining).forEach((file) => {
      const isHeic = /\.(heic|heif)$/i.test(file.name);
      if (type === 'image' && !file.type.startsWith('image/') && !isHeic) return;
      if (type === 'video' && !file.type.startsWith('video/')) return;

      newFiles.push(file);
      if (isHeic) {
        newPreviews.push({ url: '', type: 'heic', name: file.name });
      } else if (type === 'video') {
        newPreviews.push({ url: URL.createObjectURL(file), type: 'video', name: file.name });
      } else {
        newPreviews.push({ url: URL.createObjectURL(file), type: 'image', name: file.name });
      }
    });

    if (allFiles.length > remaining) {
      toast(`Maximum ${MAX_MEDIA} files allowed`, { icon: '⚠️' });
    }

    setMediaFiles([...mediaFiles, ...newFiles]);
    setMediaPreviews([...mediaPreviews, ...newPreviews]);
    event.target.value = '';
  };

  const removeMedia = (index: number) => {
    if (mediaPreviews[index].url) URL.revokeObjectURL(mediaPreviews[index].url);
    setMediaFiles(mediaFiles.filter((_, i) => i !== index));
    setMediaPreviews(mediaPreviews.filter((_, i) => i !== index));
  };

  const removeLinkPreview = () => {
    setLinkUrl('');
    setYoutubePreview(null);
    setShowLinkInput(false);
  };

  const handleSubmit = async () => {
    // For discussions, require both title and content
    if (postType === 'discussion') {
      if (!postTitle.trim() || !postContent.trim()) return;
    } else {
      if (!postContent.trim() && mediaFiles.length === 0 && !linkUrl) return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please log in to post');
        return;
      }

      const formData = new FormData();
      formData.append('content', postContent);
      formData.append('postType', postType === 'discussion' ? 'DISCUSSION' : 'POST');

      if (postType === 'discussion' && postTitle.trim()) {
        formData.append('title', postTitle);
      }

      if (linkUrl) {
        formData.append('linkUrl', linkUrl);
      }

      mediaFiles.forEach((file) => {
        formData.append('media', file);
      });

      const response = await fetch(`${API_URL}/posts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (response.ok) {
        // Clear form
        setPostTitle('');
        setPostContent('');
        setMediaFiles([]);
        setMediaPreviews([]);
        setLinkUrl('');
        setYoutubePreview(null);
        setShowLinkInput(false);

        // Notify parent based on post type
        if (postType === 'discussion' && onCreateDiscussion) {
          onCreateDiscussion();
        } else if (onPostCreated) {
          onPostCreated();
        }
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to create post');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = () => {
    if (onCreateProject) {
      onCreateProject();
    }
  };

  const avatar = getUserAvatar();
  const name = getUserName();
  const canPost = postType === 'discussion'
    ? (postTitle.trim() && postContent.trim())
    : (postContent.trim() || mediaFiles.length > 0 || linkUrl);

  const postTypes = [
    { id: 'post', label: 'Post', icon: FileText, description: 'Share an update or thought' },
    { id: 'discussion', label: 'Discussion', icon: MessageSquare, description: 'Start a discussion topic' },
    ...(canCreateProject ? [{ id: 'project', label: 'Project', icon: Briefcase, description: 'Start a research project' }] : [])
  ];

  const currentPostType = postTypes.find(t => t.id === postType) || postTypes[0];

  return (
    <div className="bg-white rounded-3xl overflow-hidden hover:shadow-lg transition-shadow duration-200" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(220,38,38,0.1), 0 4px 8px rgba(34,42,53,0.05)' }}>
      <div className="p-6">
        {/* User Avatar and Input */}
        <div className="flex items-start space-x-4">
          <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 bg-gray-100">
            {avatar ? (
              <img
                src={avatar}
                alt={name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-500 to-amber-600">
                <span className="text-white font-bold text-[1.13rem]">{name[0]?.toUpperCase()}</span>
              </div>
            )}
          </div>
          <div className="flex-1">
            {/* Post Type Selector */}
            <div className="relative mb-3">
              <button
                onClick={() => setShowTypeDropdown(!showTypeDropdown)}
                className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors text-[0.92rem] font-medium text-gray-700"
              >
                <currentPostType.icon className="h-[1.21rem] w-[1.21rem]" />
                <span>{currentPostType.label}</span>
                <ChevronDown className={`h-[1.21rem] w-[1.21rem] transition-transform ${showTypeDropdown ? 'rotate-180' : ''}`} />
              </button>

              {showTypeDropdown && (
                <div className="absolute top-full left-0 mt-1 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-10 min-w-[200px]">
                  {postTypes.map((type) => (
                    <button
                      key={type.id}
                      onClick={() => {
                        setPostType(type.id as PostType);
                        setShowTypeDropdown(false);
                      }}
                      className={`w-full flex items-center space-x-3 px-4 py-2.5 hover:bg-gray-50 transition-colors ${
                        postType === type.id ? 'bg-amber-50 text-amber-600' : 'text-gray-700'
                      }`}
                    >
                      <type.icon className="h-[1.21rem] w-[1.21rem]" />
                      <div className="text-left">
                        <div className="text-[1.09rem] font-medium">{type.label}</div>
                        <div className="text-[0.83rem] text-gray-500">{type.description}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Title Input for Discussions */}
            {postType === 'discussion' && (
              <>
                <input
                  type="text"
                  placeholder="Discussion title..."
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  maxLength={CONTENT_LIMITS.DISCUSSION_TITLE_INPUT}
                  className="w-full mb-1 pb-2 border-b border-gray-200 outline-none text-[1.38rem] font-bold placeholder-gray-400 text-gray-900"
                />
                <p className="text-[0.83rem] text-gray-400 text-right mb-1">{postTitle.length}/{CONTENT_LIMITS.DISCUSSION_TITLE_INPUT}</p>
              </>
            )}

            {/* Content Input */}
            <textarea
              placeholder={
                postType === 'project'
                  ? `What research project are you starting, ${name.split(' ')[0]}?`
                  : postType === 'discussion'
                  ? `Describe your discussion topic...`
                  : `What's on your mind, ${name.split(' ')[0]}?`
              }
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              rows={postType === 'discussion' ? 4 : 3}
              maxLength={postType === 'discussion' ? CONTENT_LIMITS.DISCUSSION_CONTENT_INPUT : CONTENT_LIMITS.POST_CONTENT_INPUT}
              className="w-full resize-none border-none outline-none text-[1.09rem] placeholder-gray-400 text-gray-900 leading-relaxed max-h-48 overflow-y-auto"
            />
            {postContent.length > 0 && (
              <p className="text-[0.83rem] text-gray-400 text-right mt-1">
                {postContent.length}/{postType === 'discussion' ? CONTENT_LIMITS.DISCUSSION_CONTENT_INPUT : CONTENT_LIMITS.POST_CONTENT_INPUT}
              </p>
            )}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-4 p-3 bg-amber-100 text-amber-700 rounded-lg text-[0.92rem]">
            {error}
          </div>
        )}

        {/* Media Previews */}
        {mediaPreviews.length > 0 && (
          <div className="mt-4 max-h-64 overflow-hidden rounded-xl">
            <div className={`grid gap-2 ${
              mediaPreviews.length === 1 ? 'grid-cols-1' :
              mediaPreviews.length === 2 ? 'grid-cols-2' :
              'grid-cols-3'
            }`}>
              {mediaPreviews.map((preview, index) => (
                <div key={index} className="relative group">
                  {preview.type === 'video' ? (
                    <div className="relative aspect-video bg-gray-900 rounded-xl overflow-hidden">
                      <video
                        src={preview.url}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-12 h-12 bg-white/80 rounded-full flex items-center justify-center">
                          <Play className="h-6 w-6 text-gray-900 ml-1" />
                        </div>
                      </div>
                    </div>
                  ) : preview.type === 'heic' ? (
                    <div className="aspect-square bg-gray-100 rounded-xl flex flex-col items-center justify-center space-y-1">
                      <Image className="h-8 w-8 text-gray-400" />
                      <span className="text-xs text-gray-500 text-center px-2 truncate w-full text-center">{preview.name}</span>
                      <span className="text-xs text-gray-400">HEIC</span>
                    </div>
                  ) : (
                    <img
                      src={preview.url}
                      alt={`Preview ${index + 1}`}
                      className="w-full aspect-square object-cover rounded-xl"
                    />
                  )}
                  <button
                    onClick={() => removeMedia(index)}
                    className="absolute top-2 right-2 p-1.5 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* YouTube Preview */}
        {youtubePreview && (
          <div className="mt-4 relative group">
            <div className="relative aspect-video bg-gray-900 rounded-xl overflow-hidden">
              <img
                src={youtubePreview.thumbnail}
                alt="YouTube Video"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 bg-amber-500 rounded-full flex items-center justify-center">
                  <Play className="h-8 w-8 text-white ml-1" />
                </div>
              </div>
            </div>
            <button
              onClick={removeLinkPreview}
              className="absolute top-2 right-2 p-1.5 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Link Input */}
        {showLinkInput && !youtubePreview && (
          <div className="mt-4 flex items-center space-x-2">
            <div className="flex-1 relative">
              <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="url"
                placeholder="Paste a YouTube link or any URL..."
                value={linkUrl}
                onChange={(e) => handleLinkChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-[1.09rem]"
              />
            </div>
            <button
              onClick={() => {
                setShowLinkInput(false);
                setLinkUrl('');
              }}
              className="p-2 text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* Hidden File Inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFileSelect(e, 'image')}
        />
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(e) => handleFileSelect(e, 'video')}
        />

        {/* Action Bar */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          {(postType === 'post' || postType === 'discussion') ? (
            /* Regular Post/Discussion Options */
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={mediaFiles.length >= MAX_MEDIA}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                    mediaFiles.length >= MAX_MEDIA
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-blue-50 hover:bg-blue-100 text-blue-600'
                  }`}
                >
                  <Image className="h-[1.21rem] w-[1.21rem]" />
                  <span className="text-[1.09rem] font-semibold">Photo</span>
                </button>

                <button
                  onClick={() => videoInputRef.current?.click()}
                  disabled={mediaFiles.length >= MAX_MEDIA}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                    mediaFiles.length >= MAX_MEDIA
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-green-50 hover:bg-green-100 text-green-600'
                  }`}
                >
                  <Video className="h-[1.21rem] w-[1.21rem]" />
                  <span className="text-[1.09rem] font-semibold">Video</span>
                </button>

                <button
                  onClick={() => setShowLinkInput(true)}
                  disabled={!!youtubePreview}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                    youtubePreview
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-orange-50 hover:bg-orange-100 text-orange-600'
                  }`}
                >
                  <Link2 className="h-[1.21rem] w-[1.21rem]" />
                  <span className="text-[1.09rem] font-semibold">Link</span>
                </button>
              </div>

              {/* Post/Discuss Button */}
              <button
                onClick={handleSubmit}
                disabled={!canPost || loading}
                className={`px-8 py-2.5 rounded-xl text-[1.09rem] font-semibold transition-all duration-200 flex items-center space-x-2 ${
                  canPost && !loading
                    ? 'bg-gradient-to-r from-amber-600 to-amber-700 hover:from-red-700 hover:to-red-800 text-white shadow-lg hover:shadow-xl'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                {loading && <Loader2 className="h-[1.21rem] w-[1.21rem] animate-spin" />}
                <span>{loading ? (postType === 'discussion' ? 'Posting...' : 'Posting...') : (postType === 'discussion' ? 'Start Discussion' : 'Post')}</span>
              </button>
            </div>
          ) : (
            /* Project Options */
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-[1.09rem] font-medium text-gray-600">Looking for:</span>
                <button
                  onClick={handleCreateProject}
                  className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-amber-50 text-amber-600 hover:bg-amber-100 transition-all text-[1.09rem] font-medium"
                >
                  <GraduationCap className="h-[1.21rem] w-[1.21rem]" />
                  <span>Students</span>
                </button>
                <button
                  onClick={handleCreateProject}
                  className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-purple-50 text-purple-600 hover:bg-purple-100 transition-all text-[1.09rem] font-medium"
                >
                  <User className="h-[1.21rem] w-[1.21rem]" />
                  <span>Professors</span>
                </button>
                <button
                  onClick={handleCreateProject}
                  className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-green-50 text-green-600 hover:bg-green-100 transition-all text-[1.09rem] font-medium"
                >
                  <Building2 className="h-[1.21rem] w-[1.21rem]" />
                  <span>Industries</span>
                </button>
              </div>

              {/* Start Project Button */}
              <button
                onClick={handleCreateProject}
                className="px-8 py-2.5 rounded-xl text-[1.09rem] font-semibold transition-all duration-200 flex items-center space-x-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-red-700 hover:to-red-800 text-white shadow-lg hover:shadow-xl"
              >
                <Briefcase className="h-[1.21rem] w-[1.21rem]" />
                <span>Start Project</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModernCreatePost;
