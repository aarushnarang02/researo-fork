import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const WEIGHTS = {
  taskCompleted: 15,
  milestoneCompleted: 20,
  projectCompleted: 50,
  postCreated: 5,
  projectCreated: 30,
  discussionStarted: 10,
  publicationContributed: 20,
  projectMembership: 10,
  discussionAnswered: 8,
  connectionAccepted: 2,
};

const DONE_STATUSES = ['done', 'completed', 'finished'];

function creatorWhere(userId: string, userRole: string) {
  if (userRole === 'student') return { studentId: userId };
  if (userRole === 'professor') return { professorId: userId };
  return { businessId: userId };
}

async function calcScore(userId: string, userRole: string) {
  const counts = {
    tasksCompleted: 0,
    milestonesCompleted: 0,
    projectsCompleted: 0,
    postsCreated: 0,
    projectsCreated: 0,
    discussionsStarted: 0,
    publicationsContributed: 0,
    projectMemberships: 0,
    discussionsAnswered: 0,
    connectionsAccepted: 0,
  };

  try {
    // Tasks completed assigned to user
    counts.tasksCompleted = await prisma.projectTask.count({
      where: { assignedToId: userId, status: { in: DONE_STATUSES } },
    });

    // Milestones completed in projects where user is a member
    const memberRows = await prisma.projectMember.findMany({
      where: { userId },
      select: { projectId: true },
    });
    const memberProjectIds = memberRows.map((r) => r.projectId);
    counts.milestonesCompleted = await prisma.projectMilestone.count({
      where: {
        projectId: { in: memberProjectIds },
        status: { in: ['completed', 'done'] },
      },
    });

    // Projects created
    const cWhere = creatorWhere(userId, userRole);
    counts.projectsCreated = await prisma.project.count({ where: cWhere });

    // Projects completed (CLOSED) by creator
    counts.projectsCompleted = await prisma.project.count({
      where: { ...cWhere, status: 'CLOSED' },
    });

    // Posts created
    const postAuthorType =
      userRole === 'student' ? 'STUDENT'
      : userRole === 'professor' ? 'PROFESSOR'
      : 'BUSINESS';
    const postIdField = userRole === 'student' ? { studentId: userId }
      : userRole === 'professor' ? { professorId: userId }
      : { businessId: userId };
    counts.postsCreated = await prisma.post.count({
      where: { authorType: postAuthorType as any, ...postIdField },
    });

    // Discussions started (students only)
    if (userRole === 'student') {
      counts.discussionsStarted = await prisma.discussion.count({ where: { studentId: userId } });
    }

    // Publications contributed (addedById)
    counts.publicationsContributed = await prisma.projectPublication.count({
      where: { addedById: userId },
    });

    // Project memberships (not as creator)
    const creatorProjectIds = await prisma.project.findMany({
      where: cWhere,
      select: { id: true },
    });
    const creatorIds = creatorProjectIds.map((p) => p.id);
    counts.projectMemberships = await prisma.projectMember.count({
      where: {
        userId,
        projectId: { notIn: creatorIds.length ? creatorIds : ['__none__'] },
      },
    });

    // Discussions answered (professors and businesses only)
    if (userRole === 'professor') {
      counts.discussionsAnswered = await prisma.answer.count({ where: { professorId: userId } });
    } else if (userRole === 'business') {
      counts.discussionsAnswered = await prisma.answer.count({ where: { businessId: userId } });
    }

    // Connections accepted
    counts.connectionsAccepted = await prisma.connection.count({
      where: {
        OR: [
          { userId, status: 'ACCEPTED' },
          { connectedUserId: userId, status: 'ACCEPTED' },
        ],
      },
    });
  } catch (e) {
    console.error('Score calc error', e);
  }

  const primaryScore =
    counts.tasksCompleted * WEIGHTS.taskCompleted +
    counts.milestonesCompleted * WEIGHTS.milestoneCompleted +
    counts.projectsCompleted * WEIGHTS.projectCompleted +
    counts.postsCreated * WEIGHTS.postCreated +
    counts.projectsCreated * WEIGHTS.projectCreated +
    counts.discussionsStarted * WEIGHTS.discussionStarted;

  const secondaryRaw =
    counts.publicationsContributed * WEIGHTS.publicationContributed +
    counts.projectMemberships * WEIGHTS.projectMembership +
    counts.discussionsAnswered * WEIGHTS.discussionAnswered +
    counts.connectionsAccepted * WEIGHTS.connectionAccepted;

  const secondaryScore = Math.floor(secondaryRaw * 0.5);
  const totalScore = primaryScore + secondaryScore;

  return { totalScore, primaryScore, secondaryScore, counts };
}

