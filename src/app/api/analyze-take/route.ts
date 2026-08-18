import { NextRequest, NextResponse } from 'next/server';
import { extractSceneStateFromImage } from '@/lib/ai/extraction-agent';
import { logObservationToClickHouse } from '@/lib/db/clickhouse';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { imageMimeType, base64Data, sceneId, takeId } = body;

    const sceneState = await extractSceneStateFromImage(
      imageMimeType || 'image/jpeg',
      base64Data || '',
      sceneId || 'scene_12',
      takeId || 'take_custom'
    );

    // Asynchronously log observations to ClickHouse
    logObservationToClickHouse(sceneState).catch(console.warn);

    return NextResponse.json({ success: true, state: sceneState });
  } catch (error: any) {
    console.error('Error in analyze-take route:', error);
    return NextResponse.json({ success: false, error: error?.message || 'Failed to analyze take' }, { status: 500 });
  }
}
