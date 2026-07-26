# Enhanced Chat System Implementation Guide

## Overview
This chat system supports three types of chats:
1. **Individual Chats**: One-on-one messaging between any two users
2. **Project Chats**: Group chats for project participants (Students, Professors, Industry)
3. **Custom Groups**: User-created group chats

## Database Schema Changes

### SQL Commands to Run in pgAdmin

Run these SQL commands in your pgAdmin to update your database schema:

```sql
-- 1. Add new enum for chat types
CREATE TYPE "ChatType" AS ENUM ('INDIVIDUAL', 'PROJECT', 'GROUP');

-- 2. Create ChatGroup table
CREATE TABLE "ChatGroup" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "imageUrl" TEXT,
    "createdById" TEXT NOT NULL,
    "createdByType" "UserRole" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ChatGroup_pkey" PRIMARY KEY ("id")
);

-- 3. Create ChatParticipant table
CREATE TABLE "ChatParticipant" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "userType" "UserRole" NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'member',
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "chatRoomId" TEXT,
    "groupId" TEXT,
    CONSTRAINT "ChatParticipant_pkey" PRIMARY KEY ("id")
);

-- 4. Alter existing ChatRoom table to add new fields
ALTER TABLE "ChatRoom" ALTER COLUMN "userOneId" DROP NOT NULL;
ALTER TABLE "ChatRoom" ALTER COLUMN "userOneType" DROP NOT NULL;
ALTER TABLE "ChatRoom" ALTER COLUMN "userTwoId" DROP NOT NULL;
ALTER TABLE "ChatRoom" ALTER COLUMN "userTwoType" DROP NOT NULL;
ALTER TABLE "ChatRoom" ADD COLUMN "chatType" "ChatType" NOT NULL DEFAULT 'INDIVIDUAL';
ALTER TABLE "ChatRoom" ADD COLUMN "projectId" TEXT;
ALTER TABLE "ChatRoom" ADD COLUMN "groupId" TEXT;
ALTER TABLE "ChatRoom" ADD COLUMN "name" TEXT;
ALTER TABLE "ChatRoom" ADD COLUMN "description" TEXT;

-- 5. Update Message table
ALTER TABLE "Message" ADD COLUMN "fileUrl" TEXT;
ALTER TABLE "Message" ADD COLUMN "fileType" TEXT;

-- 6. Add foreign key constraints
ALTER TABLE "ChatRoom" ADD CONSTRAINT "ChatRoom_projectId_fkey" 
    FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ChatRoom" ADD CONSTRAINT "ChatRoom_groupId_fkey" 
    FOREIGN KEY ("groupId") REFERENCES "ChatGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ChatParticipant" ADD CONSTRAINT "ChatParticipant_chatRoomId_fkey" 
    FOREIGN KEY ("chatRoomId") REFERENCES "ChatRoom"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ChatParticipant" ADD CONSTRAINT "ChatParticipant_groupId_fkey" 
    FOREIGN KEY ("groupId") REFERENCES "ChatGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- 7. Add unique constraints
ALTER TABLE "ChatParticipant" ADD CONSTRAINT "ChatParticipant_userId_chatRoomId_key" 
    UNIQUE ("userId", "chatRoomId");
ALTER TABLE "ChatParticipant" ADD CONSTRAINT "ChatParticipant_userId_groupId_key" 
    UNIQUE ("userId", "groupId");

-- 8. Add indexes for better performance
CREATE INDEX "ChatRoom_projectId_idx" ON "ChatRoom"("projectId");
CREATE INDEX "ChatRoom_groupId_idx" ON "ChatRoom"("groupId");
CREATE INDEX "ChatRoom_chatType_idx" ON "ChatRoom"("chatType");
CREATE INDEX "ChatParticipant_userId_idx" ON "ChatParticipant"("userId");
CREATE INDEX "ChatParticipant_chatRoomId_idx" ON "ChatParticipant"("chatRoomId");
CREATE INDEX "ChatParticipant_groupId_idx" ON "ChatParticipant"("groupId");
```

## Backend Files Created

### Controllers
- `backend/src/controllers/enhancedChatController.ts` - Main chat controller with all chat functionalities

### Routes
- Updated `backend/src/routes/chatRoutes.ts` - Enhanced routes for all chat types

## Frontend Components Created

### Core Chat Components
- `frontend2/src/components/Chat/ChatContainer.tsx` - Main chat system container
- `frontend2/src/components/Chat/ChatSidebar.tsx` - Chat sidebar with tabs for different chat types
- `frontend2/src/components/Chat/ChatWindow.tsx` - Individual chat windows
- `frontend2/src/components/Chat/CreateGroupModal.tsx` - Modal for creating group chats
- `frontend2/src/components/Chat/ProjectChatButton.tsx` - Button for project chats
- `frontend2/src/components/Chat/ChatUserButton.tsx` - Button for individual user chats

