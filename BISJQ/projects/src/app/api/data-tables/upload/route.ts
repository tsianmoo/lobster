import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { join } from 'path';
import * as XLSX from 'xlsx';

const DATA_DIR = join(process.cwd(), 'data', 'tables');

interface DataTable {
  id: string;
  name: string;
  fileName: string;
  columns: string[];
  rowCount: number;
  createdAt: string;
}

async function ensureDataDir() {
  if (!existsSync(DATA_DIR)) {
    await mkdir(DATA_DIR, { recursive: true });
  }
}

// POST /api/data-tables/upload - 上传 Excel 文件
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      );
    }
    
    // 验证文件类型
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv',
    ];
    
    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(xlsx|xls|csv)$/i)) {
      return NextResponse.json(
        { success: false, error: 'Only Excel files (.xlsx, .xls, .csv) are allowed' },
        { status: 400 }
      );
    }
    
    // 读取文件内容
    const buffer = Buffer.from(await file.arrayBuffer());
    
    // 解析 Excel
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    
    // 转换为 JSON
    const data = XLSX.utils.sheet_to_json(sheet);
    
    if (data.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Excel file is empty' },
        { status: 400 }
      );
    }
    
    // 提取列名
    const columns = Object.keys(data[0] as Record<string, any>);
    
    // 生成唯一 ID
    const id = `table_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // 创建元信息
    const tableMeta: DataTable = {
      id,
      name: file.name.replace(/\.(xlsx|xls|csv)$/i, ''),
      fileName: file.name,
      columns,
      rowCount: data.length,
      createdAt: new Date().toISOString(),
    };
    
    await ensureDataDir();
    
    // 保存数据文件和元信息
    await writeFile(
      join(DATA_DIR, `${id}.json`),
      JSON.stringify(data, null, 2)
    );
    await writeFile(
      join(DATA_DIR, `${id}.meta.json`),
      JSON.stringify(tableMeta, null, 2)
    );
    
    return NextResponse.json({ success: true, data: tableMeta });
  } catch (error) {
    console.error('Upload failed:', error);
    return NextResponse.json(
      { success: false, error: 'Upload failed' },
      { status: 500 }
    );
  }
}
