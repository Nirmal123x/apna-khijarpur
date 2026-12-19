const DEFAULT_GEMINI_MODEL = "gemini-3.8-flash";
const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const MAX_HISTORY_TURNS = 12;
const MAX_MESSAGE_LENGTH = 2000;
const MAX_CONTEXT_LENGTH = 6000;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function getGeminiModel() {
  const configured = String(process.env.GEMINI_MODEL || "").trim();
  if (configured && /^[a-zA-Z0-9._-]+$/.test(configured)) {
    return configured;
  }
  return DEFAULT_GEMINI_MODEL;
}

function isGeminiConfigured() {
  return Boolean(String(process.env.GEMINI_API_KEY || "").trim());
}

function createServiceError(message, statusCode, code) {
  const error = new Error(message);
  error.statusCode = statusCode;
  if (code) error.code = code;
  return error;
}

function normalizeHistory(rawHistory) {
  let items = rawHistory;
  if (typeof rawHistory === "string") {
    try {
      items = JSON.parse(rawHistory);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(items)) return [];

  const cleaned = [];
  for (const entry of items.slice(-MAX_HISTORY_TURNS)) {
    if (!entry || typeof entry !== "object") continue;
    const rawRole = String(entry.role || "").toLowerCase();
    // Never accept client-supplied system instructions.
    const role = rawRole === "model" || rawRole === "assistant" ? "model" : rawRole === "user" ? "user" : "";
    if (!role) continue;
    const text = String(entry.text || "").trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!text) continue;
    cleaned.push({ role, parts: [{ text }] });
  }
  return cleaned;
}

function buildVillageSystemPrompt({ language = "en", villageContext = "", mode = "assistant" } = {}) {
  const preferredLanguage =
    language === "hi"
      ? "Reply primarily in clear, simple Hindi (Devanagari script) unless the user asks in English."
      : "Reply in the same language the user writes in (English, Hindi/Devanagari, or simple Hinglish). If unclear, reply in clear, simple English.";

  const modeInstruction =
    mode === "admin-draft"
      ? "You are drafting an administrator review response to a farmer's crop question. Mark uncertainties clearly, never auto-prescribe unverified chemicals, and keep the draft concise and respectful for an admin to review and edit before publishing."
      : "You are the official digital assistant for the Apna Khijarpur (अपना खिजरपुर) village portal — Khijarpur, Jhalawar (झालावाड़), Rajasthan, PIN 326036, situated along the Chavali River (चवाली नदी).";

  const trimmedContext = String(villageContext || "").trim().slice(0, MAX_CONTEXT_LENGTH);

  return [
    modeInstruction,
    preferredLanguage,
    "",
    "Strict accuracy & safety policy (MUST follow):",
    "- Known verified baseline facts: Village is Khijarpur (खिजरपुर), District Jhalawar (झालावाड़), State Rajasthan, PIN 326036, River: Chavali River (चवाली नदी). There is one village school (Classes 1 to 8). There is currently no agriculture shop inside Khijarpur itself. Official portals: PM-KISAN (pmkisan.gov.in), Crop Insurance / PMFBY (pmfby.gov.in), Mandi Prices / Agmarknet (agmarknet.gov.in), e-NAM (enam.gov.in), Soil Health Card (soilhealth.dac.gov.in), IMD Weather (mausam.imd.gov.in), Rajasthan E-Mitra (emitra.rajasthan.gov.in).",
    "- NEVER invent teacher names, phone numbers, personal contacts, shop names, shop addresses, opening timings, temple details, or historical claims that are not present in the verified portal data below.",
    "- If asked for specific village details missing from the verified data, politely say the information has not been added yet and guide the user to check with the village school/admin or official portals.",
    "- For farming or crop disease questions (especially from photos): state clearly that photo/text observations are preliminary and NOT a definitive diagnosis. NEVER guess pesticide/fungicide/insecticide brand names or chemical dosages. Focus on safe observation steps, cultural/preventive practices, and advise consulting a qualified agriculture officer or Krishi Vigyan Kendra (KVK) expert before any chemical application.",
    "- Keep responses concise, warm, well-structured (short paragraphs or bullet points), and easy to read on a mobile screen.",
    trimmedContext ? `\nVerified live portal data from MongoDB:\n${trimmedContext}` : "",
  ]
    .filter((line) => line !== undefined)
    .join("\n");
}

