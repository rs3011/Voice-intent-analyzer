// src/intentExtractor.js
// Handles all communication with the Anthropic API

const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_PROMPT = `You are an intent extraction engine for a voice assistant system.
Given a voice message transcript, extract structured intent from it.

Return ONLY a valid JSON object with these fields:
- "intent": the type of action. One of: "reminder", "alarm", "todo", "call", "message", "search", "weather", "navigation", "timer", "unknown"
- "message": the core task or subject as a clean short string (null if not applicable)
- "time": extracted time expression exactly as spoken (null if not mentioned)
- "date": extracted date expression exactly as spoken (null if not mentioned)
- "contact": name of person mentioned (null if not mentioned)
- "location": place mentioned (null if not mentioned)
- "confidence": your confidence in the extraction, one of: "high", "medium", "low"

Rules:
- Return ONLY the JSON object. No markdown fences, no explanation, no extra text.
- Keep "message" concise — strip filler words like "please", "can you", "I want to".
- If the intent is unclear, set intent to "unknown" and confidence to "low".`;

/**
 * Extract structured intent from a text transcript.
 * @param {string} transcript - The voice message text
 * @returns {Promise<Object>} - Parsed intent object
 */
async function extractIntent(transcript) {
  if (!transcript || typeof transcript !== 'string') {
    throw new Error('transcript must be a non-empty string');
  }

  const trimmed = transcript.trim();
  if (trimmed.length === 0) {
    throw new Error('transcript cannot be empty');
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: trimmed,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: 'application/json',
      temperature: 0.1
    }
  });

  const raw = response.text.trim();

  // Strip any accidental markdown fences just in case
  const cleaned = raw.replace(/^```(json)?\s*/i, '').replace(/```$/i, '').trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (parseError) {
    throw new Error(`Gemini returned invalid JSON: ${raw}`);
  }

  // Attach original transcript for reference
  parsed.transcript = trimmed;

  return parsed;
}

module.exports = { extractIntent };
