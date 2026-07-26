import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function backfillProjectChatRooms() {
  const projects = await prisma.project.findMany({
    select: {
      id: true,
      topic: true,
      professorId: true,
      businessId: true,
      studentId: true,
    }
  });

  console.log(`Found ${projects.length} projects to check.`);
  let created = 0;

  for (const project of projects) {
    // Check if chat room already exists
    const existing = await prisma.chatRoom.findFirst({
      where: { chatType: 'PROJECT', projectId: project.id }
    });

    if (existing) {
      continue;
    }

    const creatorId = project.professorId || project.businessId || project.studentId;
    const creatorType = project.professorId ? 'professor' : project.businessId ? 'business' : 'student';

    if (!creatorId) {
      console.log(`  Skipping project ${project.id} — no creator ID found.`);
      continue;
    }

    const chatRoom = await prisma.chatRoom.create({
      data: {
        chatType: 'PROJECT',
        projectId: project.id,
        name: `${project.topic || 'Untitled'} - Project Chat`,
        description: `Chat room for project: ${project.topic || 'Untitled'}`
      }
    });

    // Add creator as admin participant
    await prisma.chatParticipant.create({
      data: {
        userId: creatorId,
        userType: creatorType as any,
        chatRoomId: chatRoom.id,
        role: 'admin'
      }
    });

    // Also add any existing ProjectMembers as participants
    const members = await prisma.projectMember.findMany({
      where: { projectId: project.id }
    });

    for (const member of members) {
      if (member.userId === creatorId) continue; // already added
      await prisma.chatParticipant.upsert({
        where: { userId_chatRoomId: { userId: member.userId, chatRoomId: chatRoom.id } },
        create: {
          userId: member.userId,
          userType: member.userType as any,
          chatRoomId: chatRoom.id,
          role: 'member'
        },
        update: {}
      });
    }

    created++;
    console.log(`  Created chat room for project "${project.topic}" (${project.id}) with ${members.length} members.`);
  }

  console.log(`\nDone. Created ${created} new project chat rooms.`);
  await prisma.$disconnect();
}

backfillProjectChatRooms().catch(console.error);
