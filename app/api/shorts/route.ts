import { NextResponse } from 'next/server';
import fixedShorts from '@/data/fixedShorts.json';

export async function GET() {
  return NextResponse.json({
    items: fixedShorts,
    source: 'fixed',
  });
}
