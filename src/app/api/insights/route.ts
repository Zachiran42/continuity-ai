import { NextResponse } from 'next/server';
import { getProductionInsights } from '@/lib/db/clickhouse';

export async function GET() {
  try {
    const insights = await getProductionInsights();
    return NextResponse.json({ success: true, insights });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error?.message || 'Failed to fetch insights' }, { status: 500 });
  }
}