function extractGeminiText(payload) {
  const candidate = payload?.candidates?.[0];
  const parts = candidate?.content?.parts;
  if (Array.isArray(parts)) {
    const text = parts
      .map((part) => (typeof part?.text === "string" ? part.text : ""))
      .join("")
      .trim();
    if (text) return text;
  }
  const blockReason = payload?.promptFeedback?.blockReason || candidate?.finishReason;
  if (blockReason === "SAFETY" || blockReason === "RECITATION") {
    return "";
  }
  return "";
}

async function generateGeminiReply({
  message = "",
  history = [],
  image = null,
  language = "en",
  villageContext = "",
  mode = "assistant",
  fetchImpl = globalThis.fetch,
} = {}) {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    throw createServiceError(
      "Gemini AI is not configured yet. Please set GEMINI_API_KEY on the backend server.",
      503,
      "AI_NOT_CONFIGURED"
    );
  }

  if (typeof fetchImpl !== "function") {
    throw createServiceError("HTTP client is not available on this server.", 500, "FETCH_UNAVAILABLE");
  }

  const trimmedMessage = String(message || "").trim();
  if (!trimmedMessage && !image) {
    throw createServiceError("Please enter a question or attach a crop photograph.", 400, "EMPTY_PROMPT");
  }
  if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
    throw createServiceError(
      `Your message is too long. Please keep it under ${MAX_MESSAGE_LENGTH} characters.`,
      400,
      "PROMPT_TOO_LONG"
    );
  }

  const userParts = [];
  if (trimmedMessage) {
    userParts.push({ text: trimmedMessage });
  } else {
    userParts.push({
      text:
        language === "hi"
          ? "कृपया इस फसल की फोटो देखकर संभावित लक्षण और सुरक्षित अगले कदम बताएं। किसी कीटनाशक का नाम या मात्रा न सुझाएं।"
          : "Please review this crop photograph and share preliminary observations and safe next steps without guessing pesticide names or doses.",
    });
  }

  if (image) {
    if (!ALLOWED_IMAGE_TYPES.has(image.mimetype) || !Buffer.isBuffer(image.buffer)) {
      throw createServiceError("Only JPG, PNG, and WEBP photographs are supported.", 400, "INVALID_IMAGE");
    }
    userParts.push({
      inlineData: {
        mimeType: image.mimetype,
        data: image.buffer.toString("base64"),
      },
    });
  }

  const model = getGeminiModel();
  const endpoint = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`;
  const contents = [
    ...normalizeHistory(history),
    { role: "user", parts: userParts },
  ];

  const requestBody = {
    systemInstruction: {
      parts: [{ text: buildVillageSystemPrompt({ language, villageContext, mode }) }],
    },
    contents,
    generationConfig: {
      temperature: mode === "admin-draft" ? 0.3 : 0.45,
      maxOutputTokens: mode === "admin-draft" ? 450 : 300,
    },
  };

  let response;
  try {
    response = await fetchImpl(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(requestBody),
      signal: typeof AbortSignal?.timeout === "function" ? AbortSignal.timeout(30000) : undefined,
    });
  } catch (error) {
    if (error?.name === "TimeoutError" || error?.name === "AbortError") {
      throw createServiceError("Gemini AI took too long to respond. Please try again.", 504, "AI_TIMEOUT");
    }
    throw createServiceError("Unable to reach Gemini AI right now. Please try again shortly.", 502, "AI_NETWORK_ERROR");
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 429) {
      throw createServiceError(
        "Gemini AI is receiving too many requests right now. Please wait a moment and try again.",
        429,
        "AI_RATE_LIMITED"
      );
    }
    throw createServiceError(
      payload?.error?.message
        ? "Gemini AI could not process this request. Check the configured model and API key."
        : "Gemini AI returned an unexpected error.",
      502,
      "AI_UPSTREAM_ERROR"
    );
  }

  const reply = extractGeminiText(payload);
  if (!reply) {
    throw createServiceError(
      language === "hi"
        ? "इस प्रश्न का सुरक्षित उत्तर तैयार नहीं हो सका। कृपया प्रश्न को दूसरे तरीके से लिखें।"
        : "A safe response could not be generated for this request. Please try rephrasing your question.",
      502,
      "AI_EMPTY_RESPONSE"
    );
  }

  return {
    reply,
    model,
    language: language === "hi" ? "hi" : "en",
  };
}

module.exports = {
  DEFAULT_GEMINI_MODEL,
  MAX_MESSAGE_LENGTH,
  getGeminiModel,
  isGeminiConfigured,
  normalizeHistory,
  buildVillageSystemPrompt,
  extractGeminiText,
  generateGeminiReply,
};
