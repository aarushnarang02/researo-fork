import type { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type PostUserType = "STUDENT" | "PROFESSOR" | "BUSINESS";

const toPostUserType = (role?: string): PostUserType | null => {
  if (role === "student") return "STUDENT";
  if (role === "professor") return "PROFESSOR";
  if (role === "business") return "BUSINESS";
  return null;
};

const getAuthenticatedUser = (req: Request) => {
  const userId = req.user?.id;
  const userType = toPostUserType(req.user?.role);
  return { userId, userType };
};

// Helper to extract YouTube video ID
const extractYouTubeId = (url: string): string | null => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s?]+)/,
    /youtube\.com\/shorts\/([^&\s?]+)/
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
};

// Helper to get author info
const getAuthorInfo = async (authorType: string, authorId: string) => {
  switch (authorType) {
    case "STUDENT":
      const student = await prisma.student.findUnique({
        where: { id: authorId },
        select: { id: true, fullName: true, imageUrl: true, university: true }
      });
      return student ? {
        id: student.id,
        name: student.fullName,
        avatar: student.imageUrl,
        subtitle: student.university || "Student"
      } : null;
    case "PROFESSOR":
      const professor = await prisma.professor.findUnique({
        where: { id: authorId },
        select: { id: true, fullName: true, photoUrl: true, university: true, department: true }
      });
      return professor ? {
        id: professor.id,
        name: professor.fullName,
        avatar: professor.photoUrl,
        subtitle: professor.department ? `${professor.department}, ${professor.university}` : professor.university || "Professor"
      } : null;
    case "BUSINESS":
      const business = await prisma.business.findUnique({
        where: { id: authorId },
        select: { id: true, companyName: true, profileImageUrl: true, industry: true }
      });
      return business ? {
        id: business.id,
        name: business.companyName,
        avatar: business.profileImageUrl,
        subtitle: business.industry || "Business"
      } : null;
    default:
      return null;
  }
};

