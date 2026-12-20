import express from "express";
import protect from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import {
  cleanupOldAiImageBlogs,
  createManualBlog,
  deleteManagedBlog,
  generateBlogWithAi,
  getAutomationConfig,
  getManagedBlogs,
  getPublicBlogBySlug,
  getPublicBlogs,
  triggerAutomationNow,
  updateAutomationConfig,
  updateManagedBlog,
} from "../controllers/blogController.js";

const router = express.Router();

const BLOG_STAFF_ROLES = [
  "super_admin",
  "admin",
  "operations_manager",
  "property_admin",
  "booking_manager",
  "finance_manager",
  "support",
];

/* =====================================
   Staff & Admin blog management routes
   (Declared before /:slugOrId)
===================================== */

router.get(
  "/manage/all",
  protect,
  authorizeRoles(...BLOG_STAFF_ROLES),
  getManagedBlogs
);

router.post(
  "/manage",
  protect,
  authorizeRoles(...BLOG_STAFF_ROLES),
  createManualBlog
);

router.patch(
  "/manage/:id",
  protect,
  authorizeRoles(...BLOG_STAFF_ROLES),
  updateManagedBlog
);

router.delete(
  "/manage/:id",
  protect,
  authorizeRoles(...BLOG_STAFF_ROLES),
  deleteManagedBlog
);

router.post(
  "/manage/ai-generate",
  protect,
  authorizeRoles(...BLOG_STAFF_ROLES),
  generateBlogWithAi
);

router.get(
  "/manage/automation",
  protect,
  authorizeRoles(...BLOG_STAFF_ROLES),
  getAutomationConfig
);

router.put(
  "/manage/automation",
  protect,
  authorizeRoles(...BLOG_STAFF_ROLES),
  updateAutomationConfig
);

router.post(
  "/manage/automation/run-now",
  protect,
  authorizeRoles(...BLOG_STAFF_ROLES),
  triggerAutomationNow
);

router.delete(
  "/manage/cleanup-ai",
  protect,
  authorizeRoles(...BLOG_STAFF_ROLES),
  cleanupOldAiImageBlogs
);

/* =====================================
   Public blog routes
===================================== */

router.get("/", getPublicBlogs);
router.get("/:slugOrId", getPublicBlogBySlug);

export default router;
