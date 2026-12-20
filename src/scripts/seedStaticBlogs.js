import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import BlogPost from "../models/BlogPost.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LOCAL_FALLBACK_WIKIMEDIA = [
  "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Hogenakkal_2.jpg/960px-Hogenakkal_2.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/Hogenakkal_3.jpg/960px-Hogenakkal_3.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/Hogenakkal_Falls%2C_area_view.JPG/960px-Hogenakkal_Falls%2C_area_view.JPG",
];

const runSeed = async () => {
  if (!process.env.MONGO_URI?.trim()) {
    throw new Error("MONGO_URI is missing in .env");
  }

  const blogPostsPath = path.resolve(
    __dirname,
    "../../../frontend/src/pages/Blog/blogPosts.js"
  );
  let source = fs.readFileSync(blogPostsPath, "utf8");

  // Strip local asset imports and replace identifiers with real Wikimedia natural URLs
  source = source.replace(/import\s+\w+\s+from\s+["'][^"']+["'];\s*/g, "");
  source = source.replace(
    /\bhogenakkalFallsImg\b/g,
    JSON.stringify(LOCAL_FALLBACK_WIKIMEDIA[0])
  );
  source = source.replace(
    /\bcoracleImg\b/g,
    JSON.stringify(LOCAL_FALLBACK_WIKIMEDIA[1])
  );
  source = source.replace(
    /\bmetturDamImg\b/g,
    JSON.stringify(LOCAL_FALLBACK_WIKIMEDIA[2])
  );

  const moduleUrl = `data:text/javascript;base64,${Buffer.from(source).toString(
    "base64"
  )}`;
  const { BLOG_POSTS } = await import(moduleUrl);

  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000,
  });

  let inserted = 0;
  let skipped = 0;

  for (const post of BLOG_POSTS) {
    const slug = String(post.id || "").toLowerCase().trim();
    if (!slug || !post.title) continue;

    const exists = await BlogPost.exists({
      $or: [{ slug }, { title: post.title }],
    });
    if (exists) {
      skipped += 1;
      continue;
    }

    await BlogPost.create({
      title: post.title,
      slug,
      tag: post.tag || "Bangalore 1-Day Trips",
      excerpt: post.content?.slice(0, 200) || "",
      content: post.content,
      image: post.image,
      readTime: post.readTime || "5 min read",
      sourceType: "manual",
      status: "published",
      targetAudience: "Bangalore & Tamil Nadu Travelers",
      keywords: ["Hogenakkal Falls", "Hogenakkal homestay", post.tag || "Tour"],
      authorName: "HHS Editorial Team",
      authorRole: "super_admin",
      publishedAt: new Date(),
    });
    inserted += 1;
  }

  console.log(
    `Seed complete: inserted ${inserted} blog(s), skipped ${skipped} existing.`
  );
  await mongoose.disconnect();
};

runSeed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
