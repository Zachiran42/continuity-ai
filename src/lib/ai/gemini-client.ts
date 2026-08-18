import { GoogleGenAI } from '@google/genai';
import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';

export function getGenAIClient(): GoogleGenAI | null {
  if (!apiKey) return null;
  try {
    return new GoogleGenAI({ apiKey });
  } catch (err) {
    console.warn('Failed to initialize @google/genai client:', err);
    return null;
  }
}

export function getGenerativeAIClient(): GoogleGenerativeAI | null {
  if (!apiKey) return null;
  try {
    return new GoogleGenerativeAI(apiKey);
  } catch (err) {
    console.warn('Failed to initialize @google/generative-ai fallback:', err);
    return null;
  }
}

/**
 * Call Gemini Multimodal with JSON Schema enforcement and retries.
 */
export async function callGeminiMultimodalJson<T>(
  prompt: string,
  imageMimeType?: string,
  base64Data?: string,
  modelName: string = 'gemini-3.6-flash'
): Promise<{ data: T | null; raw: string; error?: string }> {
  if (!apiKey) {
    return { data: null, raw: '', error: 'GEMINI_API_KEY is not configured.' };
  }

  const systemInstruction = `
You are an expert film continuity supervisor AI assistant.
Always return VALID JSON conforming to the requested schema.
If an observation is uncertain or partially visible, assign a confidence score (0.0 to 1.0) and use "unknown" or "unclear" instead of guessing or hallucinating.
Do NOT include markdown formatting outside the JSON code block.
`.trim();

  // Try official GoogleGenAI SDK first
  try {
    const ai = getGenAIClient();
    if (ai) {
      const contents: any[] = [{ text: `${systemInstruction}\n\n${prompt}` }];
      if (imageMimeType && base64Data) {
        contents.push({
          inlineData: {
            mimeType: imageMimeType,
            data: base64Data,
          },
        });
      }

      const response = await ai.models.generateContent({
        model: modelName,
        contents: contents,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const rawText = response.text || '';
      const parsed = parseJsonSafely<T>(rawText);
      if (parsed) {
        return { data: parsed, raw: rawText };
      }
    }
  } catch (genAiError) {
    console.warn('Primary @google/genai API call warning:', genAiError);
  }

  // Fallback to GoogleGenerativeAI SDK
  try {
    const legacyAi = getGenerativeAIClient();
    if (legacyAi) {
      const model = legacyAi.getGenerativeModel({
        model: modelName.includes('2.5') ? 'gemini-1.5-flash' : modelName,
        generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
      });

      const parts: any[] = [{ text: `${systemInstruction}\n\n${prompt}` }];
      if (imageMimeType && base64Data) {
        parts.push({
          inlineData: {
            mimeType: imageMimeType,
            data: base64Data,
          },
        });
      }

      const result = await model.generateContent(parts);
      const rawText = result.response.text();
      const parsed = parseJsonSafely<T>(rawText);
      return { data: parsed, raw: rawText, error: parsed ? undefined : 'Failed to parse JSON response' };
    }
  } catch (fallbackError: any) {
    console.error('Gemini fallback API call failed:', fallbackError);
    return { data: null, raw: '', error: fallbackError?.message || 'API call failed' };
  }

  return { data: null, raw: '', error: 'No active Gemini client available' };
}

function parseJsonSafely<T>(text: string): T | null {
  try {
    const cleaned = text
      .replace(/```json/gi, '')
      .replace(/```/g, '')
      .trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}
