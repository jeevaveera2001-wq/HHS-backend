import "dotenv/config";
import mongoose from "mongoose";
import BlogPost from "../models/BlogPost.js";

const runCleanup = async () => {
  if (!process.env.MONGO_URI?.trim()) {
    throw new Error("MONGO_URI is missing in .env");
  }

  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000,
  });

  const result = await BlogPost.deleteMany({
    $or: [
      { sourceType: { $in: ["ai_writer", "ai_auto_daily"] } },
      { image: { $regex: /unsplash\.com/i } },
    ],
  });

  console.log(
    `Cleanup complete. Deleted ${result.deletedCount} existing AI/stock-image blog post(s).`
  );
  await mongoose.disconnect();
};

runCleanup().catch((err) => {
  console.error("Cleanup failed:", err.message);
  process.exit(1);
});
