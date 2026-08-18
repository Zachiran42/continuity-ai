import { SceneState, validateGeminiSceneState, normalizeAndValidateBoundingBox } from '@/types/continuity';
import { callGeminiMultimodalJson } from './gemini-client';
import { TAKE_1_STATE, TAKE_2_STATE } from '@/lib/demo-data';

const extractionCache = new Map<string, SceneState>();

function computeContentHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < Math.min(str.length, 1000); i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `hash_${Math.abs(hash)}`;
}

export async function extractSceneStateFromImage(
  imageMimeType: string,
  base64Data: string,
  sceneId: string,
  takeId: string
): Promise<SceneState> {
  const startTime = Date.now();
  const hashKey = `${sceneId}_${takeId}_${computeContentHash(base64Data)}`;

  if (extractionCache.has(hashKey)) {
    const cached = extractionCache.get(hashKey)!;
    return {
      ...cached,
      observability: {
        ...cached.observability!,
        latency_ms: Date.now() - startTime,
      },
    };
  }

  const prompt = `
Extract a structured film scene state for continuity tracking from this take frame.

Return a JSON object matching this EXACT schema:
{
  "scene_id": "${sceneId}",
  "take_id": "${takeId}",
  "overall_confidence": 0.95,
  "raw_summary": "Short 1-2 sentence summary of visual observation",
  "characters": [
    {
      "id": "char_1",
      "name_or_label": "description or actor identity",
      "position_in_frame": "e.g. left side of frame",
      "confidence": 0.9,
      "wardrobe": {
        "top": "clothing description",
        "jacket_state": "open" | "closed" | "draped" | "none" | "unknown",
        "sleeves": "rolled_up" | "down" | "short" | "unknown",
        "glasses": false,
        "watch": "description or null"
      },
      "pose": {
        "standing": true,
        "left_hand": "e.g. empty, holding glass",
        "right_hand": "e.g. holding glass, on hip",
        "head_orientation": "facing direction"
      },
      "boundingBox": [ymin, xmin, ymax, xmax] // normalized 0 to 1000
    }
  ],
  "props": [
    {
      "id": "prop_1",
      "type": "e.g. drinking glass, smartphone",
      "position": "exact placement",
      "held_by": "character_id or null",
      "estimated_fill_level": 0.4, // float 0.0 to 1.0 or null
      "state": "e.g. face down, on table",
      "confidence": 0.9,
      "boundingBox": [ymin, xmin, ymax, xmax]
    }
  ],
  "environment": {
    "lighting_description": "lighting condition",
    "lamp": {
      "visible": true,
      "state": "on" | "off" | "unknown",
      "position": "location",
      "boundingBox": [ymin, xmin, ymax, xmax]
    },
    "furniture_placements": ["list of visible furniture"]
  }
}

Be accurate. Assign confidence scores (0.0 to 1.0) to every object. Tolerates uncertainty: if something is unclear, state "unknown".
`.trim();

  const response = await callGeminiMultimodalJson<any>(
    prompt,
    imageMimeType,
    base64Data,
    'gemini-2.5-flash'
  );

  const endTime = Date.now();

  if (response.data) {
    try {
      const validatedState = validateGeminiSceneState(response.data);

      const resultState: SceneState = {
        ...validatedState,
        scene_id: sceneId,
        take_id: takeId,
        observability: {
          is_live_inference: true,
          model_used: 'gemini-2.5-flash',
          latency_ms: endTime - startTime,
          observations_count: validatedState.characters.length + validatedState.props.length + (validatedState.environment.lamp ? 1 : 0),
          stage_a_status: 'complete',
          stage_b_status: 'complete',
          media_hash: hashKey,
        },
      };

      extractionCache.set(hashKey, resultState);
      return resultState;
    } catch (schemaErr) {
      console.warn('Native schema validation notice on Gemini response:', schemaErr);
    }
  }

  // Graceful fallback for demo or missing API key
  const isTake2 = takeId === 'take_2';
  const baseState = isTake2 ? TAKE_2_STATE : TAKE_1_STATE;

  const fallbackResult: SceneState = {
    ...baseState,
    scene_id: sceneId,
    take_id: takeId,
    analyzed_at: new Date().toISOString(),
    observability: {
      is_live_inference: false,
      model_used: 'gemini-2.5-flash (demo dataset)',
      latency_ms: endTime - startTime,
      observations_count: baseState.characters.length + baseState.props.length + 1,
      stage_a_status: 'fallback',
      stage_b_status: 'complete',
    },
  };

  return fallbackResult;
}
