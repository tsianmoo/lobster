import { NextRequest, NextResponse } from 'next/server';
import { unlink } from 'fs/promises';
import { existsSync } from 'fs';
import { join } from 'path';

const DATA_DIR = join(process.cwd(), 'data', 'tables');

// DELETE /api/data-tables/[id] - 删除数据表
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const dataFile = join(DATA_DIR, `${id}.json`);
    const metaFile = join(DATA_DIR, `${id}.meta.json`);
    
    if (!existsSync(dataFile)) {
      return NextResponse.json(
        { success: false, error: 'Table not found' },
        { status: 404 }
      );
    }
    
    if (existsSync(dataFile)) {
      await unlink(dataFile);
    }
    if (existsSync(metaFile)) {
      await unlink(metaFile);
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete table:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete table' },
      { status: 500 }
    );
  }
}
