import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const getSuggestedConnections = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { id: currentUserId, role: currentUserRole } = req.user;
    const limit = 10;

    // Build set of user IDs to exclude (already connected or pending)
    const existingConnections = await prisma.connection.findMany({
      where: {
        OR: [
          { userId: currentUserId },
          { connectedUserId: currentUserId },
        ],
        status: { in: ['PENDING', 'ACCEPTED'] },
      },
      select: { userId: true, connectedUserId: true },
    });

    const excludeIds = new Set<string>([currentUserId]);
    for (const c of existingConnections) {
      excludeIds.add(c.userId);
      excludeIds.add(c.connectedUserId);
    }

    // Fetch current user's university and project IDs
    let currentUniversity: string | null = null;
    let currentProjectIds: string[] = [];

    if (currentUserRole === 'student') {
      const me = await prisma.student.findUnique({ where: { id: currentUserId }, select: { university: true } });
      currentUniversity = me?.university ?? null;
    } else if (currentUserRole === 'professor') {
      const me = await prisma.professor.findUnique({ where: { id: currentUserId }, select: { university: true } });
      currentUniversity = me?.university ?? null;
    }

    const myMemberships = await prisma.projectMember.findMany({
      where: { userId: currentUserId },
      select: { projectId: true },
    });
    currentProjectIds = myMemberships.map((m) => m.projectId);

    const suggestions: any[] = [];
    const seenIds = new Set<string>();

    const addSuggestion = (s: any) => {
      if (!seenIds.has(s.id) && !excludeIds.has(s.id)) {
        seenIds.add(s.id);
        suggestions.push(s);
      }
    };

    // --- Same university ---
    if (currentUniversity) {
      const students = await prisma.student.findMany({
        where: {
          id: { notIn: Array.from(excludeIds) },
          university: { equals: currentUniversity, mode: 'insensitive' },
        },
        select: { id: true, fullName: true, university: true, course: true, imageUrl: true },
        take: limit,
      });

      for (const s of students) {
        addSuggestion({
          id: s.id,
          name: s.fullName,
          title: s.course ? `${s.course} at ${s.university}` : `Student at ${s.university}`,
          avatar: s.imageUrl,
          role: 'student',
          mutualConnections: 0,
          reason: 'Same university',
        });
      }

      const professors = await prisma.professor.findMany({
        where: {
          id: { notIn: Array.from(excludeIds) },
          university: { equals: currentUniversity, mode: 'insensitive' },
        },
        select: { id: true, fullName: true, university: true, department: true, title: true, photoUrl: true },
        take: limit,
      });

      for (const p of professors) {
        addSuggestion({
          id: p.id,
          name: p.fullName,
          title: p.department
            ? `${p.title ?? 'Professor'}, ${p.department} at ${p.university}`
            : `${p.title ?? 'Professor'} at ${p.university}`,
          avatar: p.photoUrl,
          role: 'professor',
          mutualConnections: 0,
          reason: 'Same university',
        });
      }
    }

    // --- Same projects ---
    if (currentProjectIds.length > 0) {
      const coMembers = await prisma.projectMember.findMany({
        where: {
          projectId: { in: currentProjectIds },
          userId: { notIn: Array.from(excludeIds) },
        },
        select: { userId: true, userType: true },
        distinct: ['userId'],
        take: limit,
      });

      for (const m of coMembers) {
        if (seenIds.has(m.userId)) continue;

        const role = m.userType.toLowerCase() as 'student' | 'professor' | 'business';

        if (role === 'student') {
          const s = await prisma.student.findUnique({
            where: { id: m.userId },
            select: { id: true, fullName: true, university: true, course: true, imageUrl: true },
          });
          if (s) {
            addSuggestion({
              id: s.id,
              name: s.fullName,
              title: s.university
                ? (s.course ? `${s.course} at ${s.university}` : `Student at ${s.university}`)
                : 'Student',
              avatar: s.imageUrl,
              role: 'student',
              mutualConnections: 0,
              reason: 'Same project',
            });
          }
        } else if (role === 'professor') {
          const p = await prisma.professor.findUnique({
            where: { id: m.userId },
            select: { id: true, fullName: true, university: true, department: true, title: true, photoUrl: true },
          });
          if (p) {
            addSuggestion({
              id: p.id,
              name: p.fullName,
              title: p.university
                ? (p.department ? `${p.title ?? 'Professor'}, ${p.department} at ${p.university}` : `${p.title ?? 'Professor'} at ${p.university}`)
                : (p.title ?? 'Professor'),
              avatar: p.photoUrl,
              role: 'professor',
              mutualConnections: 0,
              reason: 'Same project',
            });
          }
        } else if (role === 'business') {
          const b = await prisma.business.findUnique({
            where: { id: m.userId },
            select: { id: true, companyName: true, profileImageUrl: true },
          });
          if (b) {
            addSuggestion({
              id: b.id,
              name: b.companyName,
              title: b.companyName || 'Business',
              avatar: b.profileImageUrl,
              role: 'business',
              mutualConnections: 0,
              reason: 'Same project',
            });
          }
        }
      }
    }

    // --- Pad with general users if still not enough ---
    if (suggestions.length < limit) {
      const allExclude = new Set([...excludeIds, ...seenIds]);

      const extraStudents = await prisma.student.findMany({
        where: { id: { notIn: Array.from(allExclude) } },
        select: { id: true, fullName: true, university: true, course: true, imageUrl: true },
        take: limit - suggestions.length,
      });

      for (const s of extraStudents) {
        addSuggestion({
          id: s.id,
          name: s.fullName,
          title: s.university
            ? (s.course ? `${s.course} at ${s.university}` : `Student at ${s.university}`)
            : 'Student',
          avatar: s.imageUrl,
          role: 'student',
          mutualConnections: 0,
          reason: 'People you may know',
        });
      }
    }

    res.json({ success: true, suggestions: shuffle(suggestions).slice(0, limit) });
  } catch (error) {
    console.error('Error fetching suggested connections:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? (error as any).message : undefined,
    });
  }
};

export const connectWithUser = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { targetUserId, targetUserRole } = req.body;
    if (!targetUserId || !targetUserRole) {
      return res.status(400).json({ message: 'targetUserId and targetUserRole are required' });
    }

    const { id: currentUserId } = req.user;

    // Delegate to the connections logic
    const existingConnection = await prisma.connection.findFirst({
      where: {
        OR: [
          { userId: currentUserId, connectedUserId: targetUserId },
          { userId: targetUserId, connectedUserId: currentUserId }
        ]
      }
    });

    if (existingConnection) {
      if (existingConnection.status === 'ACCEPTED' || existingConnection.status === 'PENDING') {
        return res.status(400).json({ message: 'Connection already exists or is pending' });
      }
      if (existingConnection.status === 'DECLINED') {
        await prisma.connection.delete({ where: { id: existingConnection.id } });
      }
    }

    let userType = req.user.role.toUpperCase();
    await prisma.connection.create({
      data: {
        userId: currentUserId,
        connectedUserId: targetUserId,
        userType: userType as any,
        connectedUserType: targetUserRole.toUpperCase() as any,
        status: 'PENDING'
      }
    });

    res.json({ success: true, message: 'Connection request sent successfully' });
  } catch (error) {
    console.error('Error connecting with user:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};
