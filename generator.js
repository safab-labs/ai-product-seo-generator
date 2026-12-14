/**
 * Core AI Product Description & SEO Generator.
 * Supports OpenAI, Gemini, Groq, or an offline Demo Mode when no API key is set.
 */

const SYSTEM_PROMPT = `You are an expert e-commerce copywriter and SEO specialist.
Given product details, return ONLY a valid JSON object (no markdown fences) with these exact keys:
- "seo_title": string (compelling product title under 70 characters)
- "meta_description": string (search-engine meta description under 155 characters)
- "description": string (engaging 2-3 sentence story followed by 4 concise bullet points using "- ")
- "seo_tags": array of 6 to 10 lowercase keyword strings
- "instagram_caption": string (short social caption with 5 relevant hashtags)`;

function buildUserPrompt(product) {
  return [
    `Product Name: ${product.name || "Untitled Product"}`,
    `Brand: ${product.brand || "Independent Brand"}`,
    `Category: ${product.category || "General"}`,
    `Material / Specs: ${product.material || "Not specified"}`,
    `Key Features: ${product.features || "Handcrafted, high quality"}`,
    `Target Audience: ${product.audience || "Modern shoppers"}`,
    `Tone: ${product.tone || "Warm, authentic, and conversion-focused"}`,
  ].join("\n");
}

function parseJsonResponse(rawText) {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  return JSON.parse(cleaned);
}

function generateDemoOutput(product) {
  const name = (product.name || "Artisan Product").trim();
  const brand = (product.brand || "Our Studio").trim();
  const category = (product.category || "Apparel & Lifestyle").trim();
  const material = (product.material || "premium natural materials").trim();
  const features = (product.features || "thoughtful craftsmanship and everyday comfort").trim();
  const audience = (product.audience || "conscious shoppers").trim();

  const seoTitle = `${name} | ${material} by ${brand}`.slice(0, 70);
  const metaDescription = `Shop ${name} crafted with ${material}. Designed for ${audience} seeking ${features}.`.slice(0, 155);

  const description = [
    `Elevate your everyday collection with the ${name} from ${brand}. Crafted with ${material}, this piece blends timeless style with ${features} for ${audience}.`,
    "",
    `- Material: ${material}`,
    `- Category: ${category}`,
    `- Highlights: ${features}`,
    `- Designed for: ${audience}`,
  ].join("\n");

  const slugWords = `${name} ${category} ${material}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);

  const uniqueTags = Array.from(new Set([...slugWords, "handmade", "ecommerce", "gift idea"])).slice(0, 8);

  const instagramCaption = `Meet the ${name} — crafted with ${material} and made for ${audience}. ✨\n\n#${brand.replace(/\s+/g, "").toLowerCase()} #${category.replace(/\s+/g, "").toLowerCase()} #artisanmade #sustainablefashion #shopsmall`;

  return {
    mode: "demo",
    seo_title: seoTitle,
    meta_description: metaDescription,
    description,
    seo_tags: uniqueTags,
    instagram_caption: instagramCaption,
  };
}

async function callOpenAICompatible({ baseUrl, apiKey, model, product }) {
  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.7,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(product) },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("Empty response from AI provider.");
  return parseJsonResponse(content);
}

async function callGemini({ apiKey, model, product }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: `${SYSTEM_PROMPT}\n\n${buildUserPrompt(product)}` }],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!content) throw new Error("Empty response from Gemini.");
  return parseJsonResponse(content);
}

async function generateProductSEO(product, env = process.env) {
  if (env.GEMINI_API_KEY) {
    const result = await callGemini({
      apiKey: env.GEMINI_API_KEY,
      model: env.GEMINI_MODEL || "gemini-2.5-flash",
      product,
    });
    return { mode: "gemini", ...result };
  }

  if (env.OPENAI_API_KEY) {
    const result = await callOpenAICompatible({
      baseUrl: env.OPENAI_BASE_URL || "https://api.openai.com/v1",
      apiKey: env.OPENAI_API_KEY,
      model: env.OPENAI_MODEL || "gpt-4o-mini",
      product,
    });
    return { mode: "openai", ...result };
  }

  if (env.GROQ_API_KEY) {
    const result = await callOpenAICompatible({
      baseUrl: "https://api.groq.com/openai/v1",
      apiKey: env.GROQ_API_KEY,
      model: env.GROQ_MODEL || "llama-3.3-70b-versatile",
      product,
    });
    return { mode: "groq", ...result };
  }

  return generateDemoOutput(product);
}

/**
 * Simple RFC-4180-compatible CSV parser for UTF-8 files.
 */
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(field.trim());
      if (row.some((cell) => cell !== "")) rows.push(row);
      row = [];
      field = "";
      i++;
    } else if (ch === "\n") {
      row.push(field.trim());
      if (row.some((cell) => cell !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell !== "")) rows.push(row);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.toLowerCase());
  return rows.slice(1).map((cells) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cells[idx] ?? "";
    });
    return obj;
  });
}

function escapeCSVField(value) {
  const str = String(value ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCSV(headers, items) {
  const lines = [headers.map(escapeCSVField).join(",")];
  for (const item of items) {
    lines.push(headers.map((h) => escapeCSVField(item[h])).join(","));
  }
  return lines.join("\n") + "\n";
}

module.exports = {
  generateProductSEO,
  parseCSV,
  toCSV,
};
