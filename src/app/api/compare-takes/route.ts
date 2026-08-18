import { NextRequest, NextResponse } from 'next/server';
import { compareTakeStates } from '@/lib/ai/comparison-agent';
import { extractScriptExpectations } from '@/lib/ai/script-agent';
import { logContinuityIssueToClickHouse } from '@/lib/db/clickhouse';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { takeAState, takeBState, screenplayText, sceneId } = body;

    let expectations: any[] = [];
    if (screenplayText) {
      expectations = await extractScriptExpectations(sceneId || 'scene_12', screenplayText);
    }

    const result = await compareTakeStates(takeAState, takeBState, expectations);

    // Asynchronously log issues to ClickHouse
    for (const issue of result.issues) {
      logContinuityIssueToClickHouse(issue, sceneId || 'scene_12').catch(console.warn);
    }

    return NextResponse.json({ success: true, comparison: result });
  } catch (error: any) {
    console.error('Error in compare-takes route:', error);
    return NextResponse.json({ success: false, error: error?.message || 'Failed to compare takes' }, { status: 500 });
  }
}
