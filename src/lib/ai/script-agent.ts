import { ScreenplayExpectation } from '@/types/continuity';
import { callGeminiMultimodalJson } from './gemini-client';
import { DEMO_SCREENPLAY_EXPECTATIONS } from '@/lib/demo-data';

export async function extractScriptExpectations(
  sceneId: string,
  screenplayText: string
): Promise<ScreenplayExpectation[]> {
  if (!screenplayText || screenplayText.trim().length < 10) {
    return [];
  }

  const prompt = `
You are a film script supervisor. Analyze this screenplay excerpt and identify ALL expected physical continuity changes or transitions during the scene.
For example:
- Character drinks liquid -> glass fill level decreases
- Character buttons jacket -> jacket state changes open to closed
- Character turns off lamp -> lamp state changes on to off

Screenplay Text:
"""
${screenplayText}
"""

Return a JSON array of expected transitions in this EXACT schema:
[
  {
    "id": "exp_1",
    "scene_id": "${sceneId}",
    "character": "Character Name",
    "action_summary": "Action description from screenplay",
    "prop_affected": "prop name",
    "expected_transition": "expected visual transition description"
  }
]
`.trim();

  const response = await callGeminiMultimodalJson<ScreenplayExpectation[]>(
    prompt,
    undefined,
    undefined,
    'gemini-3.6-flash'
  );

  if (response.data && Array.isArray(response.data) && response.data.length > 0) {
    return response.data;
  }

  return DEMO_SCREENPLAY_EXPECTATIONS;
}
