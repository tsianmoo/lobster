import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'dashboards.json');

interface Dashboard {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  createdAt: string;
  updatedAt: string;
  pageConfig: Record<string, unknown>;
  components: unknown[];
}

function readDashboards(): Dashboard[] {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  const data = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(data);
}

function writeDashboards(dashboards: Dashboard[]) {
  const dataDir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(dashboards, null, 2));
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const dashboards = readDashboards();
  const dashboard = dashboards.find((d) => d.id === id);

  if (!dashboard) {
    return NextResponse.json({ success: false, error: '大屏不存在' }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: dashboard });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();
  
  try {
    const { id } = await params;
    const body = await request.json();
    
    console.log(`[API PUT] Start saving dashboard ${id}, body size: ${JSON.stringify(body).length} bytes`);
    
    const dashboards = readDashboards();
    const index = dashboards.findIndex((d) => d.id === id);

    if (index === -1) {
      console.error(`[API PUT] Dashboard ${id} not found`);
      return NextResponse.json({ success: false, error: '大屏不存在' }, { status: 404 });
    }

    dashboards[index] = {
      ...dashboards[index],
      ...body,
      updatedAt: new Date().toISOString(),
    };
    
    console.log(`[API PUT] Writing to file...`);
    writeDashboards(dashboards);
    
    const duration = Date.now() - startTime;
    console.log(`[API PUT] Completed in ${duration}ms`);

    return NextResponse.json({ success: true, data: dashboards[index] });
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`[API PUT] Error after ${duration}ms:`, error);
    return NextResponse.json(
      { success: false, error: '保存失败: ' + (error instanceof Error ? error.message : '未知错误') },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const dashboards = readDashboards();
  const filtered = dashboards.filter((d) => d.id !== id);

  if (filtered.length === dashboards.length) {
    return NextResponse.json({ success: false, error: '大屏不存在' }, { status: 404 });
  }

  writeDashboards(filtered);
  return NextResponse.json({ success: true });
}
