import BlogPost, { BLOG_CATEGORIES } from "../models/BlogPost.js";
import BlogAutomationSettings from "../models/BlogAutomationSettings.js";

const NATURAL_WIKIMEDIA_FALLBACKS = [
  "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Hogenakkal_2.jpg/960px-Hogenakkal_2.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/Hogenakkal_3.jpg/960px-Hogenakkal_3.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/Hogenakkal_Falls%2C_area_view.JPG/960px-Hogenakkal_Falls%2C_area_view.JPG",
  "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Hogenakkal_Falls.jpg/960px-Hogenakkal_Falls.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Hogenakkal_Falls_%289032106667%29.jpg/960px-Hogenakkal_Falls_%289032106667%29.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Hogenakkal_Falls_%289032110331%29.jpg/960px-Hogenakkal_Falls_%289032110331%29.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Hogenakkal_Falls_%289032111253%29.jpg/960px-Hogenakkal_Falls_%289032111253%29.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Hogenakkal_Falls_%289034339800%29.jpg/960px-Hogenakkal_Falls_%289034339800%29.jpg",
];

const BANGALORE_HUBS = [
  { area: "Electronic City", route: "Hosur – Rayakottai – Palacode", distance: "125 km", time: "3 hrs" },
  { area: "Whitefield", route: "Sarjapur – Attibele – Denkanikottai – Anchetty", distance: "145 km", time: "3.5 hrs" },
  { area: "Koramangala", route: "NICE Road – Hosur – Anchetty Forest", distance: "135 km", time: "3.2 hrs" },
  { area: "HSR Layout", route: "Bommanahalli – Hosur – Rayakottai", distance: "132 km", time: "3.1 hrs" },
  { area: "Indiranagar", route: "Silk Board – Hosur – Palacode", distance: "140 km", time: "3.3 hrs" },
  { area: "Hebbal", route: "NICE Ring Road – Hosur – Palacode", distance: "160 km", time: "3.8 hrs" },
  { area: "Marathahalli", route: "Sarjapur – Kelamangalam – Anchetty", distance: "142 km", time: "3.4 hrs" },
  { area: "Bellandur", route: "Outer Ring Road – Hosur – Rayakottai", distance: "136 km", time: "3.2 hrs" },
  { area: "Jayanagar", route: "Bannerghatta – Jigani – Anchetty", distance: "130 km", time: "3.1 hrs" },
  { area: "JP Nagar", route: "NICE Road – Attibele – Denkanikottai", distance: "134 km", time: "3.2 hrs" },
  { area: "Yelahanka", route: "Hebbal – NICE Road – Hosur – Palacode", distance: "165 km", time: "4 hrs" },
  { area: "Manyata Tech Park", route: "ORR – Silk Board – Hosur – Rayakottai", distance: "152 km", time: "3.6 hrs" },
];

const DAILY_HEADLINE_TEMPLATES = [
  (hub, angle) => `Beat Work Tension: ${hub.area} to Hogenakkal ${angle.shortLabel}`,
  (hub, angle) => `${hub.area} Escape: ${angle.shortLabel} at Hogenakkal Falls`,
  (hub, angle) => `Why ${hub.area} Professionals Love Hogenakkal for ${angle.shortLabel}`,
  (hub, angle) => `5:30 AM Drive from ${hub.area} to Hogenakkal: ${angle.shortLabel}`,
  (hub, angle) => `Stress-Free ${angle.shortLabel} in Hogenakkal from ${hub.area}`,
  (hub, angle) => `Weekend Recharge: ${hub.area} to Kaveri Gorge ${angle.shortLabel}`,
  (hub, angle) => `Unplug & Unwind: ${angle.shortLabel} Near Hogenakkal (${hub.distance} from ${hub.area})`,
  (hub, angle) => `Your Complete ${hub.area} to Hogenakkal ${angle.shortLabel} Plan`,
];

