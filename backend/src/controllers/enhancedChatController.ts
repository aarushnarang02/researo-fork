import type { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { onlineUsers } from '../server';

const prisma = new PrismaClient();

// Enhanced chat controller with support for individual, project, and group chats

// Create or get individual chat room (enhanced)
export const createOrGetChatRoom = async (req: Request, res: Response) => {
  try {
    const { userOneId, userOneType, userTwoId, userTwoType } = req.body;

    let chatRoom = await prisma.chatRoom.findFirst({
      where: {
        chatType: 'INDIVIDUAL',
        OR: [
          { userOneId, userTwoId },
          { userOneId: userTwoId, userTwoId: userOneId }
        ]
      }
    });

    if (!chatRoom) {
      chatRoom = await prisma.chatRoom.create({
        data: {
          userOneId,
          userOneType,
          userTwoId,
          userTwoType,
          chatType: 'INDIVIDUAL'
        }
      });
    }

    res.json(chatRoom);
  } catch (error: any) {
    console.error('Error creating/getting chat room:', error);
    res.status(500).json({ error: error.message || 'Failed to create/get chat room' });
  }
};

// Create project chat room
export const createProjectChatRoom = async (req: Request, res: Response) => {
  try {
    const { projectId, createdById, createdByType } = req.body;

    // Check if project chat already exists
    let chatRoom = await prisma.chatRoom.findFirst({
      where: {
        chatType: 'PROJECT',
        projectId
      }
    });

    if (!chatRoom) {
      // Get project details
      const project = await prisma.project.findUnique({
        where: { id: projectId },
        include: {
          professor: true,
          business: true,
          student: true
        }
      });

      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }

      // Create chat room
      chatRoom = await prisma.chatRoom.create({
        data: {
          chatType: 'PROJECT',
          projectId,
          name: `${project.topic} - Project Chat`,
          description: `Chat room for project: ${project.topic}`
        }
      });

      // Add project participants
      const participants = [];
      if (project.Professor) {
        participants.push({
          userId: project.Professor.id,
          userType: 'professor' as any,
          chatRoomId: chatRoom.id,
          role: 'admin'
        });
      }
      if (project.Business) {
        participants.push({
          userId: project.Business.id,
          userType: 'business' as any,
          chatRoomId: chatRoom.id,
          role: 'admin'
        });
      }
      if (project.Student) {
        participants.push({
          userId: project.Student.id,
          userType: 'student' as any,
          chatRoomId: chatRoom.id,
          role: 'member'
        });
      }

      if (participants.length > 0) {
        await prisma.chatParticipant.createMany({
          data: participants
        });
      }
    }

    res.json(chatRoom);
  } catch (error: any) {
    console.error('Error creating project chat room:', error);
    res.status(500).json({ error: error.message || 'Failed to create project chat room' });
  }
};

// Create custom group chat
export const createGroupChat = async (req: Request, res: Response) => {
  try {
    const { name, description, participantIds, createdById, createdByType, imageUrl } = req.body;

    // Create group
    const group = await prisma.chatGroup.create({
      data: {
        name,
        description,
        imageUrl,
        createdById,
        createdByType
      }
    });

    // Create chat room for the group
    const chatRoom = await prisma.chatRoom.create({
      data: {
        chatType: 'GROUP',
        groupId: group.id,
        name,
        description
      }
    });

    // Add participants (including creator)
    const participants = participantIds.map((participant: any) => ({
      userId: participant.userId,
      userType: participant.userType,
      chatRoomId: chatRoom.id,
      groupId: group.id,
      role: participant.userId === createdById ? 'admin' : 'member'
    }));

    await prisma.chatParticipant.createMany({
      data: participants
    });

    // Enrich participants with user details for frontend display
    const enrichedParticipants = await Promise.all(
      participants.map(async (participant: any) => {
        let userInfo: any = {};
        switch (participant.userType) {
          case 'student':
            userInfo = await prisma.student.findUnique({
              where: { id: participant.userId },
              select: { fullName: true, imageUrl: true }
            });
            break;
          case 'professor':
            userInfo = await prisma.professor.findUnique({
              where: { id: participant.userId },
              select: { fullName: true, photoUrl: true }
            });
            break;
          case 'business':
            userInfo = await prisma.business.findUnique({
              where: { id: participant.userId },
              select: { companyName: true, profileImageUrl: true }
            });
            break;
        }
        return {
          ...participant,
          fullName: userInfo?.fullName || userInfo?.companyName || 'Unknown',
          imageUrl: userInfo?.imageUrl,
          photoUrl: userInfo?.photoUrl,
          profileImageUrl: userInfo?.profileImageUrl,
          companyName: userInfo?.companyName
        };
      })
    );

    res.json({ group, chatRoom, participants: enrichedParticipants });
  } catch (error: any) {
    console.error('Error creating group chat:', error);
    res.status(500).json({ error: error.message || 'Failed to create group chat' });
  }
};

