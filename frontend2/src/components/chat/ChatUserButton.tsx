import React from 'react';
import { MessageCircle } from 'lucide-react';
import { API_URL } from '../../constants';
import { getCurrentUser } from '../../lib/auth';
import toast from 'react-hot-toast';

interface ChatUserButtonProps {
  targetUser: {
    id: string;
    type: 'student' | 'professor' | 'business';
    name?: string;
  };
  onChatCreated?: (chatRoom: any) => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const ChatUserButton: React.FC<ChatUserButtonProps> = ({ 
  targetUser, 
  onChatCreated,
  className = "",
  size = 'md'
}) => {
  const currentUser = getCurrentUser();

  const createIndividualChat = async () => {
    if (!currentUser || !targetUser?.id || currentUser.id === targetUser.id) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/chat/rooms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userOneId: currentUser.id,
          userOneType: currentUser.role,
          userTwoId: targetUser.id,
          userTwoType: targetUser.type,
        }),
      });

      if (response.ok) {
        const chatRoom = await response.json();
        toast.success(`Chat with ${targetUser.name || 'user'} created!`);
        onChatCreated?.(chatRoom);
      } else {
        toast.error('Failed to create chat');
      }
    } catch (error) {
      console.error('Failed to create individual chat:', error);
      toast.error('Failed to create chat');
    }
  };

  // Don't show button if not authenticated or targeting self
  if (!currentUser || currentUser.id === targetUser.id) {
    return null;
  }

  const sizeClasses = {
    sm: 'p-2 text-sm',
    md: 'px-4 py-2',
    lg: 'px-6 py-3 text-lg'
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  };

  return (
    <button
      onClick={createIndividualChat}
      className={`flex items-center space-x-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors ${sizeClasses[size]} ${className}`}
      title={`Message ${targetUser.name || 'user'}`}
    >
      <MessageCircle className={iconSizes[size]} />
      <span>Message</span>
    </button>
  );
};

export default ChatUserButton;