import crypto from "node:crypto";
import mongoose from "mongoose";
import FeaturedSettings from "../models/FeaturedSettings.js";
import Property from "../models/Property.js";
import {
  getRazorpayClient,
  getRazorpayKeyId,
  isRazorpayConfigured,
} from "../config/razorpay.js";

export const getOrCreateFeaturedSettings = async () => {
  let settings = await FeaturedSettings.findOne({ key: "default" });
  if (!settings) {
    settings = await FeaturedSettings.create({ key: "default" });
  }
  return settings;
};

/* =====================================
   Get featured pricing & plan settings
===================================== */

export const getFeaturedSettings = async (req, res) => {
  try {
    const settings = await getOrCreateFeaturedSettings();
    return res.json({
      success: true,
      settings,
      razorpayConfigured: isRazorpayConfigured(),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load featured settings.",
    });
  }
};

/* =====================================
   Update featured pricing (Super Admin)
===================================== */

export const updateFeaturedSettings = async (req, res) => {
  try {
    const settings = await getOrCreateFeaturedSettings();
    const { priceINR, billingPeriodDays, planName, description, enabled } =
      req.body || {};

    if (priceINR !== undefined) {
      const parsedPrice = Number(priceINR);
      if (!Number.isFinite(parsedPrice) || parsedPrice < 1) {
        return res.status(400).json({
          success: false,
          message: "Featured price must be at least ₹1.",
        });
      }
      settings.priceINR = Math.round(parsedPrice);
    }

    if (billingPeriodDays !== undefined) {
      const parsedDays = Number.parseInt(billingPeriodDays, 10);
      if (!Number.isInteger(parsedDays) || parsedDays < 1 || parsedDays > 365) {
        return res.status(400).json({
          success: false,
          message: "Billing period must be between 1 and 365 days.",
        });
      }
      settings.billingPeriodDays = parsedDays;
    }

    if (planName?.trim()) {
      settings.planName = planName.trim();
    }

    if (description !== undefined) {
      settings.description = String(description).trim();
    }

    if (typeof enabled === "boolean") {
      settings.enabled = enabled;
    }

    settings.updatedBy = req.user?._id || settings.updatedBy;
    await settings.save();

    return res.json({
      success: true,
      message: `Featured plan price updated to ₹${settings.priceINR} / ${settings.billingPeriodDays} days.`,
      settings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update featured settings.",
    });
  }
};

/* =====================================
   Owner: Create Razorpay order to feature property
===================================== */

export const createFeaturedOrder = async (req, res) => {
  try {
    const { propertyId } = req.body || {};
    if (!mongoose.Types.ObjectId.isValid(propertyId)) {
      return res.status(400).json({
        success: false,
        message: "Valid propertyId is required.",
      });
    }

    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found.",
      });
    }

    const userId = (req.user?._id || req.user?.id)?.toString();
    if (property.owner?.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "You can only feature your own properties.",
      });
    }

    if (property.isFeatured) {
      return res.status(400).json({
        success: false,
        message: "This property is already featured.",
      });
    }

    const settings = await getOrCreateFeaturedSettings();
    if (!settings.enabled) {
      return res.status(400).json({
        success: false,
        message: "Paid featured listings are currently paused by Super Admin.",
      });
    }

    if (!isRazorpayConfigured()) {
      return res.status(503).json({
        success: false,
        message:
          "Razorpay payment gateway is not configured on the server yet.",
      });
    }

    const amountINR = Math.max(1, Math.round(Number(settings.priceINR) || 199));
    const amountPaise = amountINR * 100;

    const razorpay = getRazorpayClient();
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `feat_${property._id.toString().slice(-8)}_${Date.now().toString().slice(-6)}`,
      notes: {
        type: "featured_property",
        propertyId: property._id.toString(),
        ownerId: userId,
        priceINR: String(amountINR),
      },
    });

    property.featuredRequest = {
      ...(property.featuredRequest?.toObject?.() || property.featuredRequest || {}),
      status: "pending",
      planName: settings.planName,
      monthlyFee: amountINR,
      requestedAt: new Date(),
      paymentStatus: "pending",
      razorpayOrderId: order.id,
      note: `Razorpay order created for ₹${amountINR}`,
    };
    await property.save();

    return res.status(201).json({
      success: true,
      keyId: getRazorpayKeyId(),
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
      },
      amountINR,
      billingPeriodDays: settings.billingPeriodDays,
      planName: settings.planName,
      property: {
        _id: property._id,
        title: property.title,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to initiate featured property payment.",
    });
  }
};

/* =====================================
   Owner: Verify Razorpay payment & activate featured
===================================== */