### Layout & Utilities
- `frontend2/src/components/layout/AppLayout.tsx` - Main app layout with chat integration
- `frontend2/src/hooks/useChat.ts` - Chat management hook
- `frontend2/src/lib/auth.ts` - Authentication utilities
- `frontend2/src/lib/chatNotifications.ts` - Chat notification helpers

## Features Implemented

### 1. Chat Sidebar (Right Side)
- **Three tabs**: Users (Individual), Projects, Groups
- **Search functionality** within each tab
- **Unread message counts** with badges
- **Online/offline status** for individual users
- **Create group button** for custom groups

### 2. Chat Windows
- **Multiple windows**: Up to 3 chat windows side by side
- **Minimize/restore**: Chat windows can be minimized to bottom bar
- **Message types**: Text messages with timestamp
- **File attachments**: Support for images and documents
- **Typing indicators**: Real-time typing status
- **Message history**: Scroll to load older messages

### 3. Individual Chats
- **One-on-one messaging** between any connected users
- **Profile integration**: Message button on user profiles
- **Connection-based**: Users can chat with their connections

### 4. Project Chats
- **Automatic creation**: Project chats created for all project participants
- **Role-based access**: Professor and Business as admins, Students as members
- **Project integration**: Easy access from project pages

### 5. Group Chats
- **Custom groups**: Users can create groups with their connections
- **Admin controls**: Group creators are admins
- **Member management**: Add/remove members
- **Group info**: Name, description, and member count

## Integration Points

### 1. User Profiles
- Added `ChatUserButton` component to profile pages
- Automatically detects if user can chat with profile owner
- Creates individual chat rooms on click

### 2. Project Pages
- Add `ProjectChatButton` component to project detail pages
- Only visible to project participants
- Creates project chat rooms automatically

### 3. Navigation
- Chat system integrated into main app layout
- Persistent across all authenticated pages
- Respects user authentication state

## Usage Instructions

### For Users
1. **Access Chat**: Click the message icon in bottom-right corner
2. **Individual Chats**: Go to "Users" tab, click on any connection
3. **Project Chats**: Go to "Projects" tab, see all project discussions
4. **Create Groups**: Go to "Groups" tab, click "Create Group"
5. **Multiple Windows**: Open multiple chats for easy switching
6. **Minimize**: Minimize chats to bottom bar when not actively using

### For Developers

#### Adding Chat to New Pages
```tsx
import ChatUserButton from '../components/Chat/ChatUserButton';
import ProjectChatButton from '../components/Chat/ProjectChatButton';

// For user profiles
<ChatUserButton
  targetUser={{
    id: user.id,
    type: user.role, // 'student' | 'professor' | 'business'
    name: user.fullName
  }}
/>

// For project pages
<ProjectChatButton
  project={projectData}
  onChatCreated={(chatRoom) => {
    // Handle chat creation
  }}
/>
```

#### Using Chat Hook
```tsx
import useChat from '../hooks/useChat';

const MyComponent = () => {
  const currentUser = getCurrentUser();
  const {
    unreadCount,
    createIndividualChat,
    createProjectChat,
    sendMessage,
    markMessagesAsRead
  } = useChat({
    userId: currentUser.id,
    userType: currentUser.role
  });

  // Use chat functions...
};
```

## API Endpoints

### Individual Chats
- `POST /api/chat/rooms` - Create/get individual chat room
- `GET /api/chat/rooms/:userId` - Get user's chat rooms

### Project Chats
- `POST /api/chat/rooms/project` - Create project chat room

### Group Chats
- `POST /api/chat/rooms/group` - Create group chat
- `POST /api/chat/groups/add-user` - Add user to group
- `POST /api/chat/groups/:groupId/leave` - Leave group

### Messages
- `POST /api/chat/messages` - Send message
- `GET /api/chat/messages` - Get chat messages
- `POST /api/chat/messages/read` - Mark messages as read
- `GET /api/chat/messages/unread/:userId` - Get unread count

## Next Steps

1. **Real-time Updates**: Implement WebSocket/Socket.io for real-time messaging
2. **File Uploads**: Add file upload functionality for attachments
3. **Message Reactions**: Add emoji reactions to messages
4. **Message Search**: Search within chat messages
5. **Voice/Video Calls**: Integrate calling features
6. **Push Notifications**: Browser and mobile push notifications
7. **Message Encryption**: End-to-end encryption for privacy
8. **Chat Backup**: Export/backup chat histories

## Troubleshooting

### Common Issues
1. **Chat not showing**: Ensure user is authenticated
2. **Messages not sending**: Check API endpoints and authentication
3. **Unread counts not updating**: Verify chat hook integration
4. **Chat windows not positioning**: Check CSS z-index and positioning

### Database Issues
- Run migrations after schema changes
- Clear browser cache after updates
- Check foreign key constraints are properly set

This comprehensive chat system provides a solid foundation for real-time communication within your Probestem platform.