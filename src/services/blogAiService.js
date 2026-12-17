import BlogPost, { BLOG_CATEGORIES } from "../models/BlogPost.js";
import BlogAutomationSettings from "../models/BlogAutomationSettings.js";

const CURATED_IMAGES = [
  "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=900",
  "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=900",
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=900",
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=900",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=900",
  "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=900",
  "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=900",
  "https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=900",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=900",
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900",
  "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=900",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900",
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=900",
];

const BANGALORE_HUBS = [
  { area: "Electronic City", route: "Hosur – Rayakottai – Palacode", distance: "125 km", time: "3 hrs" },
  { area: "Whitefield", route: "Sarjapur – Attibele – Denkanikottai – Anchetty", distance: "145 km", time: "3.5 hrs" },
  { area: "Koramangala & HSR Layout", route: "NICE Road – Hosur – Anchetty Forest", distance: "135 km", time: "3.2 hrs" },
  { area: "Indiranagar", route: "Silk Board – Hosur – Rayakottai", distance: "140 km", time: "3.3 hrs" },
  { area: "Hebbal & North Bangalore", route: "NICE Ring Road – Hosur – Palacode", distance: "160 km", time: "3.8 hrs" },
  { area: "Marathahalli & Bellandur", route: "Sarjapur – Kelamangalam – Anchetty", distance: "142 km", time: "3.4 hrs" },
];

const TENSION_RELIEF_ANGLES = [
  {
    theme: "Burnout & Sprint Tension Relief",
    category: "Stress Relief & Wellness",
    hook: "Swap Slack pings and Outer Ring Road traffic for the roaring Kaveri rapids, traditional riverside herbal oil massage, and a peaceful homestay reset.",
    highlights: [
      "5:30 AM departure to beat Bengaluru highway congestion and catch morning mist over the gorge",
      "Traditional Hogenakkal herbal oil head & shoulder massage by local river practitioners for instant muscle tension relief",
      "2-hour calm upper-pool coracle ride past dramatic carbonatite rock formations",
      "Quiet riverside cottage rest on HogenakkalHomeStays before a relaxed evening drive back",
    ],
  },
  {
    theme: "Weekend Coracle & Waterfall Tour",
    category: "Weekend Tours",
    hook: "Turn your Saturday or Sunday into an effortless waterfall adventure with verified stays, safe river boating, and fresh Kaveri fish fry.",
    highlights: [
      "Guided coracle cruise through Main Falls, Cine Falls, and the hanging bridge viewpoint",
      "Freshly grilled local Kaveri river fish fry and authentic village-style lunch",
      "Crocodile Rehabilitation Park walk and scenic forest viewpoints along the Anchetty stretch",
      "Verified family-friendly and group cottages bookable directly on HogenakkalHomeStays",
    ],
  },
  {
    theme: "1-Day Chill & Enjoyment Getaway",
    category: "Bangalore 1-Day Trips",
    hook: "Just 3 hours from Bengaluru lies Tamil Nadu's own Niagara—perfect for friends, couples, and families craving nature, laughter, and zero planning stress.",
    highlights: [
      "Zero-hassle day-use or overnight homestay check-in so you can shower and unwind after waterfall dips",
      "Budget-friendly trip breakdown covering fuel, tolls, coracle tickets, and riverside dining",
      "Golden-hour photography spots along the Kaveri gorge and hanging bridge",
      "Safe parking and verified hosts curated by HogenakkalHomeStays",
    ],
  },
  {
    theme: "Riverside Homestay & Nature Therapy",
    category: "Stays & Resorts",
    hook: "Wake up to river breezes instead of alarm clocks—discover why Bangaloreans are choosing Hogenakkal homestays for mental recharge.",
    highlights: [
      "Private AC cottages and group villas steps away from the Kaveri riverbanks",
      "Digital-detox evenings with campfires, starlit skies, and soothing waterfall ambience",
      "Early-morning coracle priority before weekend day-trippers arrive",
      "Instant booking confirmation and transparent pricing on HogenakkalHomeStays",
    ],
  },
];

