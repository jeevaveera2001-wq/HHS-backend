import mongoose from "mongoose";
import BlogPost, { BLOG_CATEGORIES } from "../models/BlogPost.js";
import {
  generateAiBlogDraft,
  generateUniqueSlug,
  getOrCreateAutomationSettings,
  runDailyBlogAutomation,
} from "../services/blogAiService.js";

const parseKeywords = (raw) => {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean).slice(0, 12);
  }
  if (typeof raw === "string") {
    return raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 12);
  }
  return [];
};

const computeReadTime = (content = "") => {
  const words = String(content).trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(2, Math.ceil(words / 180));
  return `${mins} min read`;
};

export const getPublicBlogs = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 200 } = req.query;

    const filter = { status: "published" };

    if (category && category !== "All") {
      filter.tag = category;
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim(), "i");
      filter.$or = [{ title: regex }, { excerpt: regex }, { content: regex }];
    }

    const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
    const limitNum = Math.min(250, Math.max(1, Number.parseInt(limit, 10) || 200));

    const [blogs, total] = await Promise.all([
      BlogPost.find(filter)
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      BlogPost.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      blogs,
      total,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
      categories: BLOG_CATEGORIES,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load blogs.",
    });
  }
};

export const getPublicBlogBySlug = async (req, res) => {
  try {
    const { slugOrId } = req.params;
    const query = mongoose.isValidObjectId(slugOrId)
      ? { _id: slugOrId, status: "published" }
      : { slug: String(slugOrId).toLowerCase(), status: "published" };

    const blog = await BlogPost.findOne(query).lean();
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog post not found.",
      });
    }

    return res.json({ success: true, blog });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load blog post.",
    });
  }
};

export const getManagedBlogs = async (req, res) => {
  try {
    const { status, sourceType, category, search, page = 1, limit = 200 } =
      req.query;

    const filter = {};

    if (status && status !== "all") {
      filter.status = status;
    }

    if (sourceType && sourceType !== "all") {
      filter.sourceType = sourceType;
    }

    if (category && category !== "all" && category !== "All") {
      filter.tag = category;
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim(), "i");
      filter.$or = [
        { title: regex },
        { excerpt: regex },
        { authorName: regex },
        { targetAudience: regex },
      ];
    }

    const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
    const limitNum = Math.min(250, Math.max(1, Number.parseInt(limit, 10) || 200));

    const [
      blogs,
      totalFiltered,
      totalAll,
      publishedCount,
      draftCount,
      aiCount,
      manualCount,
    ] = await Promise.all([
      BlogPost.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      BlogPost.countDocuments(filter),
      BlogPost.countDocuments(),
      BlogPost.countDocuments({ status: "published" }),
      BlogPost.countDocuments({ status: "draft" }),
      BlogPost.countDocuments({
        sourceType: { $in: ["ai_writer", "ai_auto_daily"] },
      }),
      BlogPost.countDocuments({ sourceType: "manual" }),
    ]);

    return res.json({
      success: true,
      blogs,
      total: totalFiltered,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(totalFiltered / limitNum)),
      categories: BLOG_CATEGORIES,
      statistics: {
        total: totalAll,
        published: publishedCount,
        draft: draftCount,
        aiGenerated: aiCount,
        manual: manualCount,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load managed blogs.",
    });
  }
};

