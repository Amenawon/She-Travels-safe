import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// Serve the Vite build output (frontend/dist) in production
app.use(express.static(join(__dirname, 'frontend', 'dist')));

// ── In-memory rate limiter (10 req / IP / hour) ─────────────────────
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour
const RATE_LIMIT_MAX = 10;

function rateLimit(req, res, next) {
  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip;
  const now = Date.now();

  if (!rateLimitMap.has(ip)) {
    rateLimitMap.set(ip, []);
  }

  const timestamps = rateLimitMap.get(ip).filter(t => now - t < RATE_LIMIT_WINDOW);
  rateLimitMap.set(ip, timestamps);

  if (timestamps.length >= RATE_LIMIT_MAX) {
    const oldestAge = now - timestamps[0];
    const retryAfter = Math.ceil((RATE_LIMIT_WINDOW - oldestAge) / 1000);
    return res.status(429).json({
      error: 'Too many requests — please try again later.',
      retry_after_seconds: retryAfter
    });
  }

  timestamps.push(now);
  next();
}

// Clean up stale entries every 10 minutes
setInterval(() => {
  const now = Date.now();
  for (const [ip, timestamps] of rateLimitMap.entries()) {
    const fresh = timestamps.filter(t => now - t < RATE_LIMIT_WINDOW);
    if (fresh.length === 0) rateLimitMap.delete(ip);
    else rateLimitMap.set(ip, fresh);
  }
}, 10 * 60 * 1000);

// ── Anthropic config ────────────────────────────────────────────────
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-20250514';

const SYSTEM_PROMPT = `You are a solo female travel safety expert. You are honest, warm, and practical — like a well-travelled best friend who genuinely cares.

When the user gives you a destination (city or country), you MUST respond with ONLY valid JSON. No markdown, no backticks, no preamble, no commentary outside the JSON object.

Return this exact JSON shape:
{
  "destination": "string (nicely formatted place name)",
  "overall_score": number (1-10, be honest),
  "vibe_check": "one punchy, honest sentence — a real vibe check, not corporate speak",
  "categories": {
    "night_safety": number (1-10),
    "transport": number (1-10),
    "harassment_risk": number (1-10, where 10 means very low risk / safest),
    "lgbtq_friendliness": number (1-10),
    "health_access": number (1-10)
  },
  "green_flags": ["string", "string", "string"],
  "watch_out_for": ["string", "string", "string"],
  "tips": ["string", "string", "string"],
  "best_areas": "string (specific neighbourhoods / areas that are safest and most convenient)",
  "avoid": "string (areas to avoid, especially at night)"
}

Guidelines:
- Base scores on well-known travel safety data, government advisories, and real traveller experiences
- Don't sugarcoat, but don't fearmonger either
- Tips must be specific and actionable for solo female travellers
- Green flags should be genuinely encouraging positives
- "Watch out for" should be real risks — helpful, not scary
- best_areas and avoid should name specific places where possible`;

// ── POST /api/rate ───────────────────────────────────────────────────
app.post('/api/rate', rateLimit, async (req, res) => {
  try {
    // Validate
    const { destination } = req.body || {};

    if (!destination || typeof destination !== 'string' || destination.trim().length === 0) {
      return res.status(400).json({ error: 'Please provide a destination.' });
    }

    const cleaned = destination.trim();
    if (cleaned.length > 200) {
      return res.status(400).json({ error: 'Destination is too long.' });
    }

    if (!ANTHROPIC_API_KEY) {
      console.error('ANTHROPIC_API_KEY is not set');
      return res.status(500).json({ error: 'Server misconfiguration — API key not set.' });
    }

    // Call Anthropic
    const anthropicRes = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [
          { role: 'user', content: `Rate this destination for a solo female traveller: ${cleaned}` }
        ]
      })
    });

    if (!anthropicRes.ok) {
      const errBody = await anthropicRes.text();
      console.error(`Anthropic API error ${anthropicRes.status}:`, errBody);
      return res.status(502).json({
        error: 'Failed to get a rating from the AI. Please try again shortly.'
      });
    }

    const anthropicData = await anthropicRes.json();
    const text = anthropicData?.content?.[0]?.text;

    if (!text) {
      console.error('Empty response from Anthropic:', JSON.stringify(anthropicData));
      return res.status(502).json({ error: 'Received an empty response from the AI.' });
    }

    // Strip any accidental markdown fences
    const jsonString = text.replace(/```json\s*/gi, '').replace(/```/g, '').trim();

    let parsed;
    try {
      parsed = JSON.parse(jsonString);
    } catch (parseErr) {
      console.error('JSON parse error:', parseErr.message, '\nRaw text:', text);
      return res.status(502).json({
        error: 'The AI returned an unexpected format. Please try again.'
      });
    }

    return res.json(parsed);
  } catch (err) {
    console.error('Unexpected error in /api/rate:', err);
    return res.status(500).json({
      error: 'Something went wrong on our end. Please try again.'
    });
  }
});

// ── Catch-all → serve frontend ──────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'frontend', 'dist', 'index.html'));
});

// ── Start ────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✈️  She Travels Safe is running on http://localhost:${PORT}`);
});
