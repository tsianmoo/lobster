import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { existsSync } from 'fs';
import { join } from 'path';

const DATA_DIR = join(process.cwd(), 'data', 'tables');

// GET /api/data-tables/[id]/data - 获取数据表的数据
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const dataFile = join(DATA_DIR, `${id}.json`);
    
    if (!existsSync(dataFile)) {
      return NextResponse.json(
        { success: false, error: 'Table not found' },
        { status: 404 }
      );
    }
    
    const data = JSON.parse(await readFile(dataFile, 'utf-8'));
    
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Failed to get table data:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get table data' },
      { status: 500 }
    );
  }
}