const postController = {
  // Get all posts (feed) - supports filtering by postType
  async getPosts(req: Request, res: Response) {
    try {
      const { page = 1, limit = 20, postType } = req.query;
      const skip = (Number(page) - 1) * Number(limit);

      const whereClause: any = { isPublic: true };
      if (postType) {
        whereClause.postType = postType;
      }

      const posts = await prisma.post.findMany({
        where: whereClause,
        orderBy: { createdAt: "desc" },
        skip,
        take: Number(limit),
        include: {
          comments: {
            take: 3,
            orderBy: { createdAt: "desc" },
            where: { parentId: null } // Only top-level comments
          },
          postLikes: true,
          _count: {
            select: { comments: true, postLikes: true }
          }
        }
      });

      // Enrich posts with author info
      const enrichedPosts = await Promise.all(
        posts.map(async (post) => {
          const authorId = post.studentId || post.professorId || post.businessId;
          const author = authorId ? await getAuthorInfo(post.authorType, authorId) : null;
          return {
            ...post,
            author,
            likesCount: post._count.postLikes,
            commentsCount: post._count.comments
          };
        })
      );

      res.json(enrichedPosts);
    } catch (error) {
      console.error("Error fetching posts:", error);
      res.status(500).json({ error: "Failed to fetch posts" });
    }
  },

  // Get discussions with search and filters
  async getDiscussions(req: Request, res: Response) {
    try {
      const { page = 1, limit = 20, search, sortBy = "recent" } = req.query;
      const skip = (Number(page) - 1) * Number(limit);

      const whereClause: any = {
        isPublic: true,
        postType: "DISCUSSION"
      };

      if (search) {
        const trimmedSearch = String(search).trim();
        if (trimmedSearch) {
          whereClause.OR = [
            { title: { contains: trimmedSearch, mode: "insensitive" } },
            { content: { contains: trimmedSearch, mode: "insensitive" } },
            { student: { fullName: { contains: trimmedSearch, mode: "insensitive" } } },
            { professor: { fullName: { contains: trimmedSearch, mode: "insensitive" } } },
            { business: { companyName: { contains: trimmedSearch, mode: "insensitive" } } }
          ];
        }
      }

      let orderBy: any = { createdAt: "desc" };
      if (sortBy === "popular") {
        orderBy = { likes: "desc" };
      } else if (sortBy === "mostReplies") {
        orderBy = { comments: { _count: "desc" } };
      }

      const discussions = await prisma.post.findMany({
        where: whereClause,
        orderBy,
        skip,
        take: Number(limit),
        include: {
          comments: {
            take: 5,
            orderBy: { createdAt: "asc" },
            where: { parentId: null },
            include: {
              replies: {
                orderBy: { createdAt: "asc" }
              }
            }
          },
          postLikes: true,
          _count: {
            select: { comments: true, postLikes: true }
          }
        }
      });

      // Enrich discussions with author info and comment authors
      const enrichedDiscussions = await Promise.all(
        discussions.map(async (discussion) => {
          const authorId = discussion.studentId || discussion.professorId || discussion.businessId;
          const author = authorId ? await getAuthorInfo(discussion.authorType, authorId) : null;

          // Enrich comments with author info and nested replies
          const enrichedComments = await Promise.all(
            discussion.comments.map(async (comment: any) => {
              const commentAuthor = await getAuthorInfo(comment.authorType, comment.authorId);
              const enrichedReplies = await Promise.all(
                (comment.replies || []).map(async (reply: any) => {
                  const replyAuthor = await getAuthorInfo(reply.authorType, reply.authorId);
                  return { ...reply, author: replyAuthor };
                })
              );
              return { ...comment, author: commentAuthor, replies: enrichedReplies };
            })
          );

          return {
            ...discussion,
            author,
            comments: enrichedComments,
            likesCount: discussion._count.postLikes,
            commentsCount: discussion._count.comments
          };
        })
      );

      res.json(enrichedDiscussions);
    } catch (error) {
      console.error("Error fetching discussions:", error);
      res.status(500).json({ error: "Failed to fetch discussions" });
    }
  },

  // Get a single discussion with all comments
  async getDiscussion(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const discussion = await prisma.post.findUnique({
        where: { id },
        include: {
          comments: {
            orderBy: { createdAt: "asc" },
            where: { parentId: null },
            include: {
              replies: {
                orderBy: { createdAt: "asc" }
              }
            }
          },
          postLikes: true,
          _count: {
            select: { comments: true, postLikes: true }
          }
        }
      });

      if (!discussion) {
        return res.status(404).json({ error: "Discussion not found" });
      }

      const authorId = discussion.studentId || discussion.professorId || discussion.businessId;
      const author = authorId ? await getAuthorInfo(discussion.authorType, authorId) : null;

      // Enrich comments and replies with author info
      const enrichedComments = await Promise.all(
        discussion.comments.map(async (comment) => {
          const commentAuthor = await getAuthorInfo(comment.authorType, comment.authorId);
          const enrichedReplies = await Promise.all(
            comment.replies.map(async (reply) => {
              const replyAuthor = await getAuthorInfo(reply.authorType, reply.authorId);
              return { ...reply, author: replyAuthor };
            })
          );
          return { ...comment, author: commentAuthor, replies: enrichedReplies };
        })
      );

      res.json({
        ...discussion,
        author,
        comments: enrichedComments,
        likesCount: discussion._count.postLikes,
        commentsCount: discussion._count.comments
      });
    } catch (error) {
      console.error("Error fetching discussion:", error);
      res.status(500).json({ error: "Failed to fetch discussion" });
    }
  },

  // Get user's own discussions
  async getMyDiscussions(req: Request, res: Response) {
    try {
      const { userId, userType } = getAuthenticatedUser(req);
      if (!userId || !userType) {
        return res.status(401).json({ error: "Please authenticate." });
      }

      const whereClause: any = { postType: "DISCUSSION" };
      if (userType === "STUDENT") {
        whereClause.studentId = userId;
      } else if (userType === "PROFESSOR") {
        whereClause.professorId = userId;
      } else if (userType === "BUSINESS") {
        whereClause.businessId = userId;
      }

      const discussions = await prisma.post.findMany({
        where: whereClause,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: { comments: true, postLikes: true }
          }
        }
      });

      const author = await getAuthorInfo(userType, userId);

      const enrichedDiscussions = discussions.map((discussion) => ({
        ...discussion,
        author,
        likesCount: discussion._count.postLikes,
        commentsCount: discussion._count.comments
      }));

      res.json(enrichedDiscussions);
    } catch (error) {
      console.error("Error fetching user discussions:", error);
      res.status(500).json({ error: "Failed to fetch discussions" });
    }
  },

  // Create a new post or discussion
  async createPost(req: Request, res: Response) {
    try {
      const { title, content, mediaUrls, mediaType, linkUrl, postType = "POST" } = req.body;
      const { userId, userType } = getAuthenticatedUser(req);
      if (!userId || !userType) {
        return res.status(401).json({ error: "Please authenticate." });
      }

      if (!content && !mediaUrls?.length && !linkUrl) {
        return res.status(400).json({ error: "Post must have content, media, or a link" });
      }

      // ── Content length limits (keep in sync with frontend contentLimits.ts) ──
      const POST_CONTENT_MAX = 2000;
      const DISCUSSION_TITLE_MAX = 150;
      const DISCUSSION_CONTENT_MAX = 3000;

      if (content && content.length > (postType === "DISCUSSION" ? DISCUSSION_CONTENT_MAX : POST_CONTENT_MAX)) {
        return res.status(400).json({ error: `Content exceeds maximum length of ${postType === "DISCUSSION" ? DISCUSSION_CONTENT_MAX : POST_CONTENT_MAX} characters` });
      }

      // Discussions require a title
      if (postType === "DISCUSSION" && !title) {
        return res.status(400).json({ error: "Discussion must have a title" });
      }
      if (postType === "DISCUSSION" && title && title.length > DISCUSSION_TITLE_MAX) {
        return res.status(400).json({ error: `Title exceeds maximum length of ${DISCUSSION_TITLE_MAX} characters` });
      }

      // Build link preview for YouTube or other links
      let linkPreview = null;
      let finalMediaType = mediaType;

      if (linkUrl) {
        const youtubeId = extractYouTubeId(linkUrl);
        if (youtubeId) {
          linkPreview = {
            type: "youtube",
            videoId: youtubeId,
            thumbnail: `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
            embedUrl: `https://www.youtube.com/embed/${youtubeId}`
          };
          finalMediaType = "YOUTUBE";
        }
      }

      const postData: any = {
        title: title || null,
        content: content || "",
        postType: postType,
        mediaUrls: mediaUrls || [],
        mediaType: finalMediaType,
        linkUrl,
        linkPreview,
        authorType: userType,
        isPublic: true
      };

      // Set the appropriate author ID field
      if (userType === "STUDENT") {
        postData.studentId = userId;
      } else if (userType === "PROFESSOR") {
        postData.professorId = userId;
      } else if (userType === "BUSINESS") {
        postData.businessId = userId;
      }

      const post = await prisma.post.create({
        data: postData
      });

      // Get author info for response
      const author = await getAuthorInfo(userType, userId);

      res.status(201).json({
        ...post,
        author,
        likesCount: 0,
        commentsCount: 0
      });
    } catch (error) {
      console.error("Error creating post:", error);
      res.status(500).json({ error: "Failed to create post" });
    }
  },

  // Delete a post
  async deletePost(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { userId } = getAuthenticatedUser(req);
      if (!userId) {
        return res.status(401).json({ error: "Please authenticate." });
      }

      const post = await prisma.post.findUnique({ where: { id } });

      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }

      // Check ownership
      const authorId = post.studentId || post.professorId || post.businessId;
      if (authorId !== userId) {
        return res.status(403).json({ error: "Not authorized to delete this post" });
      }

      await prisma.post.delete({ where: { id } });

      res.json({ message: "Post deleted successfully" });
    } catch (error) {
      console.error("Error deleting post:", error);
      res.status(500).json({ error: "Failed to delete post" });
    }
  },

  // Like/Unlike a post
  async toggleLike(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { userId, userType } = getAuthenticatedUser(req);
      if (!userId || !userType) {
        return res.status(401).json({ error: "Please authenticate." });
      }

      const existingLike = await prisma.postLike.findUnique({
        where: {
          postId_userId_userType: {
            postId: id,
            userId,
            userType
          }
        }
      });

      if (existingLike) {
        // Unlike
        await prisma.postLike.delete({
          where: { id: existingLike.id }
        });
        await prisma.post.update({
          where: { id },
          data: { likes: { decrement: 1 } }
        });
        res.json({ liked: false });
      } else {
        // Like
        await prisma.postLike.create({
          data: {
            postId: id,
            userId,
            userType
          }
        });
        await prisma.post.update({
          where: { id },
          data: { likes: { increment: 1 } }
        });
        res.json({ liked: true });
      }
    } catch (error) {
      console.error("Error toggling like:", error);
      res.status(500).json({ error: "Failed to toggle like" });
    }
  },

  // Add a comment (supports replies)
  async addComment(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { content, parentId } = req.body;
      const { userId, userType } = getAuthenticatedUser(req);
      if (!userId || !userType) {
        return res.status(401).json({ error: "Please authenticate." });
      }

      if (!content) {
        return res.status(400).json({ error: "Comment content is required" });
      }

      const commentData: any = {
        postId: id,
        content,
        authorType: userType,
        authorId: userId
      };

      // If replying to another comment
      if (parentId) {
        commentData.parentId = parentId;
      }

      const comment = await prisma.postComment.create({
        data: commentData
      });

      const author = await getAuthorInfo(userType, userId);

      res.status(201).json({
        ...comment,
        author
      });
    } catch (error) {
      console.error("Error adding comment:", error);
      res.status(500).json({ error: "Failed to add comment" });
    }
  },

  // Get comments for a post (with replies)
  async getComments(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 20 } = req.query;
      const skip = (Number(page) - 1) * Number(limit);

      const comments = await prisma.postComment.findMany({
        where: { postId: id, parentId: null },
        orderBy: { createdAt: "asc" },
        skip,
        take: Number(limit),
        include: {
          replies: {
            orderBy: { createdAt: "asc" }
          }
        }
      });

      // Enrich comments with author info
      const enrichedComments = await Promise.all(
        comments.map(async (comment) => {
          const author = await getAuthorInfo(comment.authorType, comment.authorId);
          const enrichedReplies = await Promise.all(
            comment.replies.map(async (reply) => {
              const replyAuthor = await getAuthorInfo(reply.authorType, reply.authorId);
              return { ...reply, author: replyAuthor };
            })
          );
          return { ...comment, author, replies: enrichedReplies };
        })
      );

      res.json(enrichedComments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  },

  // Get user's own posts
  async getMyPosts(req: Request, res: Response) {
    try {
      const { userId, userType } = getAuthenticatedUser(req);
      if (!userId || !userType) {
        return res.status(401).json({ error: "Please authenticate." });
      }
      const { postType } = req.query;

      const whereClause: any = {};
      if (userType === "STUDENT") {
        whereClause.studentId = userId;
      } else if (userType === "PROFESSOR") {
        whereClause.professorId = userId;
      } else if (userType === "BUSINESS") {
        whereClause.businessId = userId;
      }

      if (postType) {
        whereClause.postType = postType;
      }

      const posts = await prisma.post.findMany({
        where: whereClause,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: { comments: true, postLikes: true }
          }
        }
      });

      const author = await getAuthorInfo(userType, userId);

      const enrichedPosts = posts.map((post) => ({
        ...post,
        author,
        likesCount: post._count.postLikes,
        commentsCount: post._count.comments
      }));

      res.json(enrichedPosts);
    } catch (error) {
      console.error("Error fetching user posts:", error);
      res.status(500).json({ error: "Failed to fetch posts" });
    }
  },

  // Get posts by any user (public)
  async getPostsByUser(req: Request, res: Response) {
    try {
      const { userType, userId } = req.params;
      const upperType = userType.toUpperCase() as PostUserType;
      if (!["STUDENT", "PROFESSOR", "BUSINESS"].includes(upperType)) {
        return res.status(400).json({ error: "Invalid user type" });
      }

      const whereClause: any = { postType: "POST" };
      if (upperType === "STUDENT") whereClause.studentId = userId;
      else if (upperType === "PROFESSOR") whereClause.professorId = userId;
      else whereClause.businessId = userId;

      const posts = await prisma.post.findMany({
        where: whereClause,
        orderBy: { createdAt: "desc" },
        include: {
          _count: { select: { comments: true, postLikes: true } }
        }
      });

      const author = await getAuthorInfo(upperType, userId);
      const enrichedPosts = posts.map((post) => ({
        ...post,
        author,
        likesCount: post._count.postLikes,
        commentsCount: post._count.comments
      }));

      res.json(enrichedPosts);
    } catch (error) {
      console.error("Error fetching user posts:", error);
      res.status(500).json({ error: "Failed to fetch posts" });
    }
  },

  // Get discussions by any user (public)
  async getDiscussionsByUser(req: Request, res: Response) {
    try {
      const { userType, userId } = req.params;
      const upperType = userType.toUpperCase() as PostUserType;
      if (!["STUDENT", "PROFESSOR", "BUSINESS"].includes(upperType)) {
        return res.status(400).json({ error: "Invalid user type" });
      }

      const whereClause: any = { postType: "DISCUSSION" };
      if (upperType === "STUDENT") whereClause.studentId = userId;
      else if (upperType === "PROFESSOR") whereClause.professorId = userId;
      else whereClause.businessId = userId;

      const discussions = await prisma.post.findMany({
        where: whereClause,
        orderBy: { createdAt: "desc" },
        include: {
          _count: { select: { comments: true, postLikes: true } }
        }
      });

      const author = await getAuthorInfo(upperType, userId);
      const enrichedDiscussions = discussions.map((d) => ({
        ...d,
        author,
        likesCount: d._count.postLikes,
        commentsCount: d._count.comments
      }));

      res.json(enrichedDiscussions);
    } catch (error) {
      console.error("Error fetching user discussions:", error);
      res.status(500).json({ error: "Failed to fetch discussions" });
    }
  },

  // Save a post
  async savePost(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { itemType = "POST" } = req.body;
      const { userId, userType } = getAuthenticatedUser(req);
      if (!userId || !userType) {
        return res.status(401).json({ error: "Please authenticate." });
      }

      // Validate item exists
      if (itemType === "PROJECT") {
        const project = await prisma.project.findUnique({ where: { id } });
        if (!project) return res.status(404).json({ error: "Project not found" });
      } else {
        const post = await prisma.post.findUnique({ where: { id } });
        if (!post) return res.status(404).json({ error: "Post not found" });
      }

      // Check if already saved
      const existingSave = await prisma.savedPost.findUnique({
        where: {
          itemId_userId_userType: {
            itemId: id,
            userId,
            userType
          }
        }
      });

      if (existingSave) {
        return res.status(400).json({ error: "Item already saved" });
      }

      await prisma.savedPost.create({
        data: {
          itemId: id,
          itemType,
          userId,
          userType
        }
      });

      res.json({ saved: true, message: "Item saved successfully" });
    } catch (error) {
      console.error("Error saving item:", error);
      res.status(500).json({ error: "Failed to save item" });
    }
  },

  // Unsave a post or project
  async unsavePost(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { userId, userType } = getAuthenticatedUser(req);
      if (!userId || !userType) {
        return res.status(401).json({ error: "Please authenticate." });
      }

      const existingSave = await prisma.savedPost.findUnique({
        where: {
          itemId_userId_userType: {
            itemId: id,
            userId,
            userType
          }
        }
      });

      if (!existingSave) {
        return res.status(404).json({ error: "Item not saved" });
      }

      await prisma.savedPost.delete({
        where: { id: existingSave.id }
      });

      res.json({ saved: false, message: "Item unsaved successfully" });
    } catch (error) {
      console.error("Error unsaving item:", error);
      res.status(500).json({ error: "Failed to unsave item" });
    }
  },

  // Get user's saved items (posts and projects)
  async getSavedPosts(req: Request, res: Response) {
    try {
      const { userId, userType } = getAuthenticatedUser(req);
      if (!userId || !userType) {
        return res.status(401).json({ error: "Please authenticate." });
      }

      const savedItems = await prisma.savedPost.findMany({
        where: { userId, userType },
        orderBy: { createdAt: "desc" }
      });

      // Separate by item type
      const postIds = savedItems.filter(s => s.itemType === "POST").map(s => s.itemId);
      const projectIds = savedItems.filter(s => s.itemType === "PROJECT").map(s => s.itemId);

      // Fetch posts with details
      const posts = postIds.length > 0 ? await prisma.post.findMany({
        where: { id: { in: postIds } },
        include: {
          _count: { select: { comments: true, postLikes: true } }
        }
      }) : [];

      // Fetch projects with details
      const projects = projectIds.length > 0 ? await prisma.project.findMany({
        where: { id: { in: projectIds } },
        include: {
          professor: { select: { id: true, fullName: true, photoUrl: true, university: true, department: true } },
          business: { select: { id: true, companyName: true, profileImageUrl: true, industry: true } },
          student: { select: { id: true, fullName: true, imageUrl: true, university: true } }
        }
      }) : [];

      // Enrich and combine results in saved order
      const enrichedItems = await Promise.all(
        savedItems.map(async (saved) => {
          if (saved.itemType === "POST") {
            const post = posts.find(p => p.id === saved.itemId);
            if (!post) return null;
            const authorId = post.studentId || post.professorId || post.businessId;
            const author = authorId ? await getAuthorInfo(post.authorType, authorId) : null;
            return {
              ...post,
              itemType: "POST",
              author,
              likesCount: post._count.postLikes,
              commentsCount: post._count.comments,
              savedAt: saved.createdAt
            };
          } else {
            const project = projects.find(p => p.id === saved.itemId);
            if (!project) return null;
            return {
              ...project,
              itemType: "PROJECT",
              savedAt: saved.createdAt
            };
          }
        })
      );

      res.json(enrichedItems.filter(Boolean));
    } catch (error) {
      console.error("Error fetching saved items:", error);
      res.status(500).json({ error: "Failed to fetch saved items" });
    }
  },

  // Get list of saved item IDs for the current user
  async getSavedPostIds(req: Request, res: Response) {
    try {
      const { userId, userType } = getAuthenticatedUser(req);
      if (!userId || !userType) {
        return res.status(401).json({ error: "Please authenticate." });
      }

      const savedItems = await prisma.savedPost.findMany({
        where: { userId, userType },
        select: { itemId: true }
      });

      const savedIds = savedItems.map(s => s.itemId);
      res.json({ savedIds });
    } catch (error) {
      console.error("Error fetching saved item IDs:", error);
      res.status(500).json({ error: "Failed to fetch saved item IDs" });
    }
  },

  // Get list of liked post IDs for the current user
  async getLikedPostIds(req: Request, res: Response) {
    try {
      const { userId, userType } = getAuthenticatedUser(req);
      if (!userId || !userType) {
        return res.status(401).json({ error: "Please authenticate." });
      }

      const likedItems = await prisma.postLike.findMany({
        where: { userId, userType },
        select: { postId: true }
      });

      const likedIds = likedItems.map(l => l.postId);
      res.json({ likedIds });
    } catch (error) {
      console.error("Error fetching liked post IDs:", error);
      res.status(500).json({ error: "Failed to fetch liked post IDs" });
    }
  }
};

export default postController;