export const createManualBlog = async (req, res) => {
  try {
    const {
      title,
      tag,
      excerpt,
      content,
      image,
      readTime,
      status = "published",
      sourceType = "manual",
      targetAudience,
      keywords,
    } = req.body || {};

    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title and content are required.",
      });
    }

    const slug = await generateUniqueSlug(title);
    const resolvedTag = BLOG_CATEGORIES.includes(tag)
      ? tag
      : "Bangalore 1-Day Trips";
    const resolvedSource = ["manual", "ai_writer", "ai_auto_daily"].includes(
      sourceType
    )
      ? sourceType
      : "manual";
    const resolvedStatus = status === "draft" ? "draft" : "published";

    const blog = await BlogPost.create({
      title: title.trim(),
      slug,
      tag: resolvedTag,
      excerpt:
        excerpt?.trim() || content.trim().replace(/\s+/g, " ").slice(0, 200),
      content: content.trim(),
      image:
        image?.trim() ||
        "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=900",
      readTime: readTime?.trim() || computeReadTime(content),
      sourceType: resolvedSource,
      status: resolvedStatus,
      targetAudience:
        targetAudience?.trim() || "Bangalore Weekend & Stress-Relief Travelers",
      keywords: parseKeywords(keywords),
      author: req.user?._id || null,
      authorName: req.user?.fullName || "HHS Staff",
      authorRole: req.user?.role || "staff",
      publishedAt: resolvedStatus === "published" ? new Date() : null,
    });

    return res.status(201).json({
      success: true,
      message: "Blog post saved successfully.",
      blog,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create blog post.",
    });
  }
};

export const updateManagedBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const blog = await BlogPost.findById(id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog post not found.",
      });
    }

    const {
      title,
      tag,
      excerpt,
      content,
      image,
      readTime,
      status,
      targetAudience,
      keywords,
    } = req.body || {};

    if (title?.trim() && title.trim() !== blog.title) {
      blog.title = title.trim();
      blog.slug = await generateUniqueSlug(title.trim());
    }

    if (tag && BLOG_CATEGORIES.includes(tag)) {
      blog.tag = tag;
    }

    if (excerpt !== undefined) {
      blog.excerpt = String(excerpt).trim();
    }

    if (content?.trim()) {
      blog.content = content.trim();
      if (!readTime?.trim()) {
        blog.readTime = computeReadTime(blog.content);
      }
    }

    if (image !== undefined && String(image).trim()) {
      blog.image = String(image).trim();
    }

    if (readTime?.trim()) {
      blog.readTime = readTime.trim();
    }

    if (targetAudience !== undefined) {
      blog.targetAudience = String(targetAudience).trim();
    }

    if (keywords !== undefined) {
      blog.keywords = parseKeywords(keywords);
    }

    if (status === "published" || status === "draft") {
      blog.status = status;
      if (status === "published" && !blog.publishedAt) {
        blog.publishedAt = new Date();
      }
    }

    await blog.save();

    return res.json({
      success: true,
      message: "Blog post updated.",
      blog,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update blog post.",
    });
  }
};

export const deleteManagedBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await BlogPost.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Blog post not found.",
      });
    }

    return res.json({
      success: true,
      message: "Blog post deleted.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete blog post.",
    });
  }
};

export const generateBlogWithAi = async (req, res) => {
  try {
    const {
      topic = "",
      audience = "Bangalore IT professionals, families & weekend travelers looking for tension relief and tours",
      category = "Bangalore 1-Day Trips",
      tone = "Warm, relaxing & practical",
      keywords = [],
      saveImmediately = false,
      status = "published",
      avoidTitles: clientAvoidTitles = [],
    } = req.body || {};

    const existingDocs = await BlogPost.find({})
      .sort({ createdAt: -1 })
      .limit(150)
      .select("title image")
      .lean();
    const avoidTitles = [
      ...new Set([
        ...existingDocs.map((d) => d.title).filter(Boolean),
        ...(Array.isArray(clientAvoidTitles) ? clientAvoidTitles : []),
      ]),
    ];
    const avoidImages = existingDocs.map((d) => d.image).filter(Boolean);

    const draft = await generateAiBlogDraft({
      topic,
      audience,
      category,
      tone,
      keywords: parseKeywords(keywords),
      seedOffset: Math.floor(Math.random() * 100000),
      avoidTitles,
      avoidImages,
      useLiveArticle: true,
    });

    if (!saveImmediately) {
      return res.json({
        success: true,
        message: "AI blog draft generated.",
        draft: {
          ...draft,
          sourceType: "ai_writer",
          targetAudience: audience,
        },
      });
    }

    const slug = await generateUniqueSlug(draft.title);
    const resolvedStatus = status === "draft" ? "draft" : "published";

    const blog = await BlogPost.create({
      title: draft.title,
      slug,
      tag: draft.tag,
      excerpt: draft.excerpt,
      content: draft.content,
      image: draft.image,
      readTime: draft.readTime,
      sourceType: "ai_writer",
      status: resolvedStatus,
      targetAudience: audience,
      keywords: draft.keywords,
      author: req.user?._id || null,
      authorName: req.user?.fullName || "HHS AI Writer",
      authorRole: req.user?.role || "staff",
      publishedAt: resolvedStatus === "published" ? new Date() : null,
    });

    return res.status(201).json({
      success: true,
      message: "AI blog generated and saved.",
      blog,
      draft,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "AI blog generation failed.",
    });
  }
};

