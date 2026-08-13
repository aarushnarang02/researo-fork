import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Image as ImageIcon, 
  FileText, 
  Calendar,
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Bookmark
} from 'lucide-react';

interface UserData {
  id: string;
  name?: string;
  fullName?: string;
  companyName?: string;
  email: string;
  role: 'student' | 'professor' | 'business';
  photoUrl?: string;
  imageUrl?: string;
  profileImageUrl?: string;
}

interface Post {
  id: string;
  author: {
    name: string;
    role: string;
    avatar?: string;
    title?: string;
  };
  content: string;
  images?: string[];
  document?: string;
  timestamp: string;
  likes: number;
  comments: number;
  shares: number;
  isLiked: boolean;
  isBookmarked: boolean;
  type: 'text' | 'image' | 'document' | 'research' | 'project';
}

interface MainFeedProps {
  currentUser: UserData;
  onCreatePost: () => void;
  activeTab: string;
}

const MainFeed = ({ currentUser, onCreatePost, activeTab }: MainFeedProps) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchPosts();
  }, [activeTab, filter]);

  const fetchPosts = async () => {
    setLoading(true);
    // Simulate API call - replace with actual API
    setTimeout(() => {
      setPosts(mockPosts);
      setLoading(false);
    }, 1000);
  };

  const handleLike = (postId: string) => {
    setPosts(posts.map(post => 
      post.id === postId 
        ? { 
            ...post, 
            isLiked: !post.isLiked,
            likes: post.isLiked ? post.likes - 1 : post.likes + 1
          }
        : post
    ));
  };

  const handleBookmark = (postId: string) => {
    setPosts(posts.map(post => 
      post.id === postId 
        ? { ...post, isBookmarked: !post.isBookmarked }
        : post
    ));
  };

  const getUserDisplayName = () => {
    return currentUser.fullName || currentUser.name || currentUser.companyName || 'User';
  };

  const getUserAvatar = () => {
    return currentUser.photoUrl || currentUser.imageUrl || currentUser.profileImageUrl;
  };

  const filterOptions = [
    { id: 'all', label: 'All Posts' },
    { id: 'research', label: 'Research' },
    { id: 'projects', label: 'Projects' },
    { id: 'discussions', label: 'Discussions' },
    { id: 'opportunities', label: 'Opportunities' },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="animate-pulse">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-32"></div>
                  <div className="h-3 bg-gray-200 rounded w-24"></div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Create Post Card - LinkedIn Style */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center overflow-hidden">
            {getUserAvatar() ? (
              <img
                src={getUserAvatar()}
                alt={getUserDisplayName()}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-white text-lg font-semibold">
                {getUserDisplayName().charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <button
            onClick={onCreatePost}
            className="flex-1 text-left px-6 py-4 bg-gray-50 hover:bg-gray-100 rounded-full text-gray-600 font-medium transition-colors border-2 border-transparent hover:border-purple-200"
          >
            Share your thoughts, {getUserDisplayName()}...
          </button>
        </div>
        
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
          <button
            onClick={onCreatePost}
            className="flex items-center space-x-3 px-6 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-700 rounded-lg transition-all duration-200 font-medium"
          >
            <ImageIcon className="h-5 w-5 text-blue-500" />
            <span>Photo</span>
          </button>
          <button
            onClick={onCreatePost}
            className="flex items-center space-x-3 px-6 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-700 rounded-lg transition-all duration-200 font-medium"
          >
            <FileText className="h-5 w-5 text-green-500" />
            <span>Document</span>
          </button>
          <button
            onClick={onCreatePost}
            className="flex items-center space-x-3 px-6 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-700 rounded-lg transition-all duration-200 font-medium"
          >
            <Calendar className="h-5 w-5 text-orange-500" />
            <span>Event</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs - LinkedIn Style */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex space-x-2 overflow-x-auto">
          {filterOptions.map((option) => (
            <button
              key={option.id}
              onClick={() => setFilter(option.id)}
              className={`px-6 py-3 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
                filter === option.id
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg'
                  : 'text-gray-700 hover:text-purple-700 hover:bg-purple-50 border border-gray-200'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Posts Feed */}
      <div className="space-y-4">
        {posts.map((post) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200"
          >
            {/* Post Header */}
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center overflow-hidden">
                    {post.author.avatar ? (
                      <img
                        src={post.author.avatar}
                        alt={post.author.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-white text-lg font-semibold">
                        {post.author.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 text-base">
                      {post.author.name}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {post.author.title} • {post.timestamp}
                    </p>
                  </div>
                </div>
                <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                  <MoreHorizontal className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Post Content */}
            <div className="p-6">
              <p className="text-gray-800 text-base leading-relaxed mb-4">
                {post.content}
              </p>
              
              {/* Post Images */}
              {post.images && post.images.length > 0 && (
                <div className="mb-4">
                  <img
                    src={post.images[0]}
                    alt="Post content"
                    className="w-full rounded-xl border border-gray-200"
                  />
                </div>
              )}
              
              {/* Post Document */}
              {post.document && (
                <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                  <div className="flex items-center space-x-4">
                    <FileText className="h-10 w-10 text-blue-600" />
                    <div>
                      <p className="font-semibold text-gray-900">Research Paper</p>
                      <p className="text-sm text-gray-600">{post.document}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Post Actions */}
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-8">
                  <button
                    onClick={() => handleLike(post.id)}
                    className={`flex items-center space-x-2 text-sm font-medium transition-all duration-200 ${
                      post.isLiked
                        ? 'text-amber-600'
                        : 'text-gray-600 hover:text-amber-600'
                    }`}
                  >
                    <Heart className={`h-5 w-5 ${post.isLiked ? 'fill-current' : ''}`} />
                    <span>{post.likes}</span>
                  </button>
                  
                  <button className="flex items-center space-x-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
                    <MessageCircle className="h-5 w-5" />
                    <span>{post.comments}</span>
                  </button>
                  
                  <button className="flex items-center space-x-2 text-sm font-medium text-gray-600 hover:text-green-600 transition-colors">
                    <Share2 className="h-5 w-5" />
                    <span>{post.shares}</span>
                  </button>
                </div>
                
                <button
                  onClick={() => handleBookmark(post.id)}
                  className={`p-2 rounded-lg transition-colors ${
                    post.isBookmarked
                      ? 'text-purple-600 bg-purple-50'
                      : 'text-gray-600 hover:text-purple-600 hover:bg-purple-50'
                  }`}
                >
                  <Bookmark className={`h-5 w-5 ${post.isBookmarked ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// Mock data for demonstration
const mockPosts: Post[] = [
  {
    id: '1',
    author: {
      name: 'Dr. Sarah Chen',
      role: 'Professor',
      title: 'Professor of Computer Science at MIT',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face'
    },
    content: 'Excited to share our latest breakthrough in quantum computing! Our team has successfully demonstrated a 50-qubit quantum processor with 99.9% fidelity. This could revolutionize cryptography and optimization problems. Looking forward to collaborating with researchers interested in quantum applications.',
    images: ['https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600&h=400&fit=crop'],
    timestamp: '2 hours ago',
    likes: 45,
    comments: 12,
    shares: 8,
    isLiked: false,
    isBookmarked: false,
    type: 'research'
  },
  {
    id: '2',
    author: {
      name: 'Alex Rodriguez',
      role: 'Student',
      title: 'PhD Student in Bioengineering at Stanford',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'
    },
    content: 'Just submitted my thesis on CRISPR gene editing applications in treating rare genetic disorders. Three years of research culminating in potential treatments for patients worldwide. Grateful to my mentors and the research community for their support!',
    document: 'CRISPR_Gene_Editing_Thesis_2024.pdf',
    timestamp: '5 hours ago',
    likes: 32,
    comments: 18,
    shares: 6,
    isLiked: true,
    isBookmarked: true,
    type: 'research'
  },
  {
    id: '3',
    author: {
      name: 'TechNova Industries',
      role: 'Business',
      title: 'Biotechnology Company',
      avatar: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=150&h=150&fit=crop'
    },
    content: 'We\'re launching a new research partnership program! Looking for PhD students and postdocs interested in AI-driven drug discovery. Offering full funding, mentorship, and potential career opportunities. Applications open until March 31st.',
    images: ['https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=600&h=400&fit=crop'],
    timestamp: '1 day ago',
    likes: 67,
    comments: 25,
    shares: 15,
    isLiked: false,
    isBookmarked: false,
    type: 'project'
  }
];

export default MainFeed;