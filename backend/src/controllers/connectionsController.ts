import type { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Get user's connections (accepted connections only)
export const getUserConnections = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated' });
      return;
    }

    const userId = req.user.id;
    const { type } = req.query;

    // Get accepted connections where user is either userId or connectedUserId
    const connections = await prisma.connection.findMany({
      where: {
        OR: [
          { userId: userId, status: 'ACCEPTED' },
          { connectedUserId: userId, status: 'ACCEPTED' }
        ],
        ...(type && type !== 'all' ? {
          OR: [
            { userId: userId, connectedUserType: type.toString().toUpperCase() },
            { connectedUserId: userId, userType: type.toString().toUpperCase() }
          ]
        } : {})
      },
      orderBy: { createdAt: 'desc' }
    });

    // Get user details for each connection
    const connectionDetails = await Promise.all(
      connections.map(async (connection) => {
        const isInitiator = connection.userId === userId;
        const targetUserId = isInitiator ? connection.connectedUserId : connection.userId;
        const targetUserType = isInitiator ? connection.connectedUserType : connection.userType;

        let userDetails: any = null;

        switch (targetUserType) {
          case 'STUDENT':
            userDetails = await prisma.student.findUnique({
              where: { id: targetUserId },
              select: {
                id: true,
                fullName: true,
                university: true,
                course: true,
                imageUrl: true,
                createdAt: true
              }
            });
            if (userDetails) {
              userDetails = {
                ...userDetails,
                name: userDetails.fullName,
                title: `${userDetails.course || 'Student'} at ${userDetails.university || 'University'}`,
                avatar: userDetails.imageUrl,
                type: 'student'
              };
            }
            break;

          case 'PROFESSOR':
            userDetails = await prisma.professor.findUnique({
              where: { id: targetUserId },
              select: {
                id: true,
                fullName: true,
                title: true,
                university: true,
                photoUrl: true,
                createdAt: true
              }
            });
            if (userDetails) {
              userDetails = {
                ...userDetails,
                name: userDetails.fullName,
                title: `${userDetails.title || 'Professor'} at ${userDetails.university || 'University'}`,
                avatar: userDetails.photoUrl,
                type: 'professor'
              };
            }
            break;

          case 'BUSINESS':
            userDetails = await prisma.business.findUnique({
              where: { id: targetUserId },
              select: {
                id: true,
                companyName: true,
                industry: true,
                profileImageUrl: true,
                createdAt: true
              }
            });
            if (userDetails) {
              userDetails = {
                ...userDetails,
                name: userDetails.companyName,
                title: `${userDetails.industry || 'Technology'} Company`,
                avatar: userDetails.profileImageUrl,
                type: 'business'
              };
            }
            break;
        }

        if (userDetails) {
          // Calculate mutual connections
          const mutualConnectionsCount = await getMutualConnectionsCount(userId, targetUserId);

          return {
            connectionId: connection.id,
            id: userDetails.id,
            name: userDetails.name,
            title: userDetails.title,
            avatar: userDetails.avatar,
            type: userDetails.type,
            mutualConnections: mutualConnectionsCount,
            connectedAt: connection.createdAt
          };
        }
        return null;
      })
    );

    const validConnections = connectionDetails.filter(conn => conn !== null);

    // Group by type if showing all types
    if (!type || type === 'all') {
      const groupedConnections = {
        students: validConnections.filter(conn => conn.type === 'student'),
        professors: validConnections.filter(conn => conn.type === 'professor'),
        businesses: validConnections.filter(conn => conn.type === 'business')
      };

      res.json({
        success: true,
        connections: groupedConnections,
        total: validConnections.length
      });
    } else {
      res.json({
        success: true,
        connections: validConnections,
        total: validConnections.length
      });
    }

  } catch (error) {
    console.error('Error fetching connections:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get potential connections (people to connect with)
export const getPotentialConnections = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated' });
      return;
    }

    const userId = req.user.id;
    const { type, limit = '20', search } = req.query;
    const trimmedSearch = search ? String(search).trim() : '';
    const searchWords = trimmedSearch ? trimmedSearch.split(/\s+/).filter(w => w.length > 0) : [];

    // Get all existing connections to determine status
    const allConnections = await prisma.connection.findMany({
      where: {
        OR: [
          { userId: userId },
          { connectedUserId: userId }
        ]
      },
      select: {
        userId: true,
        connectedUserId: true,
        status: true,
        updatedAt: true
      }
    });

    // Create a map of user connection statuses
    const connectionStatusMap = new Map<string, { status: string, updatedAt: Date }>();
    const excludedUserIds = new Set<string>([userId]); // Exclude self

    allConnections.forEach(conn => {
      const otherUserId = conn.userId === userId ? conn.connectedUserId : conn.userId;
      
      // Exclude users with ACCEPTED or PENDING connections
      if (conn.status === 'ACCEPTED' || conn.status === 'PENDING') {
        excludedUserIds.add(otherUserId);
      } else if (conn.status === 'DECLINED') {
        // Store declined connection info but don't exclude - we'll include them with disabled status
        connectionStatusMap.set(otherUserId, {
          status: conn.status,
          updatedAt: conn.updatedAt
        });
      }
    });

    const potentialConnections: any[] = [];
    const limitNum = parseInt(limit.toString());

    // Helper function to check if user can send connection request
    const getConnectionStatus = (_userId: string) => {
      return { canConnect: true, reason: null };
    };

    // Fetch students
    if (!type || type === 'all' || type === 'student') {
      const students = await prisma.student.findMany({
        where: {
          id: { notIn: Array.from(excludedUserIds) },
          ...(trimmedSearch ? (searchWords.length > 1 ? {
            AND: searchWords.map(w => ({ fullName: { contains: w, mode: 'insensitive' } }))
          } : {
            OR: [
              { fullName: { contains: trimmedSearch, mode: 'insensitive' } },
              { university: { contains: trimmedSearch, mode: 'insensitive' } },
              { course: { contains: trimmedSearch, mode: 'insensitive' } }
            ]
          }) : {})
        },
        take: limitNum,
        select: {
          id: true,
          fullName: true,
          university: true,
          course: true,
          imageUrl: true,
          createdAt: true
        }
      });

      potentialConnections.push(...students.map(student => {
        const connectionStatus = getConnectionStatus(student.id);
        return {
          id: student.id,
          name: student.fullName,
          title: `${student.course || 'Student'} at ${student.university || 'University'}`,
          avatar: student.imageUrl,
          type: 'student',
          userType: 'STUDENT',
          ...connectionStatus
        };
      }));
    }

    // Fetch professors
    if (!type || type === 'all' || type === 'professor') {
      const professors = await prisma.professor.findMany({
        where: {
          id: { notIn: Array.from(excludedUserIds) },
          ...(trimmedSearch ? (searchWords.length > 1 ? {
            AND: searchWords.map(w => ({ fullName: { contains: w, mode: 'insensitive' } }))
          } : {
            OR: [
              { fullName: { contains: trimmedSearch, mode: 'insensitive' } },
              { title: { contains: trimmedSearch, mode: 'insensitive' } },
              { university: { contains: trimmedSearch, mode: 'insensitive' } }
            ]
          }) : {})
        },
        take: limitNum,
        select: {
          id: true,
          fullName: true,
          title: true,
          university: true,
          photoUrl: true,
          createdAt: true
        }
      });

      potentialConnections.push(...professors.map(professor => {
        const connectionStatus = getConnectionStatus(professor.id);
        return {
          id: professor.id,
          name: professor.fullName,
          title: `${professor.title || 'Professor'} at ${professor.university || 'University'}`,
          avatar: professor.photoUrl,
          type: 'professor',
          userType: 'PROFESSOR',
          ...connectionStatus
        };
      }));
    }

    // Fetch businesses
    if (!type || type === 'all' || type === 'business') {
      const businesses = await prisma.business.findMany({
        where: {
          id: { notIn: Array.from(excludedUserIds) },
          ...(trimmedSearch ? (searchWords.length > 1 ? {
            AND: searchWords.map(w => ({ companyName: { contains: w, mode: 'insensitive' } }))
          } : {
            OR: [
              { companyName: { contains: trimmedSearch, mode: 'insensitive' } },
              { industry: { contains: trimmedSearch, mode: 'insensitive' } }
            ]
          }) : {})
        },
        take: limitNum,
        select: {
          id: true,
          companyName: true,
          industry: true,
          profileImageUrl: true,
          createdAt: true
        }
      });

      potentialConnections.push(...businesses.map(business => {
        const connectionStatus = getConnectionStatus(business.id);
        return {
          id: business.id,
          name: business.companyName,
          title: `${business.industry || 'Technology'} Company`,
          avatar: business.profileImageUrl,
          type: 'business',
          userType: 'BUSINESS',
          ...connectionStatus
        };
      }));
    }

    // Shuffle and apply overall limit
    const shuffledConnections = potentialConnections
      .sort(() => Math.random() - 0.5)
      .slice(0, limitNum);

    res.json({
      success: true,
      connections: shuffledConnections,
      total: shuffledConnections.length
    });

  } catch (error) {
    console.error('Error fetching potential connections:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Send connection request
export const sendConnectionRequest = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated' });
      return;
    }

    const { targetUserId, targetUserType } = req.body;
    const userId = req.user.id;

    if (!targetUserId || !targetUserType) {
      res.status(400).json({ message: 'Target user ID and type are required' });
      return;
    }

    if (targetUserId === userId) {
      res.status(400).json({ message: 'Cannot connect to yourself' });
      return;
    }

    // Check if connection already exists
    const existingConnection = await prisma.connection.findFirst({
      where: {
        OR: [
          { userId: userId, connectedUserId: targetUserId },
          { userId: targetUserId, connectedUserId: userId }
        ]
      }
    });

    if (existingConnection) {
      if (existingConnection.status === 'ACCEPTED' || existingConnection.status === 'PENDING') {
        res.status(400).json({ message: 'Connection already exists or is pending' });
        return;
      }
      
      if (existingConnection.status === 'DECLINED') {
        // Delete the old declined record so a fresh request can be created
        await prisma.connection.delete({ where: { id: existingConnection.id } });
      }
    }

    // Determine user type
    let userType = '';
    if (req.user.role === 'student') userType = 'STUDENT';
    else if (req.user.role === 'professor') userType = 'PROFESSOR';
    else if (req.user.role === 'business') userType = 'BUSINESS';

    // Create connection request
    const connection = await prisma.connection.create({
      data: {
        userId: userId,
        connectedUserId: targetUserId,
        userType: userType as any,
        connectedUserType: targetUserType.toUpperCase() as any,
        status: 'PENDING'
      }
    });

    // Get sender's details for notification
    let senderDetails: any = { name: 'Someone', avatar: null, type: userType.toLowerCase() };
    try {
      if (userType === 'STUDENT') {
        const student = await prisma.student.findUnique({
          where: { id: userId },
          select: { fullName: true, imageUrl: true, university: true, course: true }
        });
        if (student) {
          senderDetails = {
            name: student.fullName,
            avatar: student.imageUrl,
            type: 'student',
            title: `${student.course || 'Student'} at ${student.university || 'University'}`
          };
        }
      } else if (userType === 'PROFESSOR') {
        const professor = await prisma.professor.findUnique({
          where: { id: userId },
          select: { fullName: true, photoUrl: true, university: true, title: true }
        });
        if (professor) {
          senderDetails = {
            name: professor.fullName,
            avatar: professor.photoUrl,
            type: 'professor',
            title: `${professor.title || 'Professor'} at ${professor.university || 'University'}`
          };
        }
      } else if (userType === 'BUSINESS') {
        const business = await prisma.business.findUnique({
          where: { id: userId },
          select: { companyName: true, profileImageUrl: true, industry: true }
        });
        if (business) {
          senderDetails = {
            name: business.companyName,
            avatar: business.profileImageUrl,
            type: 'business',
            title: `${business.industry || 'Technology'} Company`
          };
        }
      }
    } catch (error) {
      console.log('Could not fetch sender details:', error);
    }

    // Create notification for the target user
    await prisma.notification.create({
      data: {
        type: 'CONNECTION_REQUEST',
        content: JSON.stringify({
          message: `${senderDetails.name} wants to connect with you`,
          senderName: senderDetails.name,
          senderAvatar: senderDetails.avatar,
          senderType: senderDetails.type,
          senderTitle: senderDetails.title,
          senderId: userId,
          action: 'connection_request'
        }),
        ...(targetUserType.toUpperCase() === 'STUDENT' && { studentId: targetUserId }),
        ...(targetUserType.toUpperCase() === 'PROFESSOR' && { professorId: targetUserId }),
        ...(targetUserType.toUpperCase() === 'BUSINESS' && { businessId: targetUserId })
      }
    });

    res.json({
      success: true,
      message: 'Connection request sent successfully',
      connection
    });

  } catch (error) {
    console.error('Error sending connection request:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Accept/Decline connection request
export const respondToConnectionRequest = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated' });
      return;
    }

    const { connectionId, action } = req.body; // action: 'accept' or 'decline'
    const userId = req.user.id;

    if (!connectionId || !action) {
      res.status(400).json({ message: 'Connection ID and action are required' });
      return;
    }

    const connection = await prisma.connection.findFirst({
      where: {
        id: connectionId,
        connectedUserId: userId,
        status: 'PENDING'
      }
    });

    if (!connection) {
      res.status(404).json({ message: 'Connection request not found' });
      return;
    }

    const newStatus = action === 'accept' ? 'ACCEPTED' : 'DECLINED';

    const updatedConnection = await prisma.connection.update({
      where: { id: connectionId },
      data: { status: newStatus as any }
    });

    if (action === 'accept') {
      // Get accepter's details for notification
      let accepterDetails: any = { name: 'Someone', avatar: null, type: req.user.role };
      try {
        if (req.user.role === 'student') {
          const student = await prisma.student.findUnique({
            where: { id: userId },
            select: { fullName: true, imageUrl: true, university: true, course: true }
          });
          if (student) {
            accepterDetails = {
              name: student.fullName,
              avatar: student.imageUrl,
              type: 'student',
              title: `${student.course || 'Student'} at ${student.university || 'University'}`
            };
          }
        } else if (req.user.role === 'professor') {
          const professor = await prisma.professor.findUnique({
            where: { id: userId },
            select: { fullName: true, photoUrl: true, university: true, title: true }
          });
          if (professor) {
            accepterDetails = {
              name: professor.fullName,
              avatar: professor.photoUrl,
              type: 'professor',
              title: `${professor.title || 'Professor'} at ${professor.university || 'University'}`
            };
          }
        } else if (req.user.role === 'business') {
          const business = await prisma.business.findUnique({
            where: { id: userId },
            select: { companyName: true, profileImageUrl: true, industry: true }
          });
          if (business) {
            accepterDetails = {
              name: business.companyName,
              avatar: business.profileImageUrl,
              type: 'business',
              title: `${business.industry || 'Technology'} Company`
            };
          }
        }
      } catch (error) {
        console.log('Could not fetch accepter details:', error);
      }

      // Create notification for the requester
      await prisma.notification.create({
        data: {
          type: 'CONNECTION_ACCEPTED',
          content: JSON.stringify({
            message: `${accepterDetails.name} accepted your connection request`,
            senderName: accepterDetails.name,
            senderAvatar: accepterDetails.avatar,
            senderType: accepterDetails.type,
            senderTitle: accepterDetails.title,
            senderId: userId,
            action: 'connection_accepted'
          }),
          ...(connection.userType === 'STUDENT' && { studentId: connection.userId }),
          ...(connection.userType === 'PROFESSOR' && { professorId: connection.userId }),
          ...(connection.userType === 'BUSINESS' && { businessId: connection.userId })
        }
      });
    }

    res.json({
      success: true,
      message: `Connection request ${action}ed successfully`,
      connection: updatedConnection
    });

  } catch (error) {
    console.error('Error responding to connection request:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get pending connection requests for current user
export const getPendingRequests = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated' });
      return;
    }

    const userId = req.user.id;

    const pendingRequests = await prisma.connection.findMany({
      where: {
        connectedUserId: userId,
        status: 'PENDING'
      },
      orderBy: { createdAt: 'desc' }
    });

    // Get details of users who sent requests
    const requestDetails = await Promise.all(
      pendingRequests.map(async (request) => {
        let userDetails: any = null;

        switch (request.userType) {
          case 'STUDENT':
            userDetails = await prisma.student.findUnique({
              where: { id: request.userId },
              select: {
                id: true,
                fullName: true,
                university: true,
                course: true,
                imageUrl: true
              }
            });
            break;

          case 'PROFESSOR':
            userDetails = await prisma.professor.findUnique({
              where: { id: request.userId },
              select: {
                id: true,
                fullName: true,
                title: true,
                university: true,
                photoUrl: true
              }
            });
            break;

          case 'BUSINESS':
            userDetails = await prisma.business.findUnique({
              where: { id: request.userId },
              select: {
                id: true,
                companyName: true,
                industry: true,
                profileImageUrl: true
              }
            });
            break;
        }

        if (userDetails) {
          return {
            connectionId: request.id,
            user: {
              id: userDetails.id,
              name: userDetails.fullName || userDetails.companyName,
              title: userDetails.title || userDetails.course || userDetails.industry,
              avatar: userDetails.imageUrl || userDetails.photoUrl || userDetails.profileImageUrl,
              type: request.userType.toLowerCase()
            },
            createdAt: request.createdAt
          };
        }
        return null;
      })
    );

    const validRequests = requestDetails.filter(req => req !== null);

    res.json({
      success: true,
      requests: validRequests,
      total: validRequests.length
    });

  } catch (error) {
    console.error('Error fetching pending requests:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Remove an existing connection
export const removeConnection = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated' });
      return;
    }

    const userId = req.user.id;
    const { connectionId } = req.params;

    const connection = await prisma.connection.findFirst({
      where: {
        id: connectionId,
        OR: [
          { userId: userId },
          { connectedUserId: userId }
        ],
        status: 'ACCEPTED'
      }
    });

    if (!connection) {
      res.status(404).json({ message: 'Connection not found' });
      return;
    }

    await prisma.connection.delete({ where: { id: connectionId } });

    res.json({ success: true, message: 'Connection removed successfully' });
  } catch (error) {
    console.error('Error removing connection:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// Helper function to calculate mutual connections
const getMutualConnectionsCount = async (userId1: string, userId2: string): Promise<number> => {
  try {
    // Get connections of user1
    const user1Connections = await prisma.connection.findMany({
      where: {
        OR: [
          { userId: userId1, status: 'ACCEPTED' },
          { connectedUserId: userId1, status: 'ACCEPTED' }
        ]
      }
    });

    const user1ConnectedIds = new Set();
    user1Connections.forEach(conn => {
      user1ConnectedIds.add(conn.userId === userId1 ? conn.connectedUserId : conn.userId);
    });

    // Get connections of user2
    const user2Connections = await prisma.connection.findMany({
      where: {
        OR: [
          { userId: userId2, status: 'ACCEPTED' },
          { connectedUserId: userId2, status: 'ACCEPTED' }
        ]
      }
    });

    const user2ConnectedIds = new Set();
    user2Connections.forEach(conn => {
      user2ConnectedIds.add(conn.userId === userId2 ? conn.connectedUserId : conn.userId);
    });

    // Find intersection
    const mutualConnections = Array.from(user1ConnectedIds).filter(id => user2ConnectedIds.has(id));
    return mutualConnections.length;
  } catch (error) {
    console.error('Error calculating mutual connections:', error);
    return 0;
  }
};