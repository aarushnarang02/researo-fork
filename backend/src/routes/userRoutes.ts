import { authMiddleware } from "./../middleware/authMiddleware";
// routes/userRoutes.ts
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import { v2 as cloudinary } from "cloudinary";
import { isCloudinaryConfigured } from "../config/cloudinary";
import {
  updateStudent,
  updateProfessor,
  updateBusiness,
  getCurrentUser,
  type AuthenticatedRequest,
} from "../controllers/userController";

let upload: multer.Multer;
if (isCloudinaryConfigured) {
  const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      public_id: (req, file) => `profile_images/${Date.now()}_${file.originalname}`,
    },
  });
  upload = multer({ storage });
} else {
  const diskStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      const dir = path.join(process.cwd(), "uploads", "profiles");
      fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (req, file, cb) => {
      cb(null, `${Date.now()}_${file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_")}`);
    },
  });
  upload = multer({ storage: diskStorage });
}

const router = express.Router();

// Update user routes

router.put(
  "/students/:id",
  authMiddleware,
  upload.single("profileImage"),
  async (req, res) => {
    try {
      await updateStudent(req, res);
    } catch (error) {
      console.error("Error in updating student:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

router.put(
  "/professors/:id",
  authMiddleware,
  upload.single("profileImage"),
  async (req, res) => {
    try {
      await updateProfessor(req, res);
    } catch (error) {
      console.error("Error in updating professor:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

router.put(
  "/businesss/:id",
  authMiddleware,
  upload.single("profileImage"),
  async (req, res) => {
    try {
      await updateBusiness(req, res);
    } catch (error) {
      console.error("Error in updating business:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

router.get("/me", authMiddleware, async (req, res) => {
  try {
    await getCurrentUser(req as AuthenticatedRequest, res);
  } catch (error) {
    console.error("Error getting current user:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
