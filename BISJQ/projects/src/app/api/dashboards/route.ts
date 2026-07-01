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

function ensureDataDir() {
  const dataDir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
  }
}

function readDashboards(): Dashboard[] {
  ensureDataDir();
  const data = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(data);
}

function writeDashboards(dashboards: Dashboard[]) {
  ensureDataDir();
  fs.writeFileSync(DATA_FILE, JSON.stringify(dashboards, null, 2));
}

export async function GET() {
  const dashboards = readDashboards();
  return NextResponse.json({ success: true, data: dashboards });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { name, description } = body;

  const dashboards = readDashboards();
  const now = new Date().toISOString();
  const newDashboard: Dashboard = {
    id: `dashboard_${Date.now()}`,
    name: name || '未命名大屏',
    description: description || '',
    thumbnail: '',
    createdAt: now,
    updatedAt: now,
    pageConfig: {
      width: 1920,
      height: 1080,
      backgroundColor: '#ffffff',
      backgroundMode: 'stretch',
      backgroundOpacity: 1,
      backgroundImage: '',
      backgroundImageOpacity: 1,
      showGrid: true,
      gridSize: 10,
      gridColor: '#d0d0d0',
      gridOpacity: 0.1,
      gridLineStyle: 'dashed',
      gridLineWidth: 1,
    },
    components: [],
  };

  dashboards.push(newDashboard);
  writeDashboards(dashboards);

  return NextResponse.json({ success: true, data: newDashboard });
}
