import { NextRequest, NextResponse } from 'next/server';
import { readFile, writeFile, mkdir, readdir, unlink } from 'fs/promises';
import { existsSync } from 'fs';
import { join } from 'path';
import * as XLSX from 'xlsx';

// 数据存储目录
const DATA_DIR = join(process.cwd(), 'data', 'tables');

interface DataTable {
  id: string;
  name: string;
  fileName: string;
  columns: string[];
  rowCount: number;
  createdAt: string;
}

// 确保数据目录存在
async function ensureDataDir() {
  if (!existsSync(DATA_DIR)) {
    await mkdir(DATA_DIR, { recursive: true });
  }
}

// 获取所有数据表元信息
async function getAllTables(): Promise<DataTable[]> {
  await ensureDataDir();
  const files = await readdir(DATA_DIR);
  const metaFiles = files.filter(f => f.endsWith('.meta.json'));
  
  const tables: DataTable[] = [];
  for (const metaFile of metaFiles) {
    try {
      const meta = JSON.parse(await readFile(join(DATA_DIR, metaFile), 'utf-8'));
      tables.push(meta);
    } catch (e) {
      console.error('Failed to read table meta:', e);
    }
  }
  
  return tables.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

// GET /api/data-tables - 获取所有数据表
export async function GET() {
  try {
    const tables = await getAllTables();
    return NextResponse.json({ success: true, data: tables });
  } catch (error) {
    console.error('Failed to get tables:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get tables' },
      { status: 500 }
    );
  }
}

// DELETE /api/data-tables - 删除数据表（通过 query param）
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Table ID is required' },
        { status: 400 }
      );
    }
    
    await ensureDataDir();
    
    // 删除数据文件和元信息文件
    const dataFile = join(DATA_DIR, `${id}.json`);
    const metaFile = join(DATA_DIR, `${id}.meta.json`);
    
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
