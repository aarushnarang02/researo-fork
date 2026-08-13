import { useState } from 'react';
import { Heart, MessageCircle, Repeat2, Send, Bookmark, MoreHorizontal } from 'lucide-react';

export interface Post {
  id: string;
  author: {
    name: string;
    title: string;
    avatar: string;
  };
  content: string;
  image?: string;
  timeAgo: string;
  likes: number;
  comments: number;
  reposts: number;
}

interface ModernFeedPostProps {
  post: Post;
}

const ModernFeedPost = ({ post }: ModernFeedPostProps) => {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likes, setLikes] = useState(post.likes);

  const handleLike = () => {
    setLiked(!liked);
    setLikes(liked ? likes - 1 : likes + 1);
  };

  const actions = [
    {
      icon: Heart,
      label: likes.toString(),
      active: liked,
      color: 'text-amber-500',
      hoverColor: 'hover:bg-amber-50',
      onClick: handleLike,
    },
    {
      icon: MessageCircle,
      label: post.comments.toString(),
      active: false,
      color: 'text-blue-500',
      hoverColor: 'hover:bg-blue-50',
      onClick: () => {},
    },
    {
      icon: Repeat2,
      label: post.reposts.toString(),
      active: false,
      color: 'text-green-500',
      hoverColor: 'hover:bg-green-50',
      onClick: () => {},
    },
    {
      icon: Send,
      label: '',
      active: false,
      color: 'text-gray-500',
      hoverColor: 'hover:bg-gray-50',
      onClick: () => {},
    },
  ];

  return (
    <article className="bg-white rounded-3xl border border-navy-300 hover:shadow-lg transition-all duration-200" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
      {/* Post Header */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-full overflow-hidden">
              <img
                src={post.author.avatar}
                alt={post.author.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 hover:text-amber-600 cursor-pointer transition-colors">
                {post.author.name}
              </h3>
              <p className="text-sm text-gray-600 leading-tight">
                {post.author.title}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {post.timeAgo}
              </p>
            </div>
          </div>
          <button className="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <MoreHorizontal className="h-5 w-5 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Post Content */}
      <div className="px-6 pb-4">
        <div className="text-gray-900 leading-relaxed whitespace-pre-line">
          {post.content}
        </div>
      </div>

      {/* Post Image */}
      {post.image && (
        <div className="px-6 pb-4">
          <div className="rounded-2xl overflow-hidden">
            <img
              src={post.image}
              alt="Post content"
              className="w-full h-auto object-cover"
            />
          </div>
        </div>
      )}

      {/* Post Actions */}
      <div className="px-6 py-4 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1">
            {actions.map((action, index) => {
              const Icon = action.icon;
              return (
                <button
                  key={index}
                  onClick={action.onClick}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-xl font-medium transition-all duration-200 ${
                    action.active ? `${action.color} bg-opacity-10` : 'text-gray-600'
                  } ${action.hoverColor}`}
                >
                  <Icon
                    className={`h-5 w-5 ${
                      action.active ? action.color : 'text-gray-500'
                    } ${action.active && action.icon === Heart ? 'fill-current' : ''}`}
                  />
                  {action.label && (
                    <span className="text-sm font-semibold">{action.label}</span>
                  )}
                </button>
              );
            })}
          </div>
          
          <button
            onClick={() => setSaved(!saved)}
            className={`p-2 rounded-xl transition-all duration-200 ${
              saved ? 'text-amber-600 bg-amber-50' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            <Bookmark className={`h-5 w-5 ${saved ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>
    </article>
  );
};

export default ModernFeedPost;