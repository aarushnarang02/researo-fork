import { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { PrismaClient, NotificationType } from '@prisma/client';
import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary';
import streamifier from 'streamifier';
import { addProjectChatParticipant, removeProjectChatParticipant } from '../utils/projectChatHelper';
import { createNotification } from './notificationController';

const prisma = new PrismaClient();

// Helper: check if user is project leader
const isProjectLeader = async (projectId: string, userId: string): Promise<boolean> => {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) return false;
  return project.professorId === userId || project.businessId === userId || project.studentId === userId;
};

// Helper: get project member record
const getProjectMember = async (projectId: string, userId: string) => {
  return prisma.projectMember.findUnique({ where: { projectId_userId: { projectId, userId } } });
};

// Helper: upload file to cloudinary or local disk
const uploadToCloudinary = (fileBuffer: Buffer, folder: string, resourceType: 'image' | 'raw' | 'auto' = 'auto', originalName = 'file'): Promise<{ secure_url: string }> => {
  if (!isCloudinaryConfigured) {
    const uploadDir = path.join(process.cwd(), 'uploads', folder);
    fs.mkdirSync(uploadDir, { recursive: true });
    const filename = `${Date.now()}_${originalName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    fs.writeFileSync(path.join(uploadDir, filename), fileBuffer);
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:5000';
    return Promise.resolve({ secure_url: `${backendUrl}/uploads/${folder}/${filename}` });
  }
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: resourceType },
      (error: any, result: any) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    streamifier.createReadStream(fileBuffer).pipe(stream);
  });
};

// Helper: enrich user name from id
const getUserName = async (userId: string, userType: string): Promise<string> => {
  switch (userType) {
    case 'student': {
      const s = await prisma.student.findUnique({ where: { id: userId }, select: { fullName: true } });
      return s?.fullName || 'Unknown';
    }
    case 'professor': {
      const p = await prisma.professor.findUnique({ where: { id: userId }, select: { fullName: true } });
      return p?.fullName || 'Unknown';
    }
    case 'business': {
      const b = await prisma.business.findUnique({ where: { id: userId }, select: { companyName: true } });
      return b?.companyName || 'Unknown';
    }
    default: return 'Unknown';
  }
};

// ============ TEAM MANAGEMENT ============

export const getProjectTeam = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;

    const [members, project, professorApps, studentApps, businessApps] = await Promise.all([
      prisma.projectMember.findMany({ where: { projectId }, orderBy: { joinedAt: 'asc' } }),
      prisma.project.findUnique({ where: { id: projectId }, select: { professorId: true, businessId: true, studentId: true } }),
      prisma.professorApplication.findMany({ where: { projectId } }),
      prisma.studentApplication.findMany({ where: { projectId } }),
      prisma.businessApplication.findMany({ where: { projectId } }),
    ]);

    // Enrich members with user details
    const enrichedMembers = await Promise.all(
      members.map(async (member) => {
        let userInfo: any = {};
        switch (member.userType) {
          case 'student':
            userInfo = await prisma.student.findUnique({
              where: { id: member.userId },
              select: { fullName: true, imageUrl: true, email: true, university: true }
            });
            break;
          case 'professor':
            userInfo = await prisma.professor.findUnique({
              where: { id: member.userId },
              select: { fullName: true, photoUrl: true, email: true, university: true, department: true }
            });
            break;
          case 'business':
            userInfo = await prisma.business.findUnique({
              where: { id: member.userId },
              select: { companyName: true, profileImageUrl: true, email: true, industry: true }
            });
            break;
        }
        return {
          ...member,
          fullName: userInfo?.fullName || userInfo?.companyName || 'Unknown',
          avatar: userInfo?.imageUrl || userInfo?.photoUrl || userInfo?.profileImageUrl,
          email: userInfo?.email,
          organization: userInfo?.university || userInfo?.department || userInfo?.industry || '',
          isLeader: project?.professorId === member.userId || project?.businessId === member.userId || project?.studentId === member.userId,
        };
      })
    );

    res.json({
      members: enrichedMembers,
      applications: {
        professor: professorApps,
        student: studentApps,
        business: businessApps,
      },
    });
  } catch (error) {
    console.error('Error fetching project team:', error);
    res.status(500).json({ error: 'Failed to fetch project team' });
  }
};

export const addProjectMember = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const { userId, userType, role, requesterId } = req.body;

    const isLeader = await isProjectLeader(projectId, requesterId);
    if (!isLeader) return res.status(403).json({ error: 'Only project leader can add members' });

    const existing = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } }
    });
    if (existing) return res.status(400).json({ error: 'User is already a team member' });

    const userName = await getUserName(userId, userType);
    const member = await prisma.projectMember.create({
      data: { projectId, userId, userType, role: role || 'member' }
    });

    try { await addProjectChatParticipant(projectId, userId, userType); } catch (e) { console.error('Error auto-adding chat participant:', e); }

    res.json({ ...member, fullName: userName });
  } catch (error) {
    console.error('Error adding project member:', error);
    res.status(500).json({ error: 'Failed to add project member' });
  }
};

export const updateMemberRole = async (req: Request, res: Response) => {
  try {
    const { projectId, memberId } = req.params;
    const { role, requesterId } = req.body;

    const isLeader = await isProjectLeader(projectId, requesterId);
    if (!isLeader) return res.status(403).json({ error: 'Only project leader can change roles' });

    const member = await prisma.projectMember.update({
      where: { id: memberId },
      data: { role }
    });

    res.json(member);
  } catch (error) {
    console.error('Error updating member role:', error);
    res.status(500).json({ error: 'Failed to update member role' });
  }
};

export const toggleBudgetAccess = async (req: Request, res: Response) => {
  try {
    const { projectId, memberId } = req.params;
    const { requesterId } = req.body;

    const isLeader = await isProjectLeader(projectId, requesterId);
    if (!isLeader) return res.status(403).json({ error: 'Only project leader can toggle budget access' });

    const member = await prisma.projectMember.findUnique({ where: { id: memberId } });
    if (!member) return res.status(404).json({ error: 'Member not found' });

    const updated = await prisma.projectMember.update({
      where: { id: memberId },
      data: { canViewBudget: !member.canViewBudget }
    });

    res.json(updated);
  } catch (error) {
    console.error('Error toggling budget access:', error);
    res.status(500).json({ error: 'Failed to toggle budget access' });
  }
};

export const removeProjectMember = async (req: Request, res: Response) => {
  try {
    const { projectId, memberId } = req.params;
    const { requesterId } = req.body;

    const isLeader = await isProjectLeader(projectId, requesterId);
    if (!isLeader) return res.status(403).json({ error: 'Only project leader can remove members' });

    const member = await prisma.projectMember.findUnique({ where: { id: memberId } });
    if (!member) return res.status(404).json({ error: 'Member not found' });

    // Cannot remove the leader
    const leaderCheck = await isProjectLeader(projectId, member.userId);
    if (leaderCheck) return res.status(400).json({ error: 'Cannot remove project leader' });

    await prisma.projectMember.delete({ where: { id: memberId } });

    try { await removeProjectChatParticipant(projectId, member.userId); } catch (e) { console.error('Error auto-removing chat participant:', e); }

    res.json({ success: true });
  } catch (error) {
    console.error('Error removing project member:', error);
    res.status(500).json({ error: 'Failed to remove project member' });
  }
};

// ============ DOCUMENTS ============

export const getProjectDocuments = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const documents = await prisma.projectDocument.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' }
    });
    res.json(documents);
  } catch (error) {
    console.error('Error fetching documents:', error);
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
};

export const uploadProjectDocument = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const { description, uploadedById, uploadedByType, uploadedByName } = req.body;
    const file = req.file;

    if (!file) return res.status(400).json({ error: 'No file provided' });

    const result = await uploadToCloudinary(file.buffer, 'project-documents', 'auto', file.originalname);

    const normalizedType = (uploadedByType || '').toLowerCase() as any;
    const document = await prisma.projectDocument.create({
      data: {
        projectId,
        fileName: file.originalname,
        fileUrl: result.secure_url,
        fileType: file.mimetype,
        fileSize: file.size,
        description: description || '',
        uploadedById,
        uploadedByType: normalizedType,
        uploadedByName: (uploadedByName && uploadedByName !== 'undefined') ? uploadedByName : 'Unknown',
      }
    });

    res.json(document);
  } catch (error) {
    console.error('Error uploading document:', error);
    res.status(500).json({ error: 'Failed to upload document' });
  }
};

export const deleteProjectDocument = async (req: Request, res: Response) => {
  try {
    const { projectId, documentId } = req.params;
    const { requesterId } = req.body;

    const doc = await prisma.projectDocument.findUnique({ where: { id: documentId } });
    if (!doc) return res.status(404).json({ error: 'Document not found' });

    const isLeader = await isProjectLeader(projectId, requesterId);
    if (doc.uploadedById !== requesterId && !isLeader) {
      return res.status(403).json({ error: 'Only the uploader or project leader can delete this document' });
    }

    await prisma.projectDocument.delete({ where: { id: documentId } });
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting document:', error);
    res.status(500).json({ error: 'Failed to delete document' });
  }
};

// ============ MILESTONES & TASKS ============

export const getProjectMilestones = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const milestones = await prisma.projectMilestone.findMany({
      where: { projectId },
      include: { tasks: { orderBy: { createdAt: 'asc' } } },
      orderBy: { orderIndex: 'asc' }
    });
    res.json(milestones);
  } catch (error) {
    console.error('Error fetching milestones:', error);
    res.status(500).json({ error: 'Failed to fetch milestones' });
  }
};

export const createMilestone = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const { title, description, targetDate, orderIndex } = req.body;

    const count = await prisma.projectMilestone.count({ where: { projectId } });
    const milestone = await prisma.projectMilestone.create({
      data: {
        projectId,
        title,
        description,
        targetDate: targetDate ? new Date(targetDate) : null,
        orderIndex: orderIndex ?? count,
      }
    });

    res.json(milestone);
  } catch (error) {
    console.error('Error creating milestone:', error);
    res.status(500).json({ error: 'Failed to create milestone' });
  }
};

export const updateMilestone = async (req: Request, res: Response) => {
  try {
    const { milestoneId } = req.params;
    const { title, description, targetDate, status, progress } = req.body;

    const data: any = {};
    if (title !== undefined) data.title = title;
    if (description !== undefined) data.description = description;
    if (targetDate !== undefined) data.targetDate = targetDate ? new Date(targetDate) : null;
    if (status !== undefined) data.status = status;
    if (progress !== undefined) data.progress = progress;
    if (status === 'completed') data.completedAt = new Date();

    const milestone = await prisma.projectMilestone.update({
      where: { id: milestoneId },
      data,
      include: { tasks: true }
    });

    res.json(milestone);
  } catch (error) {
    console.error('Error updating milestone:', error);
    res.status(500).json({ error: 'Failed to update milestone' });
  }
};

export const deleteMilestone = async (req: Request, res: Response) => {
  try {
    const { milestoneId } = req.params;
    await prisma.projectMilestone.delete({ where: { id: milestoneId } });
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting milestone:', error);
    res.status(500).json({ error: 'Failed to delete milestone' });
  }
};

export const createTask = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const { title, description, milestoneId, assignedToId, assignedToType, assignedToName, priority, dueDate } = req.body;

    const task = await prisma.projectTask.create({
      data: {
        projectId,
        title,
        description,
        milestoneId,
        assignedToId,
        assignedToType,
        assignedToName,
        priority: priority || 'medium',
        dueDate: dueDate ? new Date(dueDate) : null,
      }
    });

    res.json(task);
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
};

export const updateTask = async (req: Request, res: Response) => {
  try {
    const { taskId } = req.params;
    const { title, description, status, priority, assignedToId, assignedToType, assignedToName, dueDate, milestoneId } = req.body;

    const data: any = {};
    if (title !== undefined) data.title = title;
    if (description !== undefined) data.description = description;
    if (status !== undefined) data.status = status;
    if (priority !== undefined) data.priority = priority;
    if (assignedToId !== undefined) data.assignedToId = assignedToId;
    if (assignedToType !== undefined) data.assignedToType = assignedToType;
    if (assignedToName !== undefined) data.assignedToName = assignedToName;
    if (dueDate !== undefined) data.dueDate = dueDate ? new Date(dueDate) : null;
    if (milestoneId !== undefined) data.milestoneId = milestoneId;
    if (status === 'completed') data.completedAt = new Date();

    const task = await prisma.projectTask.update({
      where: { id: taskId },
      data,
    });

    // Auto-recalculate parent milestone progress from task completion
    if (task.milestoneId) {
      const sibling = await prisma.projectTask.findMany({ where: { milestoneId: task.milestoneId } });
      const total = sibling.length;
      const done = sibling.filter(t => t.status === 'completed').length;
      const newProgress = total > 0 ? Math.round((done / total) * 100) : 0;
      const newStatus = newProgress === 100 ? 'completed' : newProgress > 0 ? 'in_progress' : 'pending';
      await prisma.projectMilestone.update({
        where: { id: task.milestoneId },
        data: { progress: newProgress, status: newStatus },
      });
    }

    res.json(task);
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
};

export const deleteTask = async (req: Request, res: Response) => {
  try {
    const { taskId } = req.params;
    await prisma.projectTask.delete({ where: { id: taskId } });
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
};

export const getProjectProgress = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;

    const [milestones, tasks] = await Promise.all([
      prisma.projectMilestone.findMany({ where: { projectId } }),
      prisma.projectTask.findMany({ where: { projectId } }),
    ]);

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;

    const totalMilestones = milestones.length;
    const tasksByMilestone = tasks.reduce((acc, t) => {
      if (t.milestoneId) {
        if (!acc[t.milestoneId]) acc[t.milestoneId] = [];
        acc[t.milestoneId].push(t);
      }
      return acc;
    }, {} as Record<string, typeof tasks>);
    const completedMilestones = milestones.filter(m => {
      const mt = tasksByMilestone[m.id] || [];
      return mt.length > 0 ? mt.every(t => t.status === 'completed') : m.status === 'completed';
    }).length;

    const overallProgress = totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

    res.json({
      overallProgress,
      milestones: { total: totalMilestones, completed: completedMilestones },
      tasks: { total: totalTasks, completed: completedTasks, inProgress: inProgressTasks, todo: totalTasks - completedTasks - inProgressTasks },
    });
  } catch (error) {
    console.error('Error fetching progress:', error);
    res.status(500).json({ error: 'Failed to fetch progress' });
  }
};

// ============ COMMUNICATIONS ============

export const getProjectMeetings = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const meetings = await prisma.projectMeeting.findMany({
      where: { projectId },
      include: { actionItems: true },
      orderBy: { meetingDate: 'desc' }
    });
    res.json(meetings);
  } catch (error) {
    console.error('Error fetching meetings:', error);
    res.status(500).json({ error: 'Failed to fetch meetings' });
  }
};

export const createMeeting = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const { title, description, meetingDate, meetingLink, duration, createdById, createdByName } = req.body;

    const meeting = await prisma.projectMeeting.create({
      data: {
        projectId,
        title,
        description,
        meetingDate: new Date(meetingDate),
        meetingLink,
        duration,
        createdById,
        createdByName,
      }
    });

    // Notify all project members (except the creator) about the new meeting
    try {
      const members = await prisma.projectMember.findMany({
        where: { projectId, userId: { not: createdById } },
        select: { userId: true, userType: true }
      });
      const notifContent = `New meeting scheduled: "${title}" on ${new Date(meetingDate).toLocaleDateString()}${meetingLink ? ` — ${meetingLink}` : ''}`;
      await Promise.all(
        members.map(m =>
          createNotification(
            'PROJECT_APPLICATION' as NotificationType,
            notifContent,
            m.userId,
            m.userType.toLowerCase() as 'student' | 'professor' | 'business',
            undefined,
            projectId,
            'project'
          )
        )
      );
    } catch (notifErr) {
      console.error('Failed to send meeting notifications:', notifErr);
    }

    res.json(meeting);
  } catch (error) {
    console.error('Error creating meeting:', error);
    res.status(500).json({ error: 'Failed to create meeting' });
  }
};

export const updateMeeting = async (req: Request, res: Response) => {
  try {
    const { meetingId } = req.params;
    const { title, description, meetingDate, meetingLink, duration, notes } = req.body;

    const data: any = {};
    if (title !== undefined) data.title = title;
    if (description !== undefined) data.description = description;
    if (meetingDate !== undefined) data.meetingDate = new Date(meetingDate);
    if (meetingLink !== undefined) data.meetingLink = meetingLink;
    if (duration !== undefined) data.duration = duration;
    if (notes !== undefined) data.notes = notes;

    const meeting = await prisma.projectMeeting.update({
      where: { id: meetingId },
      data,
      include: { actionItems: true }
    });

    res.json(meeting);
  } catch (error) {
    console.error('Error updating meeting:', error);
    res.status(500).json({ error: 'Failed to update meeting' });
  }
};

export const deleteMeeting = async (req: Request, res: Response) => {
  try {
    const { meetingId } = req.params;
    await prisma.projectMeeting.delete({ where: { id: meetingId } });
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting meeting:', error);
    res.status(500).json({ error: 'Failed to delete meeting' });
  }
};

export const getActionItems = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const items = await prisma.projectActionItem.findMany({
      where: { projectId },
      include: { meeting: { select: { title: true, meetingDate: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(items);
  } catch (error) {
    console.error('Error fetching action items:', error);
    res.status(500).json({ error: 'Failed to fetch action items' });
  }
};

export const createActionItem = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const { title, meetingId, assignedToId, assignedToType, assignedToName, dueDate } = req.body;

    const item = await prisma.projectActionItem.create({
      data: {
        projectId,
        title,
        meetingId,
        assignedToId,
        assignedToType,
        assignedToName,
        dueDate: dueDate ? new Date(dueDate) : null,
      }
    });

    res.json(item);
  } catch (error) {
    console.error('Error creating action item:', error);
    res.status(500).json({ error: 'Failed to create action item' });
  }
};

export const updateActionItem = async (req: Request, res: Response) => {
  try {
    const { itemId } = req.params;
    const { title, status, assignedToId, assignedToType, assignedToName, dueDate } = req.body;

    const data: any = {};
    if (title !== undefined) data.title = title;
    if (status !== undefined) data.status = status;
    if (assignedToId !== undefined) data.assignedToId = assignedToId;
    if (assignedToType !== undefined) data.assignedToType = assignedToType;
    if (assignedToName !== undefined) data.assignedToName = assignedToName;
    if (dueDate !== undefined) data.dueDate = dueDate ? new Date(dueDate) : null;
    if (status === 'completed') data.completedAt = new Date();

    const item = await prisma.projectActionItem.update({
      where: { id: itemId },
      data,
    });

    res.json(item);
  } catch (error) {
    console.error('Error updating action item:', error);
    res.status(500).json({ error: 'Failed to update action item' });
  }
};

// ============ BUDGET ============

export const getProjectBudget = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const { userId } = req.query;

    // Check access
    const isLeader = await isProjectLeader(projectId, userId as string);
    if (!isLeader) {
      const member = await getProjectMember(projectId, userId as string);
      if (!member || !member.canViewBudget) {
        return res.status(403).json({ error: 'You do not have access to view the budget' });
      }
    }

    const items = await prisma.projectBudgetItem.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' }
    });

    res.json(items);
  } catch (error) {
    console.error('Error fetching budget:', error);
    res.status(500).json({ error: 'Failed to fetch budget' });
  }
};

export const addBudgetItem = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const { category, description, amount, type, date, addedById, addedByName, requesterId } = req.body;

    const isLeader = await isProjectLeader(projectId, requesterId || addedById);
    const member = await getProjectMember(projectId, requesterId || addedById);
    if (!isLeader && (!member || member.role === 'member')) {
      return res.status(403).json({ error: 'Only leader or admin can add budget items' });
    }

    const item = await prisma.projectBudgetItem.create({
      data: {
        projectId,
        category,
        description,
        amount: parseFloat(amount),
        type,
        date: date ? new Date(date) : null,
        addedById: addedById || requesterId,
        addedByName,
      }
    });

    res.json(item);
  } catch (error) {
    console.error('Error adding budget item:', error);
    res.status(500).json({ error: 'Failed to add budget item' });
  }
};

export const updateBudgetItem = async (req: Request, res: Response) => {
  try {
    const { itemId } = req.params;
    const { category, description, amount, type, date } = req.body;

    const data: any = {};
    if (category !== undefined) data.category = category;
    if (description !== undefined) data.description = description;
    if (amount !== undefined) data.amount = parseFloat(amount);
    if (type !== undefined) data.type = type;
    if (date !== undefined) data.date = date ? new Date(date) : null;

    const item = await prisma.projectBudgetItem.update({ where: { id: itemId }, data });
    res.json(item);
  } catch (error) {
    console.error('Error updating budget item:', error);
    res.status(500).json({ error: 'Failed to update budget item' });
  }
};

export const deleteBudgetItem = async (req: Request, res: Response) => {
  try {
    const { itemId } = req.params;
    await prisma.projectBudgetItem.delete({ where: { id: itemId } });
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting budget item:', error);
    res.status(500).json({ error: 'Failed to delete budget item' });
  }
};

export const getBudgetSummary = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const { userId } = req.query;

    const isLeader = await isProjectLeader(projectId, userId as string);
    if (!isLeader) {
      const member = await getProjectMember(projectId, userId as string);
      if (!member || !member.canViewBudget) {
        return res.status(403).json({ error: 'You do not have access to view the budget' });
      }
    }

    const items = await prisma.projectBudgetItem.findMany({ where: { projectId } });

    const planned = items.filter(i => i.type === 'planned').reduce((sum, i) => sum + i.amount, 0);
    const actual = items.filter(i => i.type === 'actual').reduce((sum, i) => sum + i.amount, 0);

    // Category breakdown
    const categories: Record<string, { planned: number; actual: number }> = {};
    items.forEach(item => {
      if (!categories[item.category]) categories[item.category] = { planned: 0, actual: 0 };
      categories[item.category][item.type as 'planned' | 'actual'] += item.amount;
    });

    res.json({ totalPlanned: planned, totalActual: actual, remaining: planned - actual, categories });
  } catch (error) {
    console.error('Error fetching budget summary:', error);
    res.status(500).json({ error: 'Failed to fetch budget summary' });
  }
};

// ============ PUBLICATIONS ============

export const getPublications = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const publications = await prisma.projectPublication.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' }
    });
    res.json(publications);
  } catch (error) {
    console.error('Error fetching publications:', error);
    res.status(500).json({ error: 'Failed to fetch publications' });
  }
};

export const createPublication = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const { title, authors, venue, doi, url, publishDate, status, abstract, addedById } = req.body;

    const pub = await prisma.projectPublication.create({
      data: {
        projectId, title, authors, venue, doi, url,
        publishDate: publishDate ? new Date(publishDate) : null,
        status: status || 'draft', abstract, addedById,
      }
    });

    res.json(pub);
  } catch (error) {
    console.error('Error creating publication:', error);
    res.status(500).json({ error: 'Failed to create publication' });
  }
};

export const updatePublication = async (req: Request, res: Response) => {
  try {
    const { pubId } = req.params;
    const { title, authors, venue, doi, url, publishDate, status, abstract } = req.body;

    const data: any = {};
    if (title !== undefined) data.title = title;
    if (authors !== undefined) data.authors = authors;
    if (venue !== undefined) data.venue = venue;
    if (doi !== undefined) data.doi = doi;
    if (url !== undefined) data.url = url;
    if (publishDate !== undefined) data.publishDate = publishDate ? new Date(publishDate) : null;
    if (status !== undefined) data.status = status;
    if (abstract !== undefined) data.abstract = abstract;

    const pub = await prisma.projectPublication.update({ where: { id: pubId }, data });
    res.json(pub);
  } catch (error) {
    console.error('Error updating publication:', error);
    res.status(500).json({ error: 'Failed to update publication' });
  }
};

export const deletePublication = async (req: Request, res: Response) => {
  try {
    const { pubId } = req.params;
    await prisma.projectPublication.delete({ where: { id: pubId } });
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting publication:', error);
    res.status(500).json({ error: 'Failed to delete publication' });
  }
};

// ============ DELIVERABLES ============

export const getDeliverables = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const deliverables = await prisma.projectDeliverable.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' }
    });
    res.json(deliverables);
  } catch (error) {
    console.error('Error fetching deliverables:', error);
    res.status(500).json({ error: 'Failed to fetch deliverables' });
  }
};

export const createDeliverable = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const { title, description, dueDate, assignedToId, assignedToName, documentId } = req.body;

    const del = await prisma.projectDeliverable.create({
      data: {
        projectId, title, description,
        dueDate: dueDate ? new Date(dueDate) : null,
        assignedToId, assignedToName, documentId,
      }
    });

    res.json(del);
  } catch (error) {
    console.error('Error creating deliverable:', error);
    res.status(500).json({ error: 'Failed to create deliverable' });
  }
};

export const updateDeliverable = async (req: Request, res: Response) => {
  try {
    const { delId } = req.params;
    const { title, description, dueDate, status, assignedToId, assignedToName, documentId } = req.body;

    const data: any = {};
    if (title !== undefined) data.title = title;
    if (description !== undefined) data.description = description;
    if (dueDate !== undefined) data.dueDate = dueDate ? new Date(dueDate) : null;
    if (status !== undefined) data.status = status;
    if (assignedToId !== undefined) data.assignedToId = assignedToId;
    if (assignedToName !== undefined) data.assignedToName = assignedToName;
    if (documentId !== undefined) data.documentId = documentId;
    if (status === 'submitted') data.submittedAt = new Date();

    const del = await prisma.projectDeliverable.update({ where: { id: delId }, data });
    res.json(del);
  } catch (error) {
    console.error('Error updating deliverable:', error);
    res.status(500).json({ error: 'Failed to update deliverable' });
  }
};

export const deleteDeliverable = async (req: Request, res: Response) => {
  try {
    const { delId } = req.params;
    await prisma.projectDeliverable.delete({ where: { id: delId } });
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting deliverable:', error);
    res.status(500).json({ error: 'Failed to delete deliverable' });
  }
};
