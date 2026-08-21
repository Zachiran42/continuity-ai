import { GoogleGenAI } from '@google/genai';

const project = process.env.GOOGLE_CLOUD_PROJECT || '';
const location = process.env.GOOGLE_CLOUD_LOCATION || 'global';

export function getGenAIClient(): GoogleGenAI | null {
  if (!project) return null;

  try {
    return new GoogleGenAI({
      vertexai: true,
      project,
      location,
    });
  } catch (err) {
    console.warn('Failed to initialize Vertex AI Gemini client:', err);
    return null;
  }
}

/**
 * Call Gemini Multimodal through Vertex AI with JSON output.
 */
export async function callGeminiMultimodalJson<T>(
  prompt: string,
  imageMimeType?: string,
  base64Data?: string,
  modelName: string = 'gemini-3.6-flash'
): Promise<{ data: T | null; raw: string; error?: string }> {
  if (!project) {
    return {
      data: null,
      raw: '',
      error: 'GOOGLE_CLOUD_PROJECT is not configured.',
    };
  }

  const systemInstruction = `
You are an expert film continuity supervisor AI assistant.
Always return VALID JSON conforming to the requested schema.
If an observation is uncertain or partially visible, assign a confidence score (0.0 to 1.0) and use "unknown" or "unclear" instead of guessing or hallucinating.
Do NOT include markdown formatting outside the JSON.
`.trim();

  try {
    const ai = getGenAIClient();

    if (!ai) {
      return {
        data: null,
        raw: '',
        error: 'Vertex AI client could not be initialized.',
      };
    }

    const contents: any[] = [
      {
        text: `${systemInstruction}\n\n${prompt}`,
      },
    ];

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
      contents,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const rawText = response.text || '';
    const parsed = parseJsonSafely<T>(rawText);

    if (!parsed) {
      return {
        data: null,
        raw: rawText,
        error: 'Failed to parse JSON response from Vertex AI.',
      };
    }

    return {
      data: parsed,
      raw: rawText,
    };
  } catch (error: any) {
    console.error('Vertex AI Gemini call failed:', error);

    return {
      data: null,
      raw: '',
      error: error?.message || 'Vertex AI request failed.',
    };
  }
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