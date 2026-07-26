import express from "express";
import path from "path";
import fs from "fs";
import postController from "../controllers/postController";
import { authMiddleware } from "../middleware/authMiddleware";
import multer from "multer";
import cloudinary, { isCloudinaryConfigured } from "../config/cloudinary";
import streamifier from "streamifier";

const router = express.Router();

// Use memory storage — we upload to Cloudinary manually after auth check
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB per file
});

// Helper: upload a buffer to Cloudinary or local disk
const uploadBufferToCloudinary = (
  buffer: Buffer,
  folder: string,
  originalName: string,
  resourceType: "image" | "video" | "auto" = "auto"
): Promise<{ secure_url: string }> => {
  if (!isCloudinaryConfigured) {
    const uploadDir = path.join(process.cwd(), "uploads", folder);
    fs.mkdirSync(uploadDir, { recursive: true });
    const filename = `${Date.now()}_${originalName.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    fs.writeFileSync(path.join(uploadDir, filename), buffer);
    const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
    return Promise.resolve({ secure_url: `${backendUrl}/uploads/${folder}/${filename}` });
  }
  return new Promise((resolve, reject) => {
    const publicId = `${Date.now()}_${originalName.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/\.[^.]+$/, "")}`;
    const stream = cloudinary.uploader.upload_stream(
      { folder, public_id: publicId, resource_type: resourceType },
      (error: any, result: any) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });
};

// Get posts/discussions by a specific user (public)
router.get("/user/:userType/:userId/posts", async (req, res) => {
  try {
    await postController.getPostsByUser(req, res);
  } catch (error) {
    console.error("Error getting user posts:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/user/:userType/:userId/discussions", async (req, res) => {
  try {
    await postController.getDiscussionsByUser(req, res);
  } catch (error) {
    console.error("Error getting user discussions:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get all posts (public feed)
router.get("/", async (req, res) => {
  try {
    await postController.getPosts(req, res);
  } catch (error) {
    console.error("Error getting posts:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get all discussions
router.get("/discussions", async (req, res) => {
  try {
    await postController.getDiscussions(req, res);
  } catch (error) {
    console.error("Error getting discussions:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get user's own discussions
router.get("/my-discussions", authMiddleware, async (req, res) => {
  try {
    await postController.getMyDiscussions(req, res);
  } catch (error) {
    console.error("Error getting user discussions:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get a single discussion with all comments
router.get("/discussions/:id", async (req, res) => {
  try {
    await postController.getDiscussion(req, res);
  } catch (error) {
    console.error("Error getting discussion:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get user's own posts
router.get("/my-posts", authMiddleware, async (req, res) => {
  try {
    await postController.getMyPosts(req, res);
  } catch (error) {
    console.error("Error getting user posts:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get user's saved posts
router.get("/saved", authMiddleware, async (req, res) => {
  try {
    await postController.getSavedPosts(req, res);
  } catch (error) {
    console.error("Error getting saved posts:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get liked post IDs for current user
router.get("/liked-ids", authMiddleware, async (req, res) => {
  try {
    await postController.getLikedPostIds(req, res);
  } catch (error) {
    console.error("Error getting liked post IDs:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get saved post IDs for current user
router.get("/saved-ids", authMiddleware, async (req, res) => {
  try {
    await postController.getSavedPostIds(req, res);
  } catch (error) {
    console.error("Error getting saved post IDs:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Save a post
router.post("/:id/save", authMiddleware, async (req, res) => {
  try {
    await postController.savePost(req, res);
  } catch (error) {
    console.error("Error saving post:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Unsave a post
router.delete("/:id/save", authMiddleware, async (req, res) => {
  try {
    await postController.unsavePost(req, res);
  } catch (error) {
    console.error("Error unsaving post:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create a new post
router.post("/", authMiddleware, upload.array("media", 8), async (req, res) => {
  try {
    // Upload files to Cloudinary if any were attached
    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
      const files = req.files as Express.Multer.File[];

      const uploadResults = await Promise.all(
        files.map((file) => {
          const resourceType = file.mimetype.startsWith("video/") ? "video" : "image";
          return uploadBufferToCloudinary(file.buffer, "posts", file.originalname, resourceType);
        })
      );

      req.body.mediaUrls = uploadResults.map((r) => r.secure_url);

      // Determine media type from first file
      const firstMime = files[0].mimetype || "";
      if (firstMime.startsWith("image/")) {
        req.body.mediaType = "IMAGE";
      } else if (firstMime.startsWith("video/")) {
        req.body.mediaType = "VIDEO";
      }
    }

    await postController.createPost(req, res);
  } catch (error: any) {
    console.error("Error creating post:", error);
    const message = error?.message || "Internal server error";
    res.status(500).json({ error: message });
  }
});

// Delete a post
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    await postController.deletePost(req, res);
  } catch (error) {
    console.error("Error deleting post:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Toggle like on a post
router.post("/:id/like", authMiddleware, async (req, res) => {
  try {
    await postController.toggleLike(req, res);
  } catch (error) {
    console.error("Error toggling like:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Add a comment to a post
router.post("/:id/comments", authMiddleware, async (req, res) => {
  try {
    await postController.addComment(req, res);
  } catch (error) {
    console.error("Error adding comment:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get comments for a post
router.get("/:id/comments", async (req, res) => {
  try {
    await postController.getComments(req, res);
  } catch (error) {
    console.error("Error getting comments:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Upload media and return URLs (for rich text editor or preview)
router.post("/upload-media", authMiddleware, upload.array("media", 8), async (req, res) => {
  try {
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }

    const files = req.files as Express.Multer.File[];
    const uploadResults = await Promise.all(
      files.map((file) => {
        const resourceType = file.mimetype.startsWith("video/") ? "video" : "image";
        return uploadBufferToCloudinary(file.buffer, "posts", file.originalname, resourceType);
      })
    );

    const mediaUrls = uploadResults.map((r) => ({
      url: r.secure_url,
      type: r.resource_type === "video" ? "VIDEO" : "IMAGE",
    }));

    res.json({ media: mediaUrls });
  } catch (error: any) {
    console.error("Error uploading media:", error);
    res.status(500).json({ error: error?.message || "Internal server error" });
  }
});

export default router;
