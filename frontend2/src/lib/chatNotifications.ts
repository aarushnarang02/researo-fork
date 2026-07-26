import { API_URL } from '../constants';

interface NotificationOptions {
  type: 'NEW_MESSAGE' | 'ADDED_TO_GROUP' | 'PROJECT_CHAT_CREATED';
  content: string;
  recipientId: string;
  recipientType: 'student' | 'professor' | 'business';
  chatRoomId?: string;
  senderId?: string;
}

export const createChatNotification = async (options: NotificationOptions) => {
  try {
    const response = await fetch(`${API_URL}/notifications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({
        type: options.type,
        content: options.content,
        [`${options.recipientType}Id`]: options.recipientId,
        redirectionLink: `/messages?chat=${options.chatRoomId}`,
        senderId: options.senderId,
      }),
    });

    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('Failed to create chat notification:', error);
  }
  return null;
};

export default createChatNotification;