let automationTimer = null;
let automationRunning = false;

export const slugifyTitle = (title = "") => {
  const base = String(title)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);

  return base || `hogenakkal-blog-${Date.now()}`;
};

export const generateUniqueSlug = async (title) => {
  const baseSlug = slugifyTitle(title);
  let candidate = baseSlug;
  let counter = 1;

  while (await BlogPost.exists({ slug: candidate })) {
    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }

  return candidate;
};

const getISTDateAndTime = () => {
  const now = new Date();
  const istString = now.toLocaleString("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  // Format: "YYYY-MM-DD, HH:MM"
  const [datePart, timePart = "00:00"] = istString.split(",").map((s) => s.trim());
  const [hourStr, minuteStr] = timePart.split(":");
  return {
    dateIST: datePart,
    hour: Number.parseInt(hourStr, 10) || 0,
    minute: Number.parseInt(minuteStr, 10) || 0,
  };
};

const estimateReadTime = (content = "") => {
  const words = String(content).trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(2, Math.ceil(words / 180));
  return `${mins} min read`;
};

const pickImageForIndex = (seed = 0) => {
  return CURATED_IMAGES[Math.abs(seed) % CURATED_IMAGES.length];
};

const tryGenerateWithGemini = async ({
  topic,
  audience,
  category,
  tone,
  keywords,
}) => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const prompt = [
    "You are an expert travel & wellness blog writer for HogenakkalHomeStays (hogenakkalhomestays.com).",
    `Write a high-converting, warm, practical blog post for: ${audience}.`,
    `Topic/Theme: ${topic}`,
    `Category: ${category}`,
    `Tone: ${tone}`,
    keywords?.length ? `Target keywords: ${keywords.join(", ")}` : "",
    "Focus on Hogenakkal Falls, Kaveri river coracle rides, herbal oil massage for tension/stress relief, fresh fish fry, road trip routes from Bangalore, and booking verified homestays on HogenakkalHomeStays.",
    'Return ONLY valid JSON with keys: "title", "excerpt", "content", "keywords" (array of 4-6 strings), "readTime" (e.g. "4 min read").',
    "Make content 3-5 well-structured paragraphs with actionable tips and route details.",
  ]
    .filter(Boolean)
    .join("\n");

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.8,
          responseMimeType: "application/json",
        },
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Gemini API error (${response.status}): ${errText.slice(0, 200)}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) return null;

  const parsed = JSON.parse(rawText);
  if (!parsed?.title || !parsed?.content) return null;

  return {
    title: String(parsed.title).trim(),
    excerpt: String(parsed.excerpt || parsed.content.slice(0, 180)).trim(),
    content: String(parsed.content).trim(),
    keywords: Array.isArray(parsed.keywords) ? parsed.keywords.map(String) : [],
    readTime: String(parsed.readTime || estimateReadTime(parsed.content)),
    provider: "gemini",
  };
};