const TENSION_RELIEF_ANGLES = [
  {
    theme: "Burnout & Sprint Tension Relief",
    shortLabel: "Burnout & Stress Relief",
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
    shortLabel: "Coracle & Waterfall Tour",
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
    shortLabel: "1-Day Chill Getaway",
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
    shortLabel: "Riverside Homestay Therapy",
    category: "Stays & Resorts",
    hook: "Wake up to river breezes instead of alarm clocks—discover why Bangaloreans are choosing Hogenakkal homestays for mental recharge.",
    highlights: [
      "Private AC cottages and group villas steps away from the Kaveri riverbanks",
      "Digital-detox evenings with campfires, starlit skies, and soothing waterfall ambience",
      "Early-morning coracle priority before weekend day-trippers arrive",
      "Instant booking confirmation and transparent pricing on HogenakkalHomeStays",
    ],
  },
  {
    theme: "Herbal Oil Massage & River Fish Feast",
    shortLabel: "Herbal Massage & Fish Fry",
    category: "Experiences & Food",
    hook: "Experience Hogenakkal's iconic riverside herbal oil massage followed by crispy Kaveri fish fry—an instant cure for weekday fatigue.",
    highlights: [
      "Authentic riverside herbal oil massage to melt away neck and shoulder stiffness from desk work",
      "Freshly caught Kaveri river fish cooked with local spices right by the riverbank",
      "Refreshing waterfall bath and cool breeze under the canyon mist",
      "Comfortable day-rest room nearby on HogenakkalHomeStays",
    ],
  },
  {
    theme: "Anchetty Forest Scenic Road Trip",
    shortLabel: "Anchetty Forest Road Trip",
    category: "Bangalore 1-Day Trips",
    hook: "Skip the crowded highway and cruise through the lush Anchetty forest ghat curves straight into Hogenakkal's misty valley.",
    highlights: [
      "Cool forest canopy, hairpin bends, and Cauvery wildlife viewpoints along the way",
      "Morning filter coffee pit-stops before reaching Hogenakkal by 9:00 AM",
      "Afternoon river coracle tour and riverside cottage relaxation",
      "Easy evening return to Bengaluru with zero weekend rush",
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

const isNaturalImageUrl = (url = "") => {
  const lower = String(url).toLowerCase();
  if (!lower.startsWith("http")) return false;
  if (
    lower.includes("googleusercontent.com") ||
    lower.includes("gstatic.com") ||
    lower.includes("favicon") ||
    lower.includes("logo") ||
    lower.includes("sprite") ||
    lower.includes("placeholder")
  ) {
    return false;
  }
  return true;
};

export const fetchLiveNaturalImages = async (avoidImages = []) => {
  const avoidSet = new Set(avoidImages.filter(Boolean));
  const queries = [
    "Hogenakkal",
    "Kaveri river",
    "Waterfall India",
    "Mettur Dam",
    "Tamil Nadu nature",
  ];
  const collected = [];

  for (const q of queries) {
    try {
      const endpoint = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        q
      )}&gsrnamespace=6&gsrlimit=20&prop=imageinfo&iiprop=url|mime&iiurlwidth=900&format=json`;
      const res = await fetch(endpoint, {
        headers: { "User-Agent": "HogenakkalHomeStaysBlogBot/1.0" },
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) continue;
      const data = await res.json();
      const pages = Object.values(data?.query?.pages || {});
      for (const page of pages) {
        const info = page?.imageinfo?.[0];
        const imgUrl = info?.thumburl || info?.url;
        if (
          imgUrl &&
          /^image\/(jpeg|png|webp)$/i.test(info?.mime || "") &&
          !avoidSet.has(imgUrl)
        ) {
          collected.push(imgUrl);
        }
      }
      if (collected.length >= 15) break;
    } catch {
      // Continue to next query
    }
  }

  const unique = [...new Set(collected)];
  if (unique.length > 0) return unique;

  const unusedFallback = NATURAL_WIKIMEDIA_FALLBACKS.filter(
    (img) => !avoidSet.has(img)
  );
  return unusedFallback.length > 0 ? unusedFallback : NATURAL_WIKIMEDIA_FALLBACKS;
};

const extractOgImageFromArticle = async (articleUrl) => {
  try {
    const res = await fetch(articleUrl, {
      redirect: "follow",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; HogenakkalHomeStaysBot/1.0; +https://hogenakkalhomestays.com)",
      },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const match =
      html.match(
        /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i
      ) ||
      html.match(
        /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i
      ) ||
      html.match(
        /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i
      );
    const candidate = match?.[1]?.trim();
    if (candidate && isNaturalImageUrl(candidate)) {
      return candidate;
    }
  } catch {
    return null;
  }
  return null;
};

export const fetchLiveBangaloreHogenakkalArticles = async () => {
  const articles = [];
  const rssUrls = [
    "https://news.google.com/rss/search?q=Bangalore+Hogenakkal+trip+OR+falls+OR+tourism&hl=en-IN&gl=IN&ceid=IN:en",
    "https://news.google.com/rss/search?q=Hogenakkal+waterfalls+coracle+tourism&hl=en-IN&gl=IN&ceid=IN:en",
  ];

  for (const rssUrl of rssUrls) {
    try {
      const res = await fetch(rssUrl, {
        headers: { "User-Agent": "HogenakkalHomeStaysBlogBot/1.0" },
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) continue;
      const xml = await res.text();
      const itemMatches = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)];

      for (const m of itemMatches.slice(0, 8)) {
        const block = m[1];
        const rawTitle = block.match(/<title>([\s\S]*?)<\/title>/)?.[1] || "";
        const link = block.match(/<link>([\s\S]*?)<\/link>/)?.[1]?.trim() || "";
        const source =
          block.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1]?.trim() || "";
        const cleanTitle = rawTitle
          .replace(/<!\[CDATA\[|\]\]>/g, "")
          .replace(/\s+-\s+[^-]+$/, "")
          .trim();

        if (cleanTitle && link) {
          articles.push({ title: cleanTitle, link, source });
        }
      }
    } catch {
      // Ignore network hiccup
    }
  }

  return articles;
};

const pickUniqueNaturalImage = async (seed = 0, avoidImages = [], articleUrl = "") => {
  const avoidSet = new Set(avoidImages.filter(Boolean));

  if (articleUrl) {
    const ogImg = await extractOgImageFromArticle(articleUrl);
    if (ogImg && !avoidSet.has(ogImg)) {
      return ogImg;
    }
  }

  const naturalPool = await fetchLiveNaturalImages(avoidImages);
  return naturalPool[Math.abs(seed) % naturalPool.length];
};

const tryGenerateWithGemini = async ({
  topic,
  audience,
  category,
  tone,
  keywords,
  avoidTitles = [],
  articleContext = null,
}) => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const prompt = [
    "You are an expert travel & wellness blog writer for HogenakkalHomeStays (hogenakkalhomestays.com).",
    `Write a high-converting, warm, practical blog post for: ${audience}.`,
    `Topic/Theme: ${topic}`,
    articleContext?.title
      ? `Inspired by real travel/news article: "${articleContext.title}" (${articleContext.source || "India Travel News"}). Rewrite 100% originally for Bangalore travelers heading to Hogenakkal.`
      : "",
    `Category: ${category}`,
    `Tone: ${tone}`,
    keywords?.length ? `Target keywords: ${keywords.join(", ")}` : "",
    avoidTitles.length
      ? `Do NOT reuse or closely imitate any of these existing titles:\n- ${avoidTitles.slice(0, 15).join("\n- ")}`
      : "",
    "Create a fresh, unique, engaging title every time.",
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
          temperature: 0.85,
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

const buildFallbackArticle = async ({
  topic,
  audience,
  category,
  tone,
  keywords = [],
  seedOffset = 0,
  isAutomatedDaily = false,
  avoidImages = [],
  articleContext = null,
}) => {
  const now = new Date();
  const dayOfYear = Math.floor(
    (now - new Date(now.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24)
  );
  const daySeed = dayOfYear + now.getFullYear() * 7 + seedOffset;
  const hub = BANGALORE_HUBS[daySeed % BANGALORE_HUBS.length];
  const angle =
    TENSION_RELIEF_ANGLES[
      (daySeed + Math.floor(daySeed / BANGALORE_HUBS.length)) %
        TENSION_RELIEF_ANGLES.length
    ];
  const headlineFn =
    DAILY_HEADLINE_TEMPLATES[
      (daySeed + seedOffset * 3) % DAILY_HEADLINE_TEMPLATES.length
    ];

  const cleanTopic = topic?.trim();
  const resolvedCategory = BLOG_CATEGORIES.includes(category)
    ? category
    : angle.category;

  const title = articleContext?.title
    ? `${articleContext.title} — ${hub.area} Guide`
    : !isAutomatedDaily && cleanTopic && seedOffset % 2 === 0
    ? `${cleanTopic} (${hub.area})`
    : headlineFn(hub, angle);

  const excerpt = `${angle.hook} Just ${hub.distance} (${hub.time}) from ${hub.area} via ${hub.route}.`;

  const content = [
    `${angle.hook}`,
    articleContext?.title
      ? `Inspired by recent travel updates (${articleContext.title}), ${audience || "Bangalore travelers"} are increasingly choosing Hogenakkal for quick mental recharge and nature therapy.`
      : `For ${audience || "Bangalore working professionals, families, and weekend travelers"}, escaping city stress doesn't require a long flight or days of leave.`,
    `Starting from ${hub.area} via ${hub.route} (${hub.distance}, roughly ${hub.time}), you can reach the misty Kaveri gorge at Hogenakkal Falls by mid-morning and immediately trade traffic tension for roaring waterfalls and fresh river air.`,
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

  const image = await pickUniqueNaturalImage(
    daySeed,
    avoidImages,
    articleContext?.link || ""
  );

  return {
    title,
    excerpt: excerpt.slice(0, 380),
    content,
    tag: resolvedCategory,
    keywords: keywords.length ? keywords : defaultKeywords,
    readTime: estimateReadTime(content),
    image,
    provider: articleContext ? "live_article_natural" : "wikimedia_natural_writer",
  };
};

export const generateAiBlogDraft = async ({
  topic = "",
  audience = "Bangalore IT professionals, families & weekend travelers looking for tension relief and enjoyment",
  category = "Bangalore 1-Day Trips",
  tone = "Warm, relaxing & practical",
  keywords = [],
  seedOffset = 0,
  isAutomatedDaily = false,
  avoidTitles = [],
  avoidImages = [],
  useLiveArticle = true,
} = {}) => {
  const safeCategory = BLOG_CATEGORIES.includes(category)
    ? category
    : "Bangalore 1-Day Trips";

  let articleContext = null;
  if (useLiveArticle) {
    const articles = await fetchLiveBangaloreHogenakkalArticles();
    const avoidTitleSet = new Set(
      avoidTitles.map((t) => String(t).trim().toLowerCase())
    );
    const freshArticles = articles.filter(
      (a) =>
        !avoidTitleSet.has(a.title.trim().toLowerCase()) &&
        ![...avoidTitleSet].some((existing) =>
          existing.startsWith(a.title.trim().toLowerCase())
        )
    );
    if (freshArticles.length > 0) {
      const idx = Math.abs(seedOffset) % freshArticles.length;
      articleContext = freshArticles[idx];
    }
  }

  try {
    const geminiResult = await tryGenerateWithGemini({
      topic:
        topic ||
        "Bangalore to Hogenakkal stress & tension relief tour, coracle ride, and homestay enjoyment",
      audience,
      category: safeCategory,
      tone,
      keywords,
      avoidTitles,
      articleContext,
    });

    if (geminiResult) {
      const image = await pickUniqueNaturalImage(
        Date.now() + seedOffset,
        avoidImages,
        articleContext?.link || ""
      );
      return {
        ...geminiResult,
        tag: safeCategory,
        image,
      };
    }
  } catch (error) {
    console.warn(
      "[BlogAI] External AI provider unavailable, using natural Hogenakkal writer:",
      error.message
    );
  }

  const avoidTitleSet = new Set(
    avoidTitles.map((t) => String(t).trim().toLowerCase())
  );

  for (let attempt = 0; attempt < 25; attempt += 1) {
    const draft = await buildFallbackArticle({
      topic,
      audience,
      category: safeCategory,
      tone,
      keywords,
      seedOffset: seedOffset + attempt * 7,
      isAutomatedDaily,
      avoidImages,
      articleContext: attempt === 0 ? articleContext : null,
    });

    if (!avoidTitleSet.has(draft.title.trim().toLowerCase())) {
      return draft;
    }
  }

  return buildFallbackArticle({
    topic,
    audience,
    category: safeCategory,
    tone,
    keywords,
    seedOffset: seedOffset + Date.now() % 997,
    isAutomatedDaily,
    avoidImages,
    articleContext: null,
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
    const existingDocs = await BlogPost.find({})
      .sort({ createdAt: -1 })
      .limit(150)
      .select("title image")
      .lean();
    const existingTitles = existingDocs.map((d) => d.title);
    const existingImages = existingDocs.map((d) => d.image).filter(Boolean);
    const existingTitleSet = new Set(
      existingTitles.map((t) => String(t).trim().toLowerCase())
    );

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
        isAutomatedDaily: true,
        avoidTitles: existingTitles,
        avoidImages: existingImages,
        useLiveArticle: true,
      });

      let uniqueCheckOffset = 1;
      while (existingTitleSet.has(draft.title.trim().toLowerCase())) {
        draft = await generateAiBlogDraft({
          topic: chosenTheme,
          audience:
            "Bangalore residents and IT professionals seeking tension relief, waterfall tours, and weekend enjoyment at Hogenakkal",
          category: settings.defaultCategory || "Bangalore 1-Day Trips",
          tone: "Refreshing, stress-relieving & travel-ready",
          seedOffset: i + settings.totalAutoGenerated + uniqueCheckOffset,
          isAutomatedDaily: true,
          avoidTitles: existingTitles,
          avoidImages: existingImages,
          useLiveArticle: false,
        });
        uniqueCheckOffset += 1;
        if (uniqueCheckOffset > 30) break;
      }

      existingTitles.unshift(draft.title);
      existingImages.unshift(draft.image);
      existingTitleSet.add(draft.title.trim().toLowerCase());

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
    settings.lastRunMessage = `${manualRun ? "Manual AI fetch" : "Daily AI schedule"} generated ${createdPosts.length} blog post(s) with natural images.`;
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
  automationTimer = setInterval(() => {
    checkAndRunScheduledBlogAutomation();
  }, 60 * 1000);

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
