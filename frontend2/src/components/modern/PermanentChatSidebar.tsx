import { useState } from 'react';
import { Search, MoreHorizontal, Phone, Video, Send } from 'lucide-react';

interface Message {
  id: number;
  sender: string;
  content: string;
  time: string;
  avatar: string;
  online: boolean;
}

const PermanentChatSidebar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChat, setSelectedChat] = useState<number | null>(1);
  const [newMessage, setNewMessage] = useState('');

  const conversations: Message[] = [
    {
      id: 1,
      sender: 'Alex Martinez',
      content: 'Thanks for sharing that article!',
      time: '2m',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      online: true,
    },
    {
      id: 2,
      sender: 'Jessica Wong',
      content: 'See you at the meeting tomorrow',
      time: '15m',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
      online: false,
    },
    {
      id: 3,
      sender: 'Marcus Johnson',
      content: 'Great work on the presentation!',
      time: '1h',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      online: true,
    },
    {
      id: 4,
      sender: 'Sarah Kim',
      content: 'Can we schedule a call next week?',
      time: '3h',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
      online: false,
    },
    {
      id: 5,
      sender: 'David Park',
      content: 'Sounds good!',
      time: '5h',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
      online: true,
    },
  ];

  const messages = [
    { sender: 'Alex Martinez', content: 'Hey! How are you doing?', time: '10:30 AM', isOwn: false },
    { sender: 'You', content: 'I\'m good, thanks! Just working on some new designs.', time: '10:32 AM', isOwn: true },
    { sender: 'Alex Martinez', content: 'That sounds exciting! I saw your latest post about the design system.', time: '10:33 AM', isOwn: false },
    { sender: 'Alex Martinez', content: 'Thanks for sharing that article!', time: '10:35 AM', isOwn: false },
  ];

  const onlineCount = conversations.filter(c => c.online).length;

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      // Here you would typically send the message to your backend
      setNewMessage('');
    }
  };

  return (
    <div className="fixed right-0 top-0 h-screen w-[360px] bg-white border-l border-gray-200 flex flex-col">
      {/* Messages Header */}
      <div className="bg-gradient-to-r from-violet-600 to-purple-600 text-white p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Messages</h2>
          <div className="flex items-center space-x-2">
            <MoreHorizontal className="h-5 w-5 cursor-pointer" />
          </div>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/70" />
          <input
            type="text"
            placeholder="Search messages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/20 border border-white/30 rounded-xl placeholder-white/70 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
          />
        </div>
        
        <div className="mt-4 flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
          <span className="text-sm text-white/90">{onlineCount} contacts online</span>
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {conversations.map((conversation) => (
          <div
            key={conversation.id}
            onClick={() => setSelectedChat(conversation.id)}
            className={`p-4 border-b border-gray-100 cursor-pointer transition-colors ${
              selectedChat === conversation.id ? 'bg-violet-50' : 'hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full overflow-hidden">
                  <img
                    src={conversation.avatar}
                    alt={conversation.sender}
                    className="w-full h-full object-cover"
                  />
                </div>
                {conversation.online && (
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 border-2 border-white rounded-full"></div>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900 truncate text-sm">
                    {conversation.sender}
                  </h3>
                  <span className="text-xs text-gray-500">{conversation.time}</span>
                  {conversation.id <= 2 && (
                    <div className="w-2 h-2 bg-violet-600 rounded-full ml-2"></div>
                  )}
                </div>
                <p className="text-sm text-gray-600 truncate mt-1">
                  {conversation.content}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Selected Chat Window (shown when a chat is selected) */}
      {selectedChat && (
        <div className="border-t border-gray-200 bg-gray-50">
          {/* Chat Header */}
          <div className="p-4 bg-white border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full overflow-hidden">
                  <img
                    src={conversations.find(c => c.id === selectedChat)?.avatar}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 text-sm">
                    {conversations.find(c => c.id === selectedChat)?.sender}
                  </h3>
                  <span className="text-xs text-green-600">Online</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-gray-500 cursor-pointer" />
                <Video className="h-4 w-4 text-gray-500 cursor-pointer" />
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="h-64 overflow-y-auto p-4 space-y-3">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.isOwn ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-3 py-2 rounded-2xl text-sm ${
                    message.isOwn
                      ? 'bg-violet-600 text-white'
                      : 'bg-white border border-gray-200 text-gray-900'
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}
          </div>

          {/* Message Input */}
          <div className="p-4 bg-white border-t border-gray-100">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                placeholder="Type a message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1 px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
              />
              <button
                onClick={handleSendMessage}
                className="p-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PermanentChatSidebar;