import { io, Socket } from 'socket.io-client';
import { SOCKET_URL } from '../constants';
import { getCurrentUser, isAuthenticated } from './auth';

class SocketService {
  private socket: Socket | null = null;
  private onlineUsers: { [userId: string]: { isOnline: boolean; userType: string } } = {};
  private listeners: { [event: string]: Function[] } = {};

  connect() {
    if (this.socket?.connected) return;

    const currentUser = getCurrentUser();
    if (!currentUser || !isAuthenticated()) return;

    this.socket = io(SOCKET_URL, {
      path: '/api/socket.io',
      auth: {
        userId: currentUser.id,
        userType: currentUser.role
      },
      transports: ['websocket', 'polling']
    });

    this.setupEventListeners();
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  private setupEventListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      // Socket connected
    });

    this.socket.on('connect_error', (error) => {
      console.error('❌ Socket connection error:', error);
    });

    this.socket.on('disconnect', () => {
      // Socket disconnected
    });

    // Handle initial online users when connecting
    this.socket.on('initialOnlineUsers', (users: { [userId: string]: { isOnline: boolean; userType: string } }) => {
      this.onlineUsers = users;
      this.emit('onlineUsersUpdate', this.onlineUsers);
    });

    // Handle user status updates
    this.socket.on('userStatusUpdate', ({ userId, isOnline, userType }: { userId: string; isOnline: boolean; userType?: string }) => {
      if (isOnline && userType) {
        this.onlineUsers[userId] = { isOnline: true, userType };
      } else {
        delete this.onlineUsers[userId];
      }
      this.emit('onlineUsersUpdate', this.onlineUsers);
    });

    // Handle receiving messages
    this.socket.on('receiveMessage', (messageData: any) => {
      this.emit('newMessage', messageData);
    });

    // Handle read receipts
    this.socket.on('messagesRead', (data: { chatRoomId: string; readerId: string }) => {
      this.emit('messagesRead', data);
    });

    // Handle typing indicators
    this.socket.on('userTyping', (data: { userId: string; chatRoomId: string; isTyping: boolean }) => {
      this.emit('userTyping', data);
    });
  }

  // Method to check if a user is online
  isUserOnline(userId: string): boolean {
    return this.onlineUsers[userId]?.isOnline || false;
  }

  // Method to get all online users
  getOnlineUsers() {
    return this.onlineUsers;
  }

  // Send a message
  sendMessage(messageData: any) {
    if (this.socket) {
      this.socket.emit('sendMessage', messageData);
    }
  }

  // Notify that messages have been read
  emitMessagesRead(data: { chatRoomId: string; readerId: string; senderId: string }) {
    if (this.socket) {
      this.socket.emit('messagesRead', data);
    }
  }

  // Send typing indicator
  sendTyping(data: { userId: string; chatRoomId: string; isTyping: boolean }) {
    if (this.socket) {
      this.socket.emit('typing', data);
    }
  }

  // Event listener management
  on(event: string, callback: Function) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off(event: string, callback: Function) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    }
  }

  private emit(event: string, data: any) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(data));
    }
  }
}

export const socketService = new SocketService();
export default socketService;