const buildFallbackArticle = ({
  topic,
  audience,
  category,
  tone,
  keywords = [],
  seedOffset = 0,
}) => {
  const now = new Date();
  const daySeed = now.getDate() + now.getMonth() * 31 + seedOffset;
  const hub = BANGALORE_HUBS[daySeed % BANGALORE_HUBS.length];
  const angle =
    TENSION_RELIEF_ANGLES[
      (daySeed + Math.floor(seedOffset / BANGALORE_HUBS.length)) %
        TENSION_RELIEF_ANGLES.length
    ];

  const cleanTopic = topic?.trim();
  const resolvedCategory = BLOG_CATEGORIES.includes(category)
    ? category
    : angle.category;

  const dateLabel = now.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const title = cleanTopic
    ? `${cleanTopic} (${hub.area} · ${dateLabel})`
    : `${hub.area} to Hogenakkal: ${angle.theme} (${dateLabel})`;

  const excerpt = `${angle.hook} Just ${hub.distance} (${hub.time}) from ${hub.area} via ${hub.route}.`;

  const content = [
    `${angle.hook}`,
    `For ${audience || "Bangalore working professionals, families, and weekend travelers"}, escaping city stress doesn't require a long flight or days of leave. Starting from ${hub.area} via ${hub.route} (${hub.distance}, roughly ${hub.time}), you can reach the misty Kaveri gorge at Hogenakkal Falls by mid-morning and immediately trade traffic tension for roaring waterfalls and fresh river air.`,
    `What makes this ${tone || "refreshing and practical"} Hogenakkal tour unforgettable:\n• ${angle.highlights.join("\n• ")}`,
    `Whether you're planning a quick 1-day stress-relief drive or an overnight riverside staycation for pure enjoyment, booking a verified cottage or family homestay through HogenakkalHomeStays ensures clean rooms, safe parking, and zero last-minute surprises.`,
  ].join("\n\n");

  const defaultKeywords = [
    "Hogenakkal Falls",
    "Bangalore to Hogenakkal",
    "stress relief trip",
    "Hogenakkal homestay",
    hub.area,
  ];

  return {
    title,
    excerpt: excerpt.slice(0, 380),
    content,
    tag: resolvedCategory,
    keywords: keywords.length ? keywords : defaultKeywords,
    readTime: estimateReadTime(content),
    image: pickImageForIndex(daySeed),
    provider: "builtin_ai_writer",
  };
};

export const generateAiBlogDraft = async ({
  topic = "",
  audience = "Bangalore IT professionals, families & weekend travelers looking for tension relief and enjoyment",
  category = "Bangalore 1-Day Trips",
  tone = "Warm, relaxing & practical",
  keywords = [],
  seedOffset = 0,
} = {}) => {
  const safeCategory = BLOG_CATEGORIES.includes(category)
    ? category
    : "Bangalore 1-Day Trips";

  try {
    const geminiResult = await tryGenerateWithGemini({
      topic:
        topic ||
        "Bangalore to Hogenakkal stress & tension relief tour, coracle ride, and homestay enjoyment",
      audience,
      category: safeCategory,
      tone,
      keywords,
    });

    if (geminiResult) {
      return {
        ...geminiResult,
        tag: safeCategory,
        image: pickImageForIndex(Date.now() + seedOffset),
      };
    }
  } catch (error) {
    console.warn(
      "[BlogAI] External AI provider unavailable, using built-in Hogenakkal AI writer:",
      error.message
    );
  }

  return buildFallbackArticle({
    topic,
    audience,
    category: safeCategory,
    tone,
    keywords,
    seedOffset,
  });
};

export const getOrCreateAutomationSettings = async () => {
  let settings = await BlogAutomationSettings.findOne({ key: "default" });
  if (!settings) {
    settings = await BlogAutomationSettings.create({ key: "default" });
  }
  return settings;
};