function leagueTier(score: number) {
  if (score >= 5000) return { name: 'Diamond', color: '#67E8F9', emoji: '💎', min: 5000, max: Infinity };
  if (score >= 2000) return { name: 'Platinum', color: '#C084FC', emoji: '✦', min: 2000, max: 5000 };
  if (score >= 800)  return { name: 'Gold',     color: '#FCD34D', emoji: '★', min: 800,  max: 2000 };
  if (score >= 300)  return { name: 'Silver',   color: '#9CA3AF', emoji: '◆', min: 300,  max: 800 };
  return                      { name: 'Bronze',  color: '#CD7C2F', emoji: '▲', min: 0,    max: 300 };
}

export const getUserAnalysis = async (req: Request, res: Response) => {
  const { userId, userRole } = req.params;
  try {
    const scoreData = await calcScore(userId, userRole);
    res.json({ ...scoreData, league: leagueTier(scoreData.totalScore), weights: WEIGHTS });
  } catch {
    res.status(500).json({ error: 'Failed to calculate score' });
  }
};

export const getUserLeague = async (req: Request, res: Response) => {
  const { userId, userRole } = req.params;
  try {
    // Weekly seed so the same group competes for a full week
    const weekNum = Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000));
    let seed = weekNum * 31337 + (userId.charCodeAt(0) + userId.charCodeAt(userId.length - 1));

    const lcg = () => {
      seed = (seed * 1664525 + 1013904223) & 0xffffffff;
      return (seed >>> 0) / 0xffffffff;
    };

    // Pull a pool of users (capped at 100 each to stay fast)
    const [students, professors, businesses] = await Promise.all([
      prisma.student.findMany({ select: { id: true, fullName: true, imageUrl: true }, take: 100 }),
      prisma.professor.findMany({ select: { id: true, fullName: true, photoUrl: true }, take: 100 }),
      prisma.business.findMany({ select: { id: true, companyName: true, profileImageUrl: true }, take: 100 }),
    ]);

    type PoolUser = { id: string; name: string; avatar: string | null; role: string };
    const pool: PoolUser[] = [
      ...students.map((u) => ({ id: u.id, name: u.fullName, avatar: u.imageUrl ?? null, role: 'student' })),
      ...professors.map((u) => ({ id: u.id, name: u.fullName, avatar: u.photoUrl ?? null, role: 'professor' })),
      ...businesses.map((u) => ({ id: u.id, name: u.companyName, avatar: u.profileImageUrl ?? null, role: 'business' })),
    ].filter((u) => u.id !== userId);

    // Seeded shuffle
    const shuffled = [...pool].sort(() => lcg() - 0.5);
    const competitors = shuffled.slice(0, 19);

    // Fetch current user data
    let myName = 'You';
    let myAvatar: string | null = null;
    if (userRole === 'student') {
      const u = await prisma.student.findUnique({ where: { id: userId }, select: { fullName: true, imageUrl: true } });
      myName = u?.fullName ?? 'You';
      myAvatar = u?.imageUrl ?? null;
    } else if (userRole === 'professor') {
      const u = await prisma.professor.findUnique({ where: { id: userId }, select: { fullName: true, photoUrl: true } });
      myName = u?.fullName ?? 'You';
      myAvatar = u?.photoUrl ?? null;
    } else {
      const u = await prisma.business.findUnique({ where: { id: userId }, select: { companyName: true, profileImageUrl: true } });
      myName = u?.companyName ?? 'You';
      myAvatar = u?.profileImageUrl ?? null;
    }

    // Compute all scores in parallel
    const allScores = await Promise.all([
      calcScore(userId, userRole),
      ...competitors.map((c) => calcScore(c.id, c.role)),
    ]);

    const leagueMembers = [
      { id: userId, name: myName, avatar: myAvatar, role: userRole, score: allScores[0].totalScore, isCurrentUser: true },
      ...competitors.map((c, i) => ({ ...c, score: allScores[i + 1].totalScore, isCurrentUser: false })),
    ]
      .sort((a, b) => b.score - a.score)
      .map((m, i) => ({ ...m, rank: i + 1 }));

    const myRank = leagueMembers.findIndex((m) => m.isCurrentUser) + 1;
    const myScore = allScores[0].totalScore;

    res.json({
      members: leagueMembers,
      myRank,
      myScore,
      league: leagueTier(myScore),
      weekNum,
    });
  } catch (e) {
    console.error('League error', e);
    res.status(500).json({ error: 'Failed to load league' });
  }
};
