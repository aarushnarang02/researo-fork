// src/routes/chat.routes.ts
import express from 'express';
import {
  createOrGetChatRoom,
  createProjectChatRoom,
  createGroupChat,
  sendMessage,
  getChatMessages,
  markMessagesAsRead,
  getUnreadMessageCount,
  getUnreadMessagesWithDetails,
  getUserChats,
  deleteChatRoom,
  addUserToGroup,
  getOnlineUsers,
  leaveGroup,
  getAvailableUsers,
  promoteToAdmin,
  demoteToMember,
  kickUserFromGroup,
  getGroupMedia,
  updateGroupInfo
} from '../controllers/enhancedChatController';
import {
  blockUser,
  unblockUser,
  getBlockedUsers
} from '../controllers/chatController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = express.Router();

// Individual chat routes
router.post('/rooms', createOrGetChatRoom);
  
// Project chat routes
router.post('/rooms/project', createProjectChatRoom);

// Group chat routes
router.post('/rooms/group', createGroupChat);
router.post('/groups/add-user', addUserToGroup);
router.post('/groups/:groupId/leave', leaveGroup);
router.patch('/groups/:groupId/promote', promoteToAdmin);
router.patch('/groups/:groupId/demote', demoteToMember);
router.delete('/groups/:groupId/kick', kickUserFromGroup);
router.patch('/groups/:groupId', updateGroupInfo);

// Message routes
router.post('/messages', sendMessage);
router.get('/messages', getChatMessages);
router.post('/messages/read', markMessagesAsRead);
router.get('/messages/unread/:userId', getUnreadMessageCount);
router.get('/messages/unread/:userId/details', getUnreadMessagesWithDetails);

// Chat management
router.get('/rooms/:chatRoomId/media', getGroupMedia);
router.get('/rooms/:userId', getUserChats);
router.get('/users/:userId/available', getAvailableUsers);
router.get('/rooms/:chatRoomId/online', getOnlineUsers);
router.delete('/rooms/:chatId', deleteChatRoom);

// User management
router.post('/users/:userId/block', blockUser);
router.post('/users/:userId/unblock', unblockUser);
router.get('/users/blocked/:userId', getBlockedUsers);

export default router;