export const runDailyBlogAutomation = async ({
  triggeredBy = null,
  manualRun = false,
} = {}) => {
  const settings = await getOrCreateAutomationSettings();
  const { dateIST } = getISTDateAndTime();
  const count = Math.min(Math.max(Number(settings.postsPerDay) || 1, 1), 5);
  const themes =
    Array.isArray(settings.focusThemes) && settings.focusThemes.length > 0
      ? settings.focusThemes
      : [
          "Bangalore to Hogenakkal tension and stress relief getaway",
          "Hogenakkal Falls coracle tour and riverside enjoyment",
        ];

  const createdPosts = [];

  try {
    for (let i = 0; i < count; i += 1) {
      const themeIndex = (settings.totalAutoGenerated + i) % themes.length;
      const chosenTheme = themes[themeIndex];
      let draft = await generateAiBlogDraft({
        topic: chosenTheme,
        audience:
          "Bangalore residents and IT professionals seeking tension relief, waterfall tours, and weekend enjoyment at Hogenakkal",
        category: settings.defaultCategory || "Bangalore 1-Day Trips",
        tone: "Refreshing, stress-relieving & travel-ready",
        seedOffset: i + settings.totalAutoGenerated,
      });

      // Guarantee unique title across all existing blog cards
      let uniqueCheckOffset = 1;
      while (await BlogPost.exists({ title: draft.title })) {
        draft = await generateAiBlogDraft({
          topic: chosenTheme,
          audience:
            "Bangalore residents and IT professionals seeking tension relief, waterfall tours, and weekend enjoyment at Hogenakkal",
          category: settings.defaultCategory || "Bangalore 1-Day Trips",
          tone: "Refreshing, stress-relieving & travel-ready",
          seedOffset: i + settings.totalAutoGenerated + uniqueCheckOffset,
        });
        uniqueCheckOffset += 1;
        if (uniqueCheckOffset > 12) break;
      }

      const slug = await generateUniqueSlug(draft.title);
      const post = await BlogPost.create({
        title: draft.title,
        slug,
        tag: draft.tag,
        excerpt: draft.excerpt,
        content: draft.content,
        image: draft.image,
        readTime: draft.readTime,
        sourceType: "ai_auto_daily",
        status: settings.autoPublish ? "published" : "draft",
        targetAudience: "Bangalore Travelers & Tension Relief Seekers",
        keywords: draft.keywords,
        author: triggeredBy?._id || null,
        authorName: triggeredBy?.fullName || "HHS Daily AI Writer",
        authorRole: triggeredBy?.role || "automation",
        publishedAt: new Date(),
      });

      createdPosts.push(post);
    }

    settings.lastRunAt = new Date();
    settings.lastRunDateIST = dateIST;
    settings.lastRunStatus = "success";
    settings.lastRunMessage = `${manualRun ? "Manual AI fetch" : "Daily AI schedule"} generated ${createdPosts.length} blog post(s).`;
    settings.lastGeneratedBlogId =
      createdPosts[createdPosts.length - 1]?._id || settings.lastGeneratedBlogId;
    settings.totalAutoGenerated += createdPosts.length;
    await settings.save();

    return { settings, createdPosts };
  } catch (error) {
    settings.lastRunAt = new Date();
    settings.lastRunStatus = "error";
    settings.lastRunMessage = error.message || "AI blog automation failed.";
    await settings.save();
    throw error;
  }
};

export const checkAndRunScheduledBlogAutomation = async () => {
  if (automationRunning) return;
  automationRunning = true;

  try {
    const settings = await getOrCreateAutomationSettings();
    if (!settings.enabled) return;

    const { dateIST, hour, minute } = getISTDateAndTime();
    if (settings.lastRunDateIST === dateIST) return;

    const currentMinutes = hour * 60 + minute;
    const targetMinutes =
      (Number(settings.dailyRunHour) || 0) * 60 +
      (Number(settings.dailyRunMinute) || 0);

    if (currentMinutes >= targetMinutes) {
      await runDailyBlogAutomation({ manualRun: false });
      console.log(
        `[BlogAI] Daily automated Hogenakkal blog posted for ${dateIST}.`
      );
    }
  } catch (error) {
    console.error("[BlogAI] Scheduled run error:", error.message);
  } finally {
    automationRunning = false;
  }
};

export const startBlogAutomationScheduler = () => {
  if (automationTimer) return;
  // Check every 60 seconds
  automationTimer = setInterval(() => {
    checkAndRunScheduledBlogAutomation();
  }, 60 * 1000);

  // Also run an initial check 10s after boot
  setTimeout(() => {
    checkAndRunScheduledBlogAutomation();
  }, 10 * 1000);

  console.log("[BlogAI] Daily Hogenakkal blog automation scheduler started.");
};

export const stopBlogAutomationScheduler = () => {
  if (automationTimer) {
    clearInterval(automationTimer);
    automationTimer = null;
  }
};
