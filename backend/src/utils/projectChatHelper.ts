import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Creates a ChatRoom for a project and adds the creator as a ChatParticipant.
 * Idempotent: if chat room already exists, returns it.
 */
export async function ensureProjectChatRoom(
  projectId: string,
  projectTopic: string | null,
  creatorId: string,
  creatorType: string
) {
  let chatRoom = await prisma.chatRoom.findFirst({
    where: { chatType: 'PROJECT', projectId }
  });

  if (!chatRoom) {
    chatRoom = await prisma.chatRoom.create({
      data: {
        chatType: 'PROJECT',
        projectId,
        name: `${projectTopic || 'Untitled'} - Project Chat`,
        description: `Chat room for project: ${projectTopic || 'Untitled'}`
      }
    });

    await prisma.chatParticipant.create({
      data: {
        userId: creatorId,
        userType: creatorType as any,
        chatRoomId: chatRoom.id,
        role: 'admin'
      }
    });
  }

  return chatRoom;
}

/**
 * Adds a user as a ChatParticipant to a project's ChatRoom.
 * Idempotent: uses upsert on @@unique([userId, chatRoomId]).
 */
export async function addProjectChatParticipant(
  projectId: string,
  userId: string,
  userType: string,
  role: string = 'member'
) {
  const chatRoom = await prisma.chatRoom.findFirst({
    where: { chatType: 'PROJECT', projectId }
  });

  if (!chatRoom) return;

  await prisma.chatParticipant.upsert({
    where: { userId_chatRoomId: { userId, chatRoomId: chatRoom.id } },
    create: {
      userId,
      userType: userType as any,
      chatRoomId: chatRoom.id,
      role
    },
    update: {}
  });
}

/**
 * Removes a user's ChatParticipant record from a project's ChatRoom.
 */
export async function removeProjectChatParticipant(
  projectId: string,
  userId: string
) {
  const chatRoom = await prisma.chatRoom.findFirst({
    where: { chatType: 'PROJECT', projectId }
  });

  if (!chatRoom) return;

  await prisma.chatParticipant.deleteMany({
    where: { userId, chatRoomId: chatRoom.id }
  });
}
