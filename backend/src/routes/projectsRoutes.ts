// routes/projectRoutes.ts

import express from "express";
import multer from "multer";
import * as projectController from "../controllers/projectsController";
import * as pmController from "../controllers/projectManagementController";

const router = express.Router();
const memoryUpload = multer({ storage: multer.memoryStorage() });

// Professor project creation routes
router.post(
  "/professor-collaboration",
  projectController.createProfessorProject
);
router.post("/student-opportunity", projectController.createStudentProject);
router.post("/industry-collaboration", projectController.createIndustryProject);

// Business project creation routes
router.post("/rd-project", projectController.createRDProject);
router.post("/internship", projectController.createInternshipProject);

// Student proposal route
router.post("/student-proposal", projectController.createStudentProposal);

// Multi-type collaboration project route
router.post("/multi-type", projectController.createMultiTypeProject);

// Update project route
router.put("/:projectId/update", projectController.updateProject);

// ============ Project Management Routes (BEFORE generic :projectId) ============

// Team management
router.get("/:projectId/team", pmController.getProjectTeam);
router.post("/:projectId/team/add", pmController.addProjectMember);
router.patch("/:projectId/team/:memberId/role", pmController.updateMemberRole);
router.patch("/:projectId/team/:memberId/budget-access", pmController.toggleBudgetAccess);
router.delete("/:projectId/team/:memberId", pmController.removeProjectMember);

// Documents
router.get("/:projectId/documents", pmController.getProjectDocuments);
router.post("/:projectId/documents", memoryUpload.single('file'), pmController.uploadProjectDocument);
router.delete("/:projectId/documents/:documentId", pmController.deleteProjectDocument);

// Milestones & Tasks
router.get("/:projectId/milestones", pmController.getProjectMilestones);
router.post("/:projectId/milestones", pmController.createMilestone);
router.patch("/:projectId/milestones/:milestoneId", pmController.updateMilestone);
router.delete("/:projectId/milestones/:milestoneId", pmController.deleteMilestone);
router.post("/:projectId/tasks", pmController.createTask);
router.patch("/:projectId/tasks/:taskId", pmController.updateTask);
router.delete("/:projectId/tasks/:taskId", pmController.deleteTask);
router.get("/:projectId/progress", pmController.getProjectProgress);

// Communications
router.get("/:projectId/meetings", pmController.getProjectMeetings);
router.post("/:projectId/meetings", pmController.createMeeting);
router.patch("/:projectId/meetings/:meetingId", pmController.updateMeeting);
router.delete("/:projectId/meetings/:meetingId", pmController.deleteMeeting);
router.get("/:projectId/action-items", pmController.getActionItems);
router.post("/:projectId/action-items", pmController.createActionItem);
router.patch("/:projectId/action-items/:itemId", pmController.updateActionItem);

// Budget
router.get("/:projectId/budget/summary", pmController.getBudgetSummary);
router.get("/:projectId/budget", pmController.getProjectBudget);
router.post("/:projectId/budget", pmController.addBudgetItem);
router.patch("/:projectId/budget/:itemId", pmController.updateBudgetItem);
router.delete("/:projectId/budget/:itemId", pmController.deleteBudgetItem);

// Publications
router.get("/:projectId/publications", pmController.getPublications);
router.post("/:projectId/publications", pmController.createPublication);
router.patch("/:projectId/publications/:pubId", pmController.updatePublication);
router.delete("/:projectId/publications/:pubId", pmController.deletePublication);

// Deliverables
router.get("/:projectId/deliverables", pmController.getDeliverables);
router.post("/:projectId/deliverables", pmController.createDeliverable);
router.patch("/:projectId/deliverables/:delId", pmController.updateDeliverable);
router.delete("/:projectId/deliverables/:delId", pmController.deleteDeliverable);

// ============ Existing Routes ============

// Get projects routes
router.get("/", projectController.getProjectsByType);
router.get("/:projectId", projectController.getProjectById);
router.get(
  "/:projectId/applications",
  projectController.getProjectApplications
);

// Apply for project route
router.post('/:projectId/apply', projectController.applyForProject);

//status routes for projects
router.post("/:projectId/assign", projectController.assignParticipant);
router.post("/:projectId/reject", projectController.rejectApplication);
router.post("/:projectId/review", projectController.setApplicationInReview);

router.post("/:projectId/complete", projectController.completeProject);
router.get(
  "/:userType/:userId/projects",
  projectController.getProjectsByUserId
);

// enrolled projects routes
router.get(
  "/enrolled/professor/:professorId",
  projectController.getEnrolledProjectsForProfessor
);

// Get enrolled projects for a student
router.get(
  "/enrolled/student/:studentId",
  projectController.getEnrolledProjectsForStudent
);

// Get enrolled projects for a business
router.get(
  "/enrolled/business/:businessId",
  projectController.getEnrolledProjectsForBusiness
);

// Get last 3 recent project
router.get("/recent", projectController.getRecentProjects);

router.delete("/:projectId/delete", projectController.deleteProject);

router.get('/applied/:userId', projectController.getAppliedProjects);

export default router;