export const verifyFeaturedPayment = async (req, res) => {
  try {
    const {
      propertyId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body || {};

    if (
      !mongoose.Types.ObjectId.isValid(propertyId) ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing Razorpay payment verification fields.",
      });
    }

    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found.",
      });
    }

    const userId = (req.user?._id || req.user?.id)?.toString();
    if (property.owner?.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized property access.",
      });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!secret) {
      return res.status(503).json({
        success: false,
        message: "Razorpay secret key is not configured.",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      property.featuredRequest.paymentStatus = "failed";
      await property.save();
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature. Featured activation failed.",
      });
    }

    const settings = await getOrCreateFeaturedSettings();
    const paidAmount = Math.max(
      1,
      Math.round(
        Number(property.featuredRequest?.monthlyFee || settings.priceINR || 199)
      )
    );
    const now = new Date();
    const expiresAt = new Date(
      now.getTime() + (settings.billingPeriodDays || 30) * 24 * 60 * 60 * 1000
    );

    property.isFeatured = true;
    property.featuredRequest = {
      ...(property.featuredRequest?.toObject?.() || property.featuredRequest || {}),
      status: "active",
      planName: settings.planName,
      monthlyFee: paidAmount,
      requestedAt: property.featuredRequest?.requestedAt || now,
      approvedAt: now,
      expiresAt,
      paymentStatus: "paid",
      paidAmount,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      paidAt: now,
      note: `Paid ₹${paidAmount} via Razorpay (${razorpay_payment_id})`,
    };
    await property.save();

    return res.json({
      success: true,
      message: `Payment verified! "${property.title}" is now Featured for ${settings.billingPeriodDays} days.`,
      property,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to verify featured payment.",
    });
  }
};

/* =====================================
   Staff/Admin: List all featured requests & active listings
===================================== */

export const getManagedFeaturedProperties = async (req, res) => {
  try {
    const { filter = "all", search = "" } = req.query;

    const query = {
      $or: [
        { isFeatured: true },
        { "featuredRequest.status": { $in: ["pending", "active", "rejected", "expired"] } },
        { "featuredRequest.paymentStatus": { $in: ["pending", "paid", "failed"] } },
      ],
    };

    const properties = await Property.find(query)
      .populate("owner", "fullName email phone")
      .sort({ "featuredRequest.requestedAt": -1, updatedAt: -1 })
      .lean();

    const normalizedSearch = String(search).trim().toLowerCase();

    const filtered = properties.filter((p) => {
      const reqStatus = p.featuredRequest?.status || "none";
      const payStatus = p.featuredRequest?.paymentStatus || "unpaid";

      if (filter === "active" && !p.isFeatured) return false;
      if (filter === "pending" && reqStatus !== "pending") return false;
      if (filter === "paid" && payStatus !== "paid") return false;
      if (filter === "rejected" && reqStatus !== "rejected") return false;

      if (normalizedSearch) {
        const haystack = [
          p.title,
          p.city,
          p.owner?.fullName,
          p.owner?.email,
          p.owner?.phone,
          p.featuredRequest?.razorpayPaymentId,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(normalizedSearch)) return false;
      }

      return true;
    });

    const stats = properties.reduce(
      (acc, p) => {
        if (p.isFeatured) acc.activeFeatured += 1;
        if (p.featuredRequest?.status === "pending") acc.pendingRequests += 1;
        if (p.featuredRequest?.paymentStatus === "paid") {
          acc.paidCount += 1;
          acc.totalRevenueINR += Number(p.featuredRequest?.paidAmount || 0);
        }
        return acc;
      },
      { activeFeatured: 0, pendingRequests: 0, paidCount: 0, totalRevenueINR: 0 }
    );

    const settings = await getOrCreateFeaturedSettings();

    return res.json({
      success: true,
      properties: filtered,
      statistics: stats,
      settings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load featured properties.",
    });
  }
};

/* =====================================
   Staff/Admin: Update property featured status
===================================== */

export const updateManagedFeaturedProperty = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const { action, note } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(propertyId)) {
      return res.status(400).json({
        success: false,
        message: "Valid propertyId is required.",
      });
    }

    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found.",
      });
    }

    const settings = await getOrCreateFeaturedSettings();
    const now = new Date();

    if (action === "approve") {
      property.isFeatured = true;
      property.featuredRequest = {
        ...(property.featuredRequest?.toObject?.() || property.featuredRequest || {}),
        status: "active",
        approvedAt: now,
        expiresAt: new Date(
          now.getTime() + (settings.billingPeriodDays || 30) * 86400000
        ),
        note: note?.trim() || "Approved by admin",
      };
    } else if (action === "reject") {
      property.isFeatured = false;
      property.featuredRequest = {
        ...(property.featuredRequest?.toObject?.() || property.featuredRequest || {}),
        status: "rejected",
        note: note?.trim() || "Rejected by admin",
      };
    } else if (action === "remove") {
      property.isFeatured = false;
      property.featuredRequest = {
        ...(property.featuredRequest?.toObject?.() || property.featuredRequest || {}),
        status: "none",
        note: note?.trim() || "Removed from featured by admin",
      };
    } else {
      return res.status(400).json({
        success: false,
        message: "Action must be approve, reject, or remove.",
      });
    }

    await property.save();

    return res.json({
      success: true,
      message: `Featured status updated (${action}).`,
      property,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update featured property.",
    });
  }
};
