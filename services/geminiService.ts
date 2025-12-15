import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY || '';

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 2000;

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Translates the provided text from Chinese to English using Gemini.
 * It attempts to preserve formatting.
 */
export const translateContent = async (text: string): Promise<string> => {
  if (!API_KEY) {
    throw new Error("API Key is missing. Please check your environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });

  let lastError: any;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `You are a professional translator. 
        Task: Translate the following text from Chinese to English. 
        Rules:
        1. Translate all Chinese characters to English.
        2. Keep English text, code snippets, numbers, and special symbols unchanged unless they require grammatical adjustment for the flow.
        3. Strictly preserve the original line breaks, indentation, and paragraph structure.
        4. Do not add any conversational filler or "Here is the translation" prefixes. Just output the result.

        Text to translate:
        ${text}`,
        config: {
          temperature: 0.3,
        }
      });

      if (!response.text) {
        throw new Error("Received empty response from AI.");
      }

      return response.text;
    } catch (error: any) {
      lastError = error;
      console.warn(`Translation attempt ${attempt + 1} failed:`, error.message);

      // Check if it's a quota/rate limit error (429) or a temporary server error (503)
      const isRetryable = 
        error.message?.includes('429') || 
        error.message?.toLowerCase().includes('quota') || 
        error.message?.includes('503') ||
        error.status === 429 ||
        error.status === 503;

      if (isRetryable && attempt < MAX_RETRIES) {
        // Exponential backoff: 2s, 4s, 8s
        const waitTime = BASE_DELAY_MS * Math.pow(2, attempt);
        console.log(`Waiting ${waitTime}ms before retry...`);
        await delay(waitTime);
        continue;
      }
      
      // If not retryable or max retries reached, break loop
      break;
    }
  }

  console.error("Final translation error:", lastError);
  throw new Error(lastError?.message || "Failed to translate text. potentially due to quota limits.");
};