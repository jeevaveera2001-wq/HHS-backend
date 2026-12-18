import express from "express";
import protect from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import {
  createFeaturedOrder,
  getFeaturedSettings,
  getManagedFeaturedProperties,
  updateFeaturedSettings,
  updateManagedFeaturedProperty,
  verifyFeaturedPayment,
} from "../controllers/featuredController.js";

const router = express.Router();

const FEATURED_STAFF_ROLES = ["super_admin", "admin", "operations_manager"];

// Authenticated settings lookup (owners + staff/admins)
router.get("/settings", protect, getFeaturedSettings);

// Super Admin updates featured pricing & plan
router.put(
  "/settings",
  protect,
  authorizeRoles("super_admin"),
  updateFeaturedSettings
);

// Owner Razorpay checkout for featuring a property
router.post(
  "/create-order",
  protect,
  authorizeRoles("owner"),
  createFeaturedOrder
);

router.post(
  "/verify-payment",
  protect,
  authorizeRoles("owner"),
  verifyFeaturedPayment
);

// Staff & Admin featured requests/payments/listings management
router.get(
  "/manage/properties",
  protect,
  authorizeRoles(...FEATURED_STAFF_ROLES),
  getManagedFeaturedProperties
);

router.patch(
  "/manage/:propertyId",
  protect,
  authorizeRoles(...FEATURED_STAFF_ROLES),
  updateManagedFeaturedProperty
);

export default router;