// Get user's chats (enhanced to include all types)
export const getUserChats = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { userType } = req.query;

    // Individual chats
    const individualChats = await prisma.chatRoom.findMany({
      where: {
        chatType: 'INDIVIDUAL',
        OR: [
          { userOneId: userId },
          { userTwoId: userId }
        ]
      },
      select: {
        id: true,
        chatType: true,
        name: true,
        userOneId: true,
        userOneType: true,
        userTwoId: true,
        userTwoType: true,
        updatedAt: true,
        messages: {
          where: {
            isRead: false,
            NOT: { senderId: userId }
          },
          select: { id: true }
        }
      },
      // Most recent conversation first. sendMessage touches updatedAt so a
      // new message moves its room to the top.
      orderBy: { updatedAt: 'desc' }
    });

    // Project chats (user is a ChatParticipant)
    const projectChats = await prisma.chatRoom.findMany({
      where: {
        chatType: 'PROJECT',
        participants: {
          some: {
            userId,
            userType: userType as any
          }
        }
      },
      include: {
        project: {
          select: {
            id: true,
            topic: true,
            professor: { select: { id: true, fullName: true, photoUrl: true } },
            business: { select: { id: true, companyName: true, profileImageUrl: true } },
            student: { select: { id: true, fullName: true, imageUrl: true } }
          }
        },
        participants: {
          select: {
            userId: true,
            userType: true,
            role: true
          }
        },
        messages: {
          where: {
            isRead: false,
            NOT: { senderId: userId }
          },
          select: { id: true }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    // Group chats
    const groupChats = await prisma.chatRoom.findMany({
      where: {
        chatType: 'GROUP',
        participants: {
          some: {
            userId,
            userType: userType as any
          }
        }
      },
      include: {
        group: {
          select: {
            id: true,
            name: true,
            description: true,
            imageUrl: true,
            createdById: true,
            createdByType: true
          }
        },
        participants: {
          select: {
            userId: true,
            userType: true,
            role: true
          }
        },
        messages: {
          where: {
            isRead: false,
            NOT: { senderId: userId }
          },
          select: { id: true }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    // Process individual chats to include other user info
    const processedIndividualChats = await Promise.all(
      individualChats.map(async (chat) => {
        const otherUserId = chat.userOneId === userId ? chat.userTwoId : chat.userOneId;
        const otherUserType = chat.userOneId === userId ? chat.userTwoType : chat.userOneType;
        let otherUser;

        switch (otherUserType) {
          case 'student':
            otherUser = await prisma.student.findUnique({ 
              where: { id: otherUserId! },
              select: { id: true, fullName: true, imageUrl: true, email: true }
            });
            break;
          case 'professor':
            otherUser = await prisma.professor.findUnique({ 
              where: { id: otherUserId! },
              select: { id: true, fullName: true, photoUrl: true, email: true }
            });
            break;
          case 'business':
            otherUser = await prisma.business.findUnique({ 
              where: { id: otherUserId! },
              select: { id: true, companyName: true, profileImageUrl: true, email: true }
            });
            break;
        }

        return {
          ...chat,
          unreadCount: chat.messages.length,
          otherUser,
          otherUserType
        };
      })
    );

    // Enrich group chat participants with user details
    const processedGroupChats = await Promise.all(
      groupChats.map(async (chat) => {
        const enrichedParticipants = await Promise.all(
          chat.participants.map(async (participant) => {
            let userInfo: any = {};
            switch (participant.userType) {
              case 'student':
                userInfo = await prisma.student.findUnique({
                  where: { id: participant.userId },
                  select: { fullName: true, imageUrl: true }
                });
                break;
              case 'professor':
                userInfo = await prisma.professor.findUnique({
                  where: { id: participant.userId },
                  select: { fullName: true, photoUrl: true }
                });
                break;
              case 'business':
                userInfo = await prisma.business.findUnique({
                  where: { id: participant.userId },
                  select: { companyName: true, profileImageUrl: true }
                });
                break;
            }
            return {
              ...participant,
              fullName: userInfo?.fullName || userInfo?.companyName || 'Unknown',
              imageUrl: userInfo?.imageUrl,
              photoUrl: userInfo?.photoUrl,
              profileImageUrl: userInfo?.profileImageUrl,
              companyName: userInfo?.companyName
            };
          })
        );
        return {
          ...chat,
          participants: enrichedParticipants,
          unreadCount: chat.messages.length
        };
      })
    );

    // Enrich project chat participants with user details
    const processedProjectChats = await Promise.all(
      projectChats.map(async (chat) => {
        const enrichedParticipants = await Promise.all(
          chat.participants.map(async (participant) => {
            let userInfo: any = {};
            switch (participant.userType) {
              case 'student':
                userInfo = await prisma.student.findUnique({
                  where: { id: participant.userId },
                  select: { fullName: true, imageUrl: true }
                });
                break;
              case 'professor':
                userInfo = await prisma.professor.findUnique({
                  where: { id: participant.userId },
                  select: { fullName: true, photoUrl: true }
                });
                break;
              case 'business':
                userInfo = await prisma.business.findUnique({
                  where: { id: participant.userId },
                  select: { companyName: true, profileImageUrl: true }
                });
                break;
            }
            return {
              ...participant,
              fullName: userInfo?.fullName || userInfo?.companyName || 'Unknown',
              imageUrl: userInfo?.imageUrl,
              photoUrl: userInfo?.photoUrl,
              profileImageUrl: userInfo?.profileImageUrl,
              companyName: userInfo?.companyName
            };
          })
        );
        return {
          ...chat,
          participants: enrichedParticipants,
          unreadCount: chat.messages.length
        };
      })
    );

    res.json({
      individual: processedIndividualChats,
      projects: processedProjectChats,
      groups: processedGroupChats
    });
  } catch (error) {
    console.error('Error fetching user chats:', error);
    res.status(500).json({ error: 'Failed to get user chats' });
  }
};

// Send message (enhanced for all chat types)
export const sendMessage = async (req: Request, res: Response) => {
  try {
    const { chatRoomId, content, senderId, senderType, fileUrl, fileType } = req.body;

    // Get chat room info
    const chatRoom = await prisma.chatRoom.findUnique({
      where: { id: chatRoomId },
      include: {
        participants: true,
        project: true,
        group: true
      }
    });

    if (!chatRoom) {
      return res.status(404).json({ error: 'Chat room not found' });
    }

    // Create message
    const message = await prisma.message.create({
      data: {
        content,
        senderId,
        senderType,
        chatRoomId,
        fileUrl,
        fileType,
        isRead: false
      }
    });

    // Update chat room's updatedAt
    await prisma.chatRoom.update({
      where: { id: chatRoomId },
      data: { updatedAt: new Date() }
    });

    // Get sender info for socket emission
    let senderInfo;
    switch (senderType) {
      case 'student':
        senderInfo = await prisma.student.findUnique({ 
          where: { id: senderId },
          select: { id: true, fullName: true, imageUrl: true }
        });
        break;
      case 'professor':
        senderInfo = await prisma.professor.findUnique({ 
          where: { id: senderId },
          select: { id: true, fullName: true, photoUrl: true }
        });
        break;
      case 'business':
        senderInfo = await prisma.business.findUnique({ 
          where: { id: senderId },
          select: { id: true, companyName: true, profileImageUrl: true }
        });
        break;
    }

    const messageWithSender = {
      ...message,
      senderName: senderInfo?.fullName || senderInfo?.companyName || 'Unknown User',
      senderImage: senderInfo?.imageUrl || senderInfo?.photoUrl || senderInfo?.profileImageUrl
    };

    res.json(messageWithSender);
  } catch (error: any) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: error.message || 'Failed to send message' });
  }
};

// Get chat messages (enhanced)
export const getChatMessages = async (req: Request, res: Response) => {
  try {
    const { chatRoomId, limit = 50, offset = 0 } = req.query;

    const messages = await prisma.message.findMany({
      where: { chatRoomId: chatRoomId as string },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
      include: {
        // We'll get sender info separately
      }
    });

    // Get sender information for each message
    const messagesWithSenders = await Promise.all(
      messages.map(async (message) => {
        let senderInfo;
        switch (message.senderType) {
          case 'student':
            senderInfo = await prisma.student.findUnique({ 
              where: { id: message.senderId },
              select: { id: true, fullName: true, imageUrl: true }
            });
            break;
          case 'professor':
            senderInfo = await prisma.professor.findUnique({ 
              where: { id: message.senderId },
              select: { id: true, fullName: true, photoUrl: true }
            });
            break;
          case 'business':
            senderInfo = await prisma.business.findUnique({ 
              where: { id: message.senderId },
              select: { id: true, companyName: true, profileImageUrl: true }
            });
            break;
        }

        return {
          ...message,
          senderName: senderInfo?.fullName || senderInfo?.companyName || 'Unknown User',
          senderImage: senderInfo?.imageUrl || senderInfo?.photoUrl || senderInfo?.profileImageUrl
        };
      })
    );

    res.json({ messages: messagesWithSenders.reverse() }); // Reverse to get chronological order
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to get messages' });
  }
};

// Mark messages as read
export const markMessagesAsRead = async (req: Request, res: Response) => {
  try {
    const { chatRoomId, userId } = req.body;

    await prisma.message.updateMany({
      where: {
        chatRoomId,
        NOT: { senderId: userId },
        isRead: false
      },
      data: { isRead: true }
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Error marking messages as read:', error);
    res.status(500).json({ error: 'Failed to mark messages as read' });
  }
};

// Add user to group
export const addUserToGroup = async (req: Request, res: Response) => {
  try {
    const { groupId, userId, userType, addedById } = req.body;

    // Check if user is admin of the group
    const adminCheck = await prisma.chatParticipant.findFirst({
      where: {
        groupId,
        userId: addedById,
        role: 'admin'
      }
    });

    if (!adminCheck) {
      return res.status(403).json({ error: 'Only admins can add users to the group' });
    }

    // Check if user is already in group
    const existingParticipant = await prisma.chatParticipant.findFirst({
      where: {
        groupId,
        userId
      }
    });

    if (existingParticipant) {
      return res.status(400).json({ error: 'User is already in the group' });
    }

    // Add user to group
    const participant = await prisma.chatParticipant.create({
      data: {
        userId,
        userType,
        groupId,
        role: 'member'
      }
    });

    // Also add to chat room
    const chatRoom = await prisma.chatRoom.findFirst({
      where: { groupId }
    });

    if (chatRoom) {
      await prisma.chatParticipant.create({
        data: {
          userId,
          userType,
          chatRoomId: chatRoom.id,
          role: 'member'
        }
      });
    }

    // Enrich participant with user details
    let userInfo: any = {};
    switch (userType) {
      case 'student':
        userInfo = await prisma.student.findUnique({
          where: { id: userId },
          select: { fullName: true, imageUrl: true }
        });
        break;
      case 'professor':
        userInfo = await prisma.professor.findUnique({
          where: { id: userId },
          select: { fullName: true, photoUrl: true }
        });
        break;
      case 'business':
        userInfo = await prisma.business.findUnique({
          where: { id: userId },
          select: { companyName: true, profileImageUrl: true }
        });
        break;
    }

    res.json({
      ...participant,
      fullName: userInfo?.fullName || userInfo?.companyName || 'Unknown',
      imageUrl: userInfo?.imageUrl,
      photoUrl: userInfo?.photoUrl,
      profileImageUrl: userInfo?.profileImageUrl,
      companyName: userInfo?.companyName
    });
  } catch (error: any) {
    console.error('Error adding user to group:', error);
    res.status(500).json({ error: error.message || 'Failed to add user to group' });
  }
};

// Get online users for a chat
export const getOnlineUsers = async (req: Request, res: Response) => {
  try {
    const { chatRoomId } = req.params;
    
    // This would integrate with your socket system to get online status
    // For now, returning a placeholder - you'll need to implement this with your socket.io setup
    res.json({ onlineUsers: [] });
  } catch (error) {
    console.error('Error getting online users:', error);
    res.status(500).json({ error: 'Failed to get online users' });
  }
};

// Get unread message count
export const getUnreadMessageCount = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const unreadCount = await prisma.message.count({
      where: {
        NOT: { senderId: userId },
        isRead: false,
        chatRoom: {
          OR: [
            { userOneId: userId },
            { userTwoId: userId },
            { participants: { some: { userId } } }
          ]
        }
      }
    });

    res.json({ unreadCount });
  } catch (error) {
    console.error('Error getting unread message count:', error);
    res.status(500).json({ error: 'Failed to get unread message count' });
  }
};

// Get unread messages with details for dropdown
export const getUnreadMessagesWithDetails = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { userType } = req.query;

    // Get all chat rooms where user is a participant
    const chatRooms = await prisma.chatRoom.findMany({
      where: {
        OR: [
          { userOneId: userId },
          { userTwoId: userId },
          {
            chatParticipants: {
              some: { userId }
            }
          }
        ]
      },
      include: {
        messages: {
          where: {
            isRead: false,
            NOT: { senderId: userId }
          },
          orderBy: { createdAt: 'desc' },
          take: 50, // Limit to recent unread messages
          include: {
            sender: true
          }
        },
        project: {
          select: {
            id: true,
            topic: true
          }
        },
        group: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    // Format messages with context
    const unreadMessages = [];
    for (const room of chatRooms) {
      for (const message of room.messages) {
        let senderInfo: any = null;
        let otherUserName = '';

        // Get sender info based on sender type
        if (message.senderType === 'student') {
          senderInfo = await prisma.student.findUnique({
            where: { id: message.senderId },
            select: { id: true, fullName: true, imageUrl: true }
          });
        } else if (message.senderType === 'professor') {
          senderInfo = await prisma.professor.findUnique({
            where: { id: message.senderId },
            select: { id: true, fullName: true, photoUrl: true }
          });
        } else if (message.senderType === 'business') {
          senderInfo = await prisma.business.findUnique({
            where: { id: message.senderId },
            select: { id: true, companyName: true, profileImageUrl: true }
          });
        }

        // For individual chats, get the other user's name
        if (room.chatType === 'INDIVIDUAL') {
          const otherUserId = room.userOneId === userId ? room.userTwoId : room.userOneId;
          const otherUserType = room.userOneId === userId ? room.userTwoType : room.userOneType;

          if (otherUserType === 'student') {
            const otherUser = await prisma.student.findUnique({
              where: { id: otherUserId! },
              select: { fullName: true }
            });
            otherUserName = otherUser?.fullName || 'Unknown User';
          } else if (otherUserType === 'professor') {
            const otherUser = await prisma.professor.findUnique({
              where: { id: otherUserId! },
              select: { fullName: true }
            });
            otherUserName = otherUser?.fullName || 'Unknown User';
          } else if (otherUserType === 'business') {
            const otherUser = await prisma.business.findUnique({
              where: { id: otherUserId! },
              select: { companyName: true }
            });
            otherUserName = otherUser?.companyName || 'Unknown User';
          }
        }

        unreadMessages.push({
          id: message.id,
          content: message.content,
          createdAt: message.createdAt,
          chatRoomId: room.id,
          senderName: senderInfo?.fullName || senderInfo?.companyName || 'Unknown User',
          senderImage: senderInfo?.imageUrl || senderInfo?.photoUrl || senderInfo?.profileImageUrl,
          senderRole: message.senderType,
          chatType: room.chatType,
          otherUserName: room.chatType === 'INDIVIDUAL' ? otherUserName : undefined,
          projectName: room.project?.topic,
          groupName: room.group?.name
        });
      }
    }

    // Sort by most recent
    unreadMessages.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json({
      messages: unreadMessages,
      totalUnread: unreadMessages.length
    });
  } catch (error) {
    console.error('Error getting unread messages:', error);
    res.status(500).json({ error: 'Failed to get unread messages' });
  }
};

// Delete chat room (for individual chats only)
export const deleteChatRoom = async (req: Request, res: Response) => {
  try {
    const { chatId } = req.params;
    const userId = req.body?.userId || req.query?.userId as string;

    const chatRoom = await prisma.chatRoom.findUnique({
      where: { id: chatId },
      include: { group: true }
    });

    if (!chatRoom) {
      return res.status(404).json({ error: 'Chat room not found' });
    }

    if (chatRoom.chatType === 'INDIVIDUAL') {
      if (userId && chatRoom.userOneId !== userId && chatRoom.userTwoId !== userId) {
        return res.status(403).json({ error: 'Not authorized to delete this chat' });
      }

      await prisma.message.deleteMany({ where: { chatRoomId: chatId } });
      await prisma.chatParticipant.deleteMany({ where: { chatRoomId: chatId } });
      await prisma.chatRoom.delete({ where: { id: chatId } });

      res.json({ success: true });
    } else if (chatRoom.chatType === 'GROUP') {
      // Check if user is the group creator or an admin
      const isCreator = chatRoom.group?.createdById === userId;
      const adminParticipant = userId ? await prisma.chatParticipant.findFirst({
        where: { chatRoomId: chatId, userId, role: 'admin' }
      }) : null;

      if (!isCreator && !adminParticipant) {
        return res.status(403).json({ error: 'Only group admins can delete the group' });
      }

      // Delete all related data
      await prisma.message.deleteMany({ where: { chatRoomId: chatId } });
      await prisma.chatParticipant.deleteMany({ where: { chatRoomId: chatId } });
      if (chatRoom.groupId) {
        await prisma.chatParticipant.deleteMany({ where: { groupId: chatRoom.groupId } });
        await prisma.chatRoom.delete({ where: { id: chatId } });
        await prisma.chatGroup.delete({ where: { id: chatRoom.groupId } });
      } else {
        await prisma.chatRoom.delete({ where: { id: chatId } });
      }

      res.json({ success: true });
    } else {
      res.status(400).json({ error: 'Cannot delete project chats' });
    }
  } catch (error) {
    console.error('Error deleting chat room:', error);
    res.status(500).json({ error: 'Failed to delete chat room' });
  }
};

// Leave group
export const leaveGroup = async (req: Request, res: Response) => {
  try {
    const { groupId } = req.params;
    const { userId } = req.body;

    // Remove user from group participants
    await prisma.chatParticipant.deleteMany({
      where: {
        groupId,
        userId
      }
    });

    // Remove from chat room participants
    const chatRoom = await prisma.chatRoom.findFirst({
      where: { groupId }
    });

    if (chatRoom) {
      await prisma.chatParticipant.deleteMany({
        where: {
          chatRoomId: chatRoom.id,
          userId
        }
      });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error leaving group:', error);
    res.status(500).json({ error: 'Failed to leave group' });
  }
};

// Get available users for chat (based on connections)
export const getAvailableUsers = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { userType } = req.query;

    // Get all connections for this user
    const connections = await prisma.connection.findMany({
      where: {
        OR: [
          { userId: userId, status: 'ACCEPTED' },
          { connectedUserId: userId, status: 'ACCEPTED' }
        ]
      }
    });

    // Get the other user IDs from connections
    const connectedUserIds = connections.map(connection => 
      connection.userId === userId ? connection.connectedUserId : connection.userId
    );

    if (connectedUserIds.length === 0) {
      return res.json([]);
    }

    // Fetch user details for all connected users
    const [students, professors, businesses] = await Promise.all([
      prisma.student.findMany({
        where: { id: { in: connectedUserIds } },
        select: {
          id: true,
          fullName: true,
          email: true,
          imageUrl: true,
          university: true
        }
      }),
      prisma.professor.findMany({
        where: { id: { in: connectedUserIds } },
        select: {
          id: true,
          fullName: true,
          email: true,
          photoUrl: true,
          university: true
        }
      }),
      prisma.business.findMany({
        where: { id: { in: connectedUserIds } },
        select: {
          id: true,
          companyName: true,
          email: true,
          profileImageUrl: true,
          industry: true
        }
      })
    ]);

    // Format users for chat
    const availableUsers = [
      ...students.map(student => ({
        id: student.id,
        name: student.fullName,
        email: student.email,
        role: 'student',
        avatar: student.imageUrl,
        isOnline: onlineUsers.has(student.id),
        university: student.university
      })),
      ...professors.map(professor => ({
        id: professor.id,
        name: professor.fullName,
        email: professor.email,
        role: 'professor',
        avatar: professor.photoUrl,
        isOnline: onlineUsers.has(professor.id),
        university: professor.university
      })),
      ...businesses.map(business => ({
        id: business.id,
        name: business.companyName,
        email: business.email,
        role: 'business',
        avatar: business.profileImageUrl,
        isOnline: onlineUsers.has(business.id),
        industry: business.industry
      }))
    ];

    res.json(availableUsers);
  } catch (error) {
    console.error('Error fetching available users:', error);
    res.status(500).json({ error: 'Failed to fetch available users' });
  }
};

// Promote a member to admin
export const promoteToAdmin = async (req: Request, res: Response) => {
  try {
    const { groupId } = req.params;
    const { userId, promotedById } = req.body;

    // Verify caller is admin
    const adminCheck = await prisma.chatParticipant.findFirst({
      where: { groupId, userId: promotedById, role: 'admin' }
    });
    if (!adminCheck) {
      return res.status(403).json({ error: 'Only admins can promote members' });
    }

    // Check target exists and is currently a member
    const target = await prisma.chatParticipant.findFirst({
      where: { groupId, userId }
    });
    if (!target) {
      return res.status(404).json({ error: 'User not found in group' });
    }
    if (target.role === 'admin') {
      return res.status(400).json({ error: 'User is already an admin' });
    }

    // Update role on group participant
    await prisma.chatParticipant.updateMany({
      where: { groupId, userId },
      data: { role: 'admin' }
    });

    // Also update on chatRoom participant
    const chatRoom = await prisma.chatRoom.findFirst({ where: { groupId } });
    if (chatRoom) {
      await prisma.chatParticipant.updateMany({
        where: { chatRoomId: chatRoom.id, userId },
        data: { role: 'admin' }
      });
    }

    res.json({ success: true, userId, role: 'admin' });
  } catch (error) {
    console.error('Error promoting user:', error);
    res.status(500).json({ error: 'Failed to promote user' });
  }
};

// Demote an admin to member
export const demoteToMember = async (req: Request, res: Response) => {
  try {
    const { groupId } = req.params;
    const { userId, demotedById } = req.body;

    // Verify caller is admin
    const adminCheck = await prisma.chatParticipant.findFirst({
      where: { groupId, userId: demotedById, role: 'admin' }
    });
    if (!adminCheck) {
      return res.status(403).json({ error: 'Only admins can demote members' });
    }

    // Creator protection
    const group = await prisma.chatGroup.findUnique({ where: { id: groupId } });
    if (group?.createdById === userId) {
      return res.status(403).json({ error: 'Cannot demote the group creator' });
    }

    // Check target is currently admin
    const target = await prisma.chatParticipant.findFirst({
      where: { groupId, userId }
    });
    if (!target) {
      return res.status(404).json({ error: 'User not found in group' });
    }
    if (target.role !== 'admin') {
      return res.status(400).json({ error: 'User is not an admin' });
    }

    // Update role on group participant
    await prisma.chatParticipant.updateMany({
      where: { groupId, userId },
      data: { role: 'member' }
    });

    // Also update on chatRoom participant
    const chatRoom = await prisma.chatRoom.findFirst({ where: { groupId } });
    if (chatRoom) {
      await prisma.chatParticipant.updateMany({
        where: { chatRoomId: chatRoom.id, userId },
        data: { role: 'member' }
      });
    }

    res.json({ success: true, userId, role: 'member' });
  } catch (error) {
    console.error('Error demoting user:', error);
    res.status(500).json({ error: 'Failed to demote user' });
  }
};

// Kick user from group
export const kickUserFromGroup = async (req: Request, res: Response) => {
  try {
    const { groupId } = req.params;
    const { userId, kickedById } = req.body;

    // Self-kick prevention
    if (userId === kickedById) {
      return res.status(400).json({ error: 'Use the leave endpoint instead' });
    }

    // Verify caller is admin
    const adminCheck = await prisma.chatParticipant.findFirst({
      where: { groupId, userId: kickedById, role: 'admin' }
    });
    if (!adminCheck) {
      return res.status(403).json({ error: 'Only admins can remove members' });
    }

    // Creator protection
    const group = await prisma.chatGroup.findUnique({ where: { id: groupId } });
    if (group?.createdById === userId) {
      return res.status(403).json({ error: 'Cannot remove the group creator' });
    }

    // Remove from group participants
    await prisma.chatParticipant.deleteMany({
      where: { groupId, userId }
    });

    // Remove from chat room participants
    const chatRoom = await prisma.chatRoom.findFirst({ where: { groupId } });
    if (chatRoom) {
      await prisma.chatParticipant.deleteMany({
        where: { chatRoomId: chatRoom.id, userId }
      });
    }

    res.json({ success: true, kickedUserId: userId });
  } catch (error) {
    console.error('Error kicking user:', error);
    res.status(500).json({ error: 'Failed to remove user from group' });
  }
};

// Get shared media/files for a chat room
export const getGroupMedia = async (req: Request, res: Response) => {
  try {
    const { chatRoomId } = req.params;
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    const media = await prisma.message.findMany({
      where: {
        chatRoomId,
        OR: [
          { fileUrl: { not: null } },
          { NOT: { mediaUrls: { equals: [] } } }
        ]
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
      select: {
        id: true,
        fileUrl: true,
        fileType: true,
        mediaUrls: true,
        mediaType: true,
        content: true,
        senderId: true,
        senderType: true,
        createdAt: true
      }
    });

    // Enrich with sender names
    const enrichedMedia = await Promise.all(
      media.map(async (item) => {
        let senderName = 'Unknown';
        switch (item.senderType) {
          case 'student':
            const student = await prisma.student.findUnique({
              where: { id: item.senderId },
              select: { fullName: true }
            });
            senderName = student?.fullName || 'Unknown';
            break;
          case 'professor':
            const professor = await prisma.professor.findUnique({
              where: { id: item.senderId },
              select: { fullName: true }
            });
            senderName = professor?.fullName || 'Unknown';
            break;
          case 'business':
            const business = await prisma.business.findUnique({
              where: { id: item.senderId },
              select: { companyName: true }
            });
            senderName = business?.companyName || 'Unknown';
            break;
        }
        return { ...item, senderName };
      })
    );

    const total = await prisma.message.count({
      where: {
        chatRoomId,
        OR: [
          { fileUrl: { not: null } },
          { NOT: { mediaUrls: { equals: [] } } }
        ]
      }
    });

    res.json({ media: enrichedMedia, total });
  } catch (error) {
    console.error('Error fetching group media:', error);
    res.status(500).json({ error: 'Failed to fetch media' });
  }
};

// Update group info
export const updateGroupInfo = async (req: Request, res: Response) => {
  try {
    const { groupId } = req.params;
    const { name, description, imageUrl, updatedById } = req.body;

    // Verify caller is admin
    const adminCheck = await prisma.chatParticipant.findFirst({
      where: { groupId, userId: updatedById, role: 'admin' }
    });
    if (!adminCheck) {
      return res.status(403).json({ error: 'Only admins can update group info' });
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;

    const updatedGroup = await prisma.chatGroup.update({
      where: { id: groupId },
      data: updateData
    });

    // Also update the associated ChatRoom
    if (name !== undefined || description !== undefined) {
      const chatRoomUpdate: any = {};
      if (name !== undefined) chatRoomUpdate.name = name;
      if (description !== undefined) chatRoomUpdate.description = description;
      await prisma.chatRoom.updateMany({
        where: { groupId },
        data: chatRoomUpdate
      });
    }

    res.json(updatedGroup);
  } catch (error) {
    console.error('Error updating group info:', error);
    res.status(500).json({ error: 'Failed to update group info' });
  }
};