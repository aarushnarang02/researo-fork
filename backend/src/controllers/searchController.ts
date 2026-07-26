import type { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const globalSearch = async (req: Request, res: Response) => {
  try {
    console.log('Global search called');
    console.log('req.user:', req.user);
    
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { q: query, type, limit = 10 } = req.query;
    
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const searchLimit = Math.min(parseInt(limit as string) || 10, 50);
    const searchTerm = `%${query}%`;
    
    console.log(`Searching for: "${query}", type: ${type}, limit: ${searchLimit}`);

    let results: any = {
      users: [],
      projects: [],
      discussions: [],
      blogs: [],
      total: 0
    };

    try {
      // Search Users (Students, Professors, Businesses)
      if (!type || type === 'users') {
        // Search Students
        const students = await prisma.student.findMany({
          where: {
            OR: [
              { fullName: { contains: query, mode: 'insensitive' } },
              { email: { contains: query, mode: 'insensitive' } },
              { university: { contains: query, mode: 'insensitive' } },
              { course: { contains: query, mode: 'insensitive' } }
            ]
          },
          select: {
            id: true,
            fullName: true,
            email: true,
            university: true,
            course: true,
            imageUrl: true,
            location: true
          },
          take: searchLimit
        }).catch(err => {
          console.warn('Student search failed:', err);
          return [];
        });

        // Search Professors
        const professors = await prisma.professor.findMany({
          where: {
            OR: [
              { fullName: { contains: query, mode: 'insensitive' } },
              { email: { contains: query, mode: 'insensitive' } },
              { university: { contains: query, mode: 'insensitive' } },
              { department: { contains: query, mode: 'insensitive' } },
              { position: { contains: query, mode: 'insensitive' } },
              { bio: { contains: query, mode: 'insensitive' } }
            ]
          },
          select: {
            id: true,
            fullName: true,
            email: true,
            university: true,
            department: true,
            position: true,
            photoUrl: true,
            location: true,
            bio: true
          },
          take: searchLimit
        });

        // Search Businesses
        const businesses = await prisma.business.findMany({
          where: {
            OR: [
              { companyName: { contains: query, mode: 'insensitive' } },
              { email: { contains: query, mode: 'insensitive' } },
              { industry: { contains: query, mode: 'insensitive' } },
              { location: { contains: query, mode: 'insensitive' } },
              { description: { contains: query, mode: 'insensitive' } }
            ]
          },
          select: {
            id: true,
            companyName: true,
            email: true,
            industry: true,
            location: true,
            description: true,
            profileImageUrl: true
          },
          take: searchLimit
        });

        // Format user results
        results.users = [
          ...students.map((student: any) => ({
            id: student.id,
            name: student.fullName,
            email: student.email,
            type: 'student',
            subtitle: `${student.course} at ${student.university}`,
            location: student.location,
            avatar: student.imageUrl,
            university: student.university
          })),
          ...professors.map((professor: any) => ({
            id: professor.id,
            name: professor.fullName,
            email: professor.email,
            type: 'professor',
            subtitle: `${professor.position || 'Professor'} at ${professor.university}`,
            location: professor.location,
            avatar: professor.photoUrl,
            university: professor.university,
            department: professor.department
          })),
          ...businesses.map((business: any) => ({
            id: business.id,
            name: business.companyName,
            email: business.email,
            type: 'business',
            subtitle: `${business.industry} • ${business.location}`,
            location: business.location,
            avatar: business.profileImageUrl,
            industry: business.industry
          }))
        ].slice(0, searchLimit);
      }

      // Search Projects
      if (!type || type === 'projects') {
        const projects = await prisma.project.findMany({
          where: {
            OR: [
              { 
                topic: { 
                  not: null,
                  contains: query, 
                  mode: 'insensitive' 
                } 
              },
              { 
                content: { 
                  not: null,
                  contains: query, 
                  mode: 'insensitive' 
                } 
              },
              { 
                tags: { 
                  hasSome: [query] 
                } 
              }
            ]
          },
          select: {
            id: true,
            topic: true,
            content: true,
            category: true,
            type: true,
            status: true,
            tags: true,
            createdAt: true,
            professor: {
              select: {
                id: true,
                fullName: true,
                university: true,
                photoUrl: true
              }
            },
            business: {
              select: {
                id: true,
                companyName: true,
                profileImageUrl: true
              }
            },
            student: {
              select: {
                id: true,
                fullName: true,
                university: true,
                imageUrl: true
              }
            }
          },
          take: searchLimit,
          orderBy: { createdAt: 'desc' }
        });

        results.projects = projects.map((project: any) => ({
          id: project.id,
          title: project.topic,
          content: project.content.substring(0, 150) + '...',
          category: project.category,
          type: project.type,
          status: project.status,
          tags: project.tags,
          createdAt: project.createdAt,
          author: project.Professor ? {
            id: project.Professor.id,
            name: project.Professor.fullName,
            type: 'professor',
            avatar: project.Professor.photoUrl,
            subtitle: project.Professor.university
          } : project.Business ? {
            id: project.Business.id,
            name: project.Business.companyName,
            type: 'business',
            avatar: project.Business.profileImageUrl,
            subtitle: 'Company'
          } : project.Student ? {
            id: project.Student.id,
            name: project.Student.fullName,
            type: 'student',
            avatar: project.Student.imageUrl,
            subtitle: project.Student.university
          } : null
        }));
      }

      // Search Discussions
      if (!type || type === 'discussions') {
        const discussions = await prisma.discussion.findMany({
          where: {
            OR: [
              { title: { contains: query, mode: 'insensitive' } },
              { description: { contains: query, mode: 'insensitive' } },
              { category: { contains: query, mode: 'insensitive' } },
              { 
                subcategory: { 
                  contains: query, 
                  mode: 'insensitive',
                  not: ""
                } 
              }
            ]
          },
          select: {
            id: true,
            title: true,
            description: true,
            category: true,
            subcategory: true,
            status: true,
            upvotes: true,
            downvotes: true,
            answerCount: true,
            createdAt: true,
            student: {
              select: {
                id: true,
                fullName: true,
                university: true,
                imageUrl: true
              }
            }
          },
          take: searchLimit,
          orderBy: { createdAt: 'desc' }
        }).catch(err => {
          console.warn('Discussion search failed:', err);
          return [];
        });

        results.discussions = discussions.map((discussion: any) => ({
          id: discussion.id,
          title: discussion.title,
          description: discussion.description.substring(0, 150) + '...',
          category: discussion.category,
          subcategory: discussion.subcategory,
          status: discussion.status,
          upvotes: discussion.upvotes,
          answerCount: discussion.answerCount,
          createdAt: discussion.createdAt,
          author: {
            id: discussion.Student.id,
            name: discussion.Student.fullName,
            type: 'student',
            avatar: discussion.Student.imageUrl,
            subtitle: discussion.Student.university
          }
        }));
      }

      // Search Blogs
      if (!type || type === 'blogs') {
        const blogs = await prisma.blog.findMany({
          where: {
            OR: [
              { title: { contains: query, mode: 'insensitive' } },
              { content: { contains: query, mode: 'insensitive' } }
            ]
          },
          select: {
            id: true,
            title: true,
            content: true,
            likes: true,
            dislikes: true,
            createdAt: true,
            blogImage: true,
            professor: {
              select: {
                id: true,
                fullName: true,
                university: true,
                photoUrl: true
              }
            },
            business: {
              select: {
                id: true,
                companyName: true,
                profileImageUrl: true
              }
            }
          },
          take: searchLimit,
          orderBy: { createdAt: 'desc' }
        });

        results.blogs = blogs.map((blog: any) => ({
          id: blog.id,
          title: blog.title,
          content: blog.content.substring(0, 150) + '...',
          likes: blog.likes,
          createdAt: blog.createdAt,
          image: blog.blogImage,
          author: blog.Professor ? {
            id: blog.Professor.id,
            name: blog.Professor.fullName,
            type: 'professor',
            avatar: blog.Professor.photoUrl,
            subtitle: blog.Professor.university
          } : blog.Business ? {
            id: blog.Business.id,
            name: blog.Business.companyName,
            type: 'business',
            avatar: blog.Business.profileImageUrl,
            subtitle: 'Company'
          } : null
        }));
      }

      results.total = results.users.length + results.projects.length + results.discussions.length + results.blogs.length;

      console.log(`Search completed. Found ${results.total} results.`);

      res.json({
        success: true,
        query,
        results,
        total: results.total
      });

    } catch (dbError) {
      console.error('Database search error:', dbError);
      res.status(500).json({
        success: false,
        message: 'Database search failed',
        error: process.env.NODE_ENV === 'development' ? (dbError as Error).message : undefined
      });
    }

  } catch (error) {
    console.error('Global search error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
    });
  }
};