export const getAutomationConfig = async (req, res) => {
  try {
    const settings = await getOrCreateAutomationSettings();
    const recentAutoPosts = await BlogPost.find({
      sourceType: "ai_auto_daily",
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("title tag status publishedAt createdAt")
      .lean();

    return res.json({
      success: true,
      settings,
      recentAutoPosts,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load automation settings.",
    });
  }
};

export const updateAutomationConfig = async (req, res) => {
  try {
    const settings = await getOrCreateAutomationSettings();
    const {
      enabled,
      dailyRunHour,
      dailyRunMinute,
      postsPerDay,
      defaultCategory,
      autoPublish,
      focusThemes,
    } = req.body || {};

    if (typeof enabled === "boolean") {
      settings.enabled = enabled;
    }

    if (dailyRunHour !== undefined) {
      const h = Number.parseInt(dailyRunHour, 10);
      if (Number.isInteger(h) && h >= 0 && h <= 23) {
        settings.dailyRunHour = h;
      }
    }

    if (dailyRunMinute !== undefined) {
      const m = Number.parseInt(dailyRunMinute, 10);
      if (Number.isInteger(m) && m >= 0 && m <= 59) {
        settings.dailyRunMinute = m;
      }
    }

    if (postsPerDay !== undefined) {
      const p = Number.parseInt(postsPerDay, 10);
      if (Number.isInteger(p) && p >= 1 && p <= 5) {
        settings.postsPerDay = p;
      }
    }

    if (defaultCategory && BLOG_CATEGORIES.includes(defaultCategory)) {
      settings.defaultCategory = defaultCategory;
    }

    if (typeof autoPublish === "boolean") {
      settings.autoPublish = autoPublish;
    }

    if (Array.isArray(focusThemes)) {
      const cleaned = focusThemes.map((t) => String(t).trim()).filter(Boolean);
      if (cleaned.length > 0) {
        settings.focusThemes = cleaned;
      }
    } else if (typeof focusThemes === "string") {
      const cleaned = focusThemes
        .split("\n")
        .map((t) => t.trim())
        .filter(Boolean);
      if (cleaned.length > 0) {
        settings.focusThemes = cleaned;
      }
    }

    settings.updatedBy = req.user?._id || settings.updatedBy;
    await settings.save();

    return res.json({
      success: true,
      message: "Daily AI blog automation settings updated.",
      settings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update automation settings.",
    });
  }
};

export const cleanupOldAiImageBlogs = async (req, res) => {
  try {
    const result = await BlogPost.deleteMany({
      $or: [
        { sourceType: { $in: ["ai_writer", "ai_auto_daily"] } },
        { image: { $regex: /unsplash\.com/i } },
      ],
    });

    return res.json({
      success: true,
      message: `Removed ${result.deletedCount} old AI/stock-image blog post(s).`,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to clean up old AI blogs.",
    });
  }
};

export const triggerAutomationNow = async (req, res) => {
  try {
    const result = await runDailyBlogAutomation({
      triggeredBy: req.user,
      manualRun: true,
    });

    return res.status(201).json({
      success: true,
      message: `AI Fetch & Post completed: ${result.createdPosts.length} blog(s) created.`,
      settings: result.settings,
      createdPosts: result.createdPosts,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to run AI blog automation.",
    });
  }
};
