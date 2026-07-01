import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data', 'tables');

// PUT /api/data-tables/[id]/config - 保存字段配置
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { columnConfigs } = body;

    const metaFile = path.join(DATA_DIR, `${id}.meta.json`);
    
    if (!fs.existsSync(metaFile)) {
      return NextResponse.json(
        { success: false, error: 'Table not found' },
        { status: 404 }
      );
    }

    // 读取元数据
    const metaData = JSON.parse(fs.readFileSync(metaFile, 'utf-8'));
    
    // 更新字段配置
    metaData.columnConfigs = columnConfigs;
    
    // 保存元数据
    fs.writeFileSync(metaFile, JSON.stringify(metaData, null, 2));

    return NextResponse.json({ success: true, data: metaData });
  } catch (error) {
    console.error('Failed to save field config:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to save field config' },
      { status: 500 }
    );
  }
}
