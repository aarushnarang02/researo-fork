import type { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getTrendingTopics = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    // Get total count of projects to enable random selection
    const projectCount = await prisma.project.count();
    const skipProjects = projectCount > 2 ? Math.floor(Math.random() * Math.max(0, projectCount - 2)) : 0;

    // Get 2 random projects
    const randomProjects = await prisma.project.findMany({
      take: 2,
      skip: skipProjects,
      orderBy: {
        createdAt: 'desc'
      },
      select: {
        id: true,
        topic: true,
        content: true,
        type: true,
        status: true,
        createdAt: true,
        professor: {
          select: {
            id: true,
            fullName: true,
            photoUrl: true
          }
        },
        student: {
          select: {
            id: true,
            fullName: true,
            imageUrl: true
          }
        },
        business: {
          select: {
            id: true,
            companyName: true,
            profileImageUrl: true
          }
        }
      }
    });

    // Get total count of discussions to enable random selection
    const discussionCount = await prisma.discussion.count();
    const skipDiscussions = discussionCount > 1 ? Math.floor(Math.random() * Math.max(0, discussionCount - 1)) : 0;

    // Get 1 random discussion
    const randomDiscussions = await prisma.discussion.findMany({
      take: 1,
      skip: skipDiscussions,
      orderBy: {
        createdAt: 'desc'
      },
      select: {
        id: true,
        title: true,
        description: true,
        upvotes: true,
        answerCount: true,
        createdAt: true,
        student: {
          select: {
            id: true,
            fullName: true,
            imageUrl: true
          }
        }
      }
    });

    // Format trends
    const fallbackTrends = [
      ...randomProjects.map((project: any) => ({
        id: project.id,
        title: project.topic || 'Untitled Project',
        posts: 1, // Each project counts as 1 post
        category: project.type?.toLowerCase() || 'general',
        type: 'project' as const,
        score: Math.random() * 10,
        description: project.content?.slice(0, 150) + '...' || 'No description available',
        trendScore: Math.random() * 10, // Random score for fallback
        author: project.professor ? {
          id: project.professor.id,
          name: project.professor.fullName,
          avatar: project.professor.photoUrl,
          type: 'professor'
        } : project.student ? {
          id: project.student.id,
          name: project.student.fullName,
          avatar: project.student.imageUrl,
          type: 'student'
        } : project.business ? {
          id: project.business.id,
          name: project.business.companyName,
          avatar: project.business.profileImageUrl,
          type: 'business'
        } : null,
        createdAt: project.createdAt,
        metadata: {
          status: project.status
        }
      })),
      ...randomDiscussions.map((discussion: any) => ({
        id: discussion.id,
        title: discussion.title,
        posts: discussion.answerCount || 0, // Use answer count as posts
        category: 'general',
        type: 'discussion' as const,
        score: Math.random() * 10,
        description: discussion.description?.slice(0, 150) + '...' || 'No description available',
        trendScore: Math.random() * 10, // Random score for fallback
        author: discussion.student ? {
          id: discussion.student.id,
          name: discussion.student.fullName,
          avatar: discussion.student.imageUrl,
          type: 'student'
        } : null,
        createdAt: discussion.createdAt,
        metadata: {
          upvotes: discussion.upvotes,
          answerCount: discussion.answerCount
        }
      }))
    ];

    res.json({
      success: true,
      trends: fallbackTrends,
      total: fallbackTrends.length,
      isFallback: true
    });

  } catch (error) {
    console.error('Error fetching trending topics:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getTrendingCategoryDetails = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { category } = req.params;
    
    // Simple fallback response
    res.json({
      success: true,
      category,
      details: {
        discussions: [],
        projects: []
      },
      total: 0
    });

  } catch (error) {
    console.error('Error fetching trending category details:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};