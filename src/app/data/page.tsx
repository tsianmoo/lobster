'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Trash2, Eye, RefreshCw, Database, Settings } from 'lucide-react';
import { Sidebar } from '@/components/home/Sidebar';

type FieldType = 'text' | 'number' | 'date' | 'boolean';

interface ColumnConfig {
  name: string;
  type: FieldType;
  visible: boolean;
}

interface DataTable {
  id: string;
  name: string;
  fileName: string;
  columns: string[];
  columnConfigs?: ColumnConfig[];
  rowCount: number;
  createdAt: string;
}

export default function DataTablesPage() {
  const router = useRouter();
  const [tables, setTables] = useState<DataTable[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedTable, setSelectedTable] = useState<DataTable | null>(null);
  const [tableData, setTableData] = useState<Array<Record<string, any>>>([]);
  const [showFieldConfig, setShowFieldConfig] = useState(false);
  const [columnConfigs, setColumnConfigs] = useState<ColumnConfig[]>([]);
  const [savingConfig, setSavingConfig] = useState(false);

  const fetchTables = async () => {
    try {
      const res = await fetch('/api/data-tables');
      const data = await res.json();
      if (data.success) {
        setTables(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch tables:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/data-tables/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        await fetchTables();
        alert('上传成功！');
      } else {
        alert('上传失败：' + (data.error || '未知错误'));
      }
    } catch (err) {
      console.error('Upload failed:', err);
      alert('上传失败');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个数据表吗？')) return;
    try {
      const res = await fetch(`/api/data-tables/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setTables((prev) => prev.filter((t) => t.id !== id));
        if (selectedTable?.id === id) {
          setSelectedTable(null);
          setTableData([]);
        }
      }
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const handlePreview = async (table: DataTable) => {
    setSelectedTable(table);
    try {
      const res = await fetch(`/api/data-tables/${table.id}/data`);
      const data = await res.json();
      if (data.success) {
        setTableData(data.data.slice(0, 100)); // 预览前100行
        // 加载字段配置
        if (table.columnConfigs) {
          setColumnConfigs(table.columnConfigs);
        } else {
          // 如果没有配置，默认所有字段都是文本类型且可见
          setColumnConfigs(
            table.columns.map(col => ({
              name: col,
              type: 'text' as FieldType,
              visible: true
            }))
          );
        }
      }
    } catch (err) {
      console.error('Failed to fetch table data:', err);
    }
  };

  const handleOpenFieldConfig = () => {
    if (selectedTable) {
      setShowFieldConfig(true);
    }
  };

  const handleUpdateColumnType = (columnName: string, newType: FieldType) => {
    setColumnConfigs(prev =>
      prev.map(col =>
        col.name === columnName ? { ...col, type: newType } : col
      )
    );
  };

  const handleToggleColumnVisibility = (columnName: string) => {
    setColumnConfigs(prev =>
      prev.map(col =>
        col.name === columnName ? { ...col, visible: !col.visible } : col
      )
    );
  };

  const handleSaveFieldConfig = async () => {
    if (!selectedTable) return;
    
    setSavingConfig(true);
    try {
      const res = await fetch(`/api/data-tables/${selectedTable.id}/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ columnConfigs })
      });
      
      const data = await res.json();
      if (data.success) {
        // 更新本地状态
        setSelectedTable(prev => prev ? { ...prev, columnConfigs } : null);
        setShowFieldConfig(false);
        alert('字段配置已保存');
      } else {
        alert('保存失败：' + (data.error || '未知错误'));
      }
    } catch (err) {
      console.error('Failed to save field config:', err);
      alert('保存失败');
    } finally {
      setSavingConfig(false);
    }
  };

  // 获取可见的列
  const getVisibleColumns = () => {
    if (!selectedTable) return [];
    return columnConfigs.filter(col => col.visible).map(col => col.name);
  };

  return (
    <div className="h-screen flex bg-[#f0f2f5]">
      <Sidebar activeItem="data-tables" onItemClick={() => {}} />

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 border-b border-gray-200 flex items-center justify-between px-6 bg-white">
          <div className="flex items-center gap-3">
            <Database className="w-5 h-5 text-gray-600" />
            <h1 className="text-base font-medium text-gray-800">数据管理</h1>
            <span className="text-xs text-gray-500">共 {tables.length} 个数据表</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchTables}
              className="h-8 px-3 flex items-center gap-1.5 text-xs text-gray-600 hover:text-gray-800 bg-white border border-gray-200 rounded-md hover:border-gray-300 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              刷新
            </button>

            <label className="h-8 px-3 flex items-center gap-1.5 text-xs text-white bg-blue-600 hover:bg-blue-500 rounded-md transition-colors cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              上传Excel
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          {/* 左侧数据表列表 */}
          <div className="w-80 border-r border-gray-200 bg-white overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-sm text-gray-500">加载中...</div>
              </div>
            ) : tables.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 px-4">
                <Database className="w-12 h-12 text-gray-300 mb-3" />
                <div className="text-sm text-gray-500 mb-2">还没有数据表</div>
                <div className="text-xs text-gray-400 text-center">
                  点击"上传Excel"按钮上传数据文件
                </div>
              </div>
            ) : (
              <div className="p-3 space-y-2">
                {tables.map((table) => (
                  <div
                    key={table.id}
                    className={`p-3 border rounded-md cursor-pointer transition-colors ${
                      selectedTable?.id === table.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-800 truncate">
                          {table.name}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                          {table.fileName}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                      <span>{table.columns.length} 列</span>
                      <span>{table.rowCount} 行</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handlePreview(table)}
                        className="flex-1 h-7 flex items-center justify-center gap-1 text-xs text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded transition-colors"
                      >
                        <Eye className="w-3 h-3" />
                        预览
                      </button>
                      <button
                        onClick={() => handleDelete(table.id)}
                        className="h-7 px-2 flex items-center justify-center gap-1 text-xs text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 右侧数据预览 */}
          <div className="flex-1 bg-white overflow-hidden flex flex-col">
            {selectedTable ? (
              <>
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-medium text-gray-800 mb-1">
                      {selectedTable.name}
                    </h2>
                    <div className="text-xs text-gray-500">
                      {selectedTable.columns.length} 列 · {selectedTable.rowCount} 行
                      {tableData.length < selectedTable.rowCount && (
                        <span> · 显示前 {tableData.length} 行</span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={handleOpenFieldConfig}
                    className="h-8 px-3 flex items-center gap-1.5 text-xs text-gray-600 hover:text-gray-800 bg-white border border-gray-200 rounded-md hover:border-gray-300 transition-colors"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    字段配置
                  </button>
                </div>
                <div className="flex-1 overflow-auto">
                  {tableData.length > 0 ? (
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 sticky top-0">
                        <tr>
                          {getVisibleColumns().map((col) => (
                            <th
                              key={col}
                              className="px-4 py-2 text-left text-xs font-medium text-gray-600 border-b border-gray-200"
                            >
                              {col}
                              <span className="ml-2 text-[10px] text-gray-400">
                                ({columnConfigs.find(c => c.name === col)?.type || 'text'})
                              </span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {tableData.map((row, idx) => (
                          <tr key={idx} className="hover:bg-gray-50">
                            {getVisibleColumns().map((col) => (
                              <td
                                key={col}
                                className="px-4 py-2 text-xs text-gray-700 border-b border-gray-100"
                              >
                                {String(row[col] ?? '')}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="flex items-center justify-center h-64">
                      <div className="text-sm text-gray-500">加载中...</div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <Database className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <div className="text-sm text-gray-500">选择一个数据表查看</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* 字段配置弹窗 */}
      {showFieldConfig && selectedTable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-[600px] max-h-[80vh] bg-white border border-gray-200 rounded-lg shadow-xl flex flex-col">
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-sm font-medium text-gray-800">字段配置</h2>
              <button
                onClick={() => setShowFieldConfig(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <div className="space-y-3">
                {columnConfigs.map((col) => (
                  <div
                    key={col.name}
                    className="flex items-center gap-3 p-3 border border-gray-200 rounded-md"
                  >
                    {/* 字段名称 */}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-800 truncate">
                        {col.name}
                      </div>
                    </div>

                    {/* 字段类型选择 */}
                    <select
                      value={col.type}
                      onChange={(e) => handleUpdateColumnType(col.name, e.target.value as FieldType)}
                      className="h-8 px-3 text-xs bg-white border border-gray-200 rounded-md text-gray-800 focus:outline-none focus:border-blue-500 transition-colors"
                    >
                      <option value="text">文本</option>
                      <option value="number">数值</option>
                      <option value="date">日期</option>
                      <option value="boolean">布尔</option>
                    </select>

                    {/* 显示/隐藏开关 */}
                    <button
                      onClick={() => handleToggleColumnVisibility(col.name)}
                      className={`h-8 px-3 text-xs rounded-md transition-colors ${
                        col.visible
                          ? 'text-blue-600 bg-blue-50 hover:bg-blue-100'
                          : 'text-gray-500 bg-gray-100 hover:bg-gray-200'
                      }`}
                    >
                      {col.visible ? '显示' : '隐藏'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-5 py-3 border-t border-gray-200 flex justify-end gap-2">
              <button
                onClick={() => setShowFieldConfig(false)}
                className="h-8 px-3 text-xs text-gray-600 hover:text-gray-800 bg-transparent border border-gray-200 rounded-md hover:border-gray-300 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSaveFieldConfig}
                disabled={savingConfig}
                className="h-8 px-3 text-xs text-white bg-blue-600 hover:bg-blue-500 rounded-md transition-colors disabled:opacity-50"
              >
                {savingConfig ? '保存中...' : '保存配置'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
