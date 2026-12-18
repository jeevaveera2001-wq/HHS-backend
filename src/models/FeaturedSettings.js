import mongoose from "mongoose";

const featuredSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: "default",
    },
    priceINR: {
      type: Number,
      required: true,
      min: [1, "Featured price must be at least ₹1."],
      default: 199,
    },
    billingPeriodDays: {
      type: Number,
      required: true,
      min: [1, "Billing period must be at least 1 day."],
      default: 30,
    },
    planName: {
      type: String,
      trim: true,
      default: "Monthly Featured Plan",
    },
    description: {
      type: String,
      trim: true,
      default:
        "Boost your property to the Featured Properties section at the top of search and homepage.",
    },
    enabled: {
      type: Boolean,
      default: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const FeaturedSettings = mongoose.model(
  "FeaturedSettings",
  featuredSettingsSchema
);

export default FeaturedSettings;
