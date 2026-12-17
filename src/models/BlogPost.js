import mongoose from "mongoose";

export const BLOG_CATEGORIES = [
  "Bangalore 1-Day Trips",
  "Chennai Getaways",
  "Stays & Resorts",
  "Experiences & Food",
  "Stress Relief & Wellness",
  "Weekend Tours",
];

const blogPostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Blog title is required."],
      trim: true,
      maxlength: [180, "Title cannot exceed 180 characters."],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    tag: {
      type: String,
      enum: BLOG_CATEGORIES,
      default: "Bangalore 1-Day Trips",
      index: true,
    },
    excerpt: {
      type: String,
      trim: true,
      maxlength: [400, "Excerpt cannot exceed 400 characters."],
      default: "",
    },
    content: {
      type: String,
      required: [true, "Blog content is required."],
      trim: true,
    },
    image: {
      type: String,
      trim: true,
      default:
        "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=900",
    },
    readTime: {
      type: String,
      trim: true,
      default: "4 min read",
    },
    sourceType: {
      type: String,
      enum: ["manual", "ai_writer", "ai_auto_daily"],
      default: "manual",
      index: true,
    },
    status: {
      type: String,
      enum: ["published", "draft"],
      default: "published",
      index: true,
    },
    targetAudience: {
      type: String,
      trim: true,
      default: "Bangalore Weekend & Stress-Relief Travelers",
    },
    keywords: {
      type: [String],
      default: [],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    authorName: {
      type: String,
      trim: true,
      default: "HHS Editorial Team",
    },
    authorRole: {
      type: String,
      trim: true,
      default: "staff",
    },
    publishedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

blogPostSchema.index({ status: 1, publishedAt: -1 });

const BlogPost = mongoose.model("BlogPost", blogPostSchema);

export default BlogPost;
