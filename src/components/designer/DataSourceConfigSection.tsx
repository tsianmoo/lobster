'use client';

import { useState, useEffect } from 'react';
import { Database, RefreshCw, AlertCircle, ChevronLeft, ChevronRight, Plus, GripVertical } from 'lucide-react';
import type { DesignerComponent, DataSourceConfig, TableDataSourceConfig, TableConfig, ComponentType } from '@/types/designer';

interface DataSourceConfigSectionProps {
  component: DesignerComponent;
  updateConfig: (id: string, config: any) => void;
}

interface DataTable {
  id: string;
  name: string;
  columns: string[];
  rowCount: number;
}

// 根据图表类型获取配置提示
function getConfigHints(componentType: ComponentType) {
  const hints: Record<string, { xAxisLabel: string; yAxisLabel: string; yAxisMultiple: boolean }> = {
    'bar-chart': { xAxisLabel: '横轴', yAxisLabel: '纵轴', yAxisMultiple: true },
    'line-chart': { xAxisLabel: '横轴', yAxisLabel: '纵轴', yAxisMultiple: true },
    'area-chart': { xAxisLabel: '横轴', yAxisLabel: '纵轴', yAxisMultiple: true },
    'radar-chart': { xAxisLabel: '维度（分类）', yAxisLabel: '指标（数值）', yAxisMultiple: true },
    'stacked-bar-chart': { xAxisLabel: '横轴', yAxisLabel: '纵轴', yAxisMultiple: true },
    'pie-chart': { xAxisLabel: '分类字段', yAxisLabel: '数值字段', yAxisMultiple: false },
    'donut-chart': { xAxisLabel: '分类字段', yAxisLabel: '数值字段', yAxisMultiple: false },
    'rose-chart': { xAxisLabel: '分类字段', yAxisLabel: '数值字段', yAxisMultiple: false },
  };
  return hints[componentType] || { xAxisLabel: '横轴', yAxisLabel: '纵轴', yAxisMultiple: true };
}

export function DataSourceConfigSection({ component, updateConfig }: DataSourceConfigSectionProps) {
  const [tables, setTables] = useState<DataTable[]>([]);
  const [loading, setLoading] = useState(false);
  
  const config = component.config as any;
  const dataSource: DataSourceConfig | undefined = config.dataSource;
  const tableConfig = dataSource?.tableConfig;
  const hints = getConfigHints(component.type);

  // 获取数据表列表
  useEffect(() => {
    const fetchTables = async () => {
      setLoading(true);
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
    fetchTables();
  }, []);

  const handleDataSourceTypeChange = (type: 'static' | 'table' | 'api') => {
    const newDataSource: DataSourceConfig = { type };
    updateConfig(component.id, { ...config, dataSource: newDataSource });
  };

  const handleTableSelect = (tableId: string) => {
    const table = tables.find(t => t.id === tableId);
    if (!table) return;

    const newTableConfig: TableDataSourceConfig = {
      tableId,
      xAxisField: table.columns[0] || '',
      yAxisFields: table.columns.slice(1),
    };

    const newDataSource: DataSourceConfig = {
      type: 'table',
      tableConfig: newTableConfig,
    };

    updateConfig(component.id, { ...config, dataSource: newDataSource });
  };

  const handleXAxisFieldChange = (field: string) => {
    if (!tableConfig) return;

    const newTableConfig: TableDataSourceConfig = {
      ...tableConfig,
      xAxisField: field,
    };

    const newDataSource: DataSourceConfig = {
      type: 'table',
      tableConfig: newTableConfig,
    };

    updateConfig(component.id, { ...config, dataSource: newDataSource });
  };

  const handleYAxisFieldToggle = (field: string) => {
    if (!tableConfig) return;

    const currentFields = tableConfig.yAxisFields || [];
    const newFields = currentFields.includes(field)
      ? currentFields.filter(f => f !== field)
      : [...currentFields, field];

    const newTableConfig: TableDataSourceConfig = {
      ...tableConfig,
      yAxisFields: newFields,
    };

    const newDataSource: DataSourceConfig = {
      type: 'table',
      tableConfig: newTableConfig,
    };

    updateConfig(component.id, { ...config, dataSource: newDataSource });
  };

  const handleLimitChange = (limit: number) => {
    if (!tableConfig) return;

    const newTableConfig: TableDataSourceConfig = {
      ...tableConfig,
      limit: limit > 0 ? limit : undefined,
    };

    const newDataSource: DataSourceConfig = {
      type: 'table',
      tableConfig: newTableConfig,
    };

    updateConfig(component.id, { ...config, dataSource: newDataSource });
  };

  const selectedTable = tables.find(t => t.id === tableConfig?.tableId);

  return (
    <div className="panel-section">
      <div className="panel-section-title flex items-center gap-1.5">
        <Database size={11} />
        数据源配置
      </div>
      
      <div className="space-y-3">
        {/* 数据源类型选择 */}
        <div>
          <label className="designer-label">数据源类型</label>
          <select
            className="designer-input"
            value={dataSource?.type || 'static'}
            onChange={(e) => handleDataSourceTypeChange(e.target.value as any)}
          >
            <option value="static">静态数据（手动输入）</option>
            <option value="table">数据表</option>
            <option value="api">API 接口</option>
          </select>
        </div>

        {/* 数据表配置 */}
        {dataSource?.type === 'table' && (
          <>
            {/* 选择数据表 */}
            <div>
              <label className="designer-label">选择数据表</label>
              {loading ? (
                <div className="text-xs text-gray-500 py-2">加载中...</div>
              ) : (
                <select
                  className="designer-input"
                  value={tableConfig?.tableId || ''}
                  onChange={(e) => handleTableSelect(e.target.value)}
                >
                  <option value="">请选择数据表</option>
                  {tables.map(table => (
                    <option key={table.id} value={table.id}>
                      {table.name} ({table.rowCount} 行)
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* 字段配置 */}
            {selectedTable && (
              <>
                {/* 提示 */}
                <div className="flex items-start gap-1.5 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700">
                  <AlertCircle size={12} className="mt-0.5 flex-shrink-0" />
                  <div>
                    <div>{hints.xAxisLabel}：选择分类/时间字段</div>
                    <div>{hints.yAxisLabel}：选择数值字段{hints.yAxisMultiple ? '（可多选）' : ''}</div>
                  </div>
                </div>

                {/* X 轴字段 */}
                <div>
                  <label className="designer-label">{hints.xAxisLabel}</label>
                  <select
                    className="designer-input"
                    value={tableConfig?.xAxisField || ''}
                    onChange={(e) => handleXAxisFieldChange(e.target.value)}
                  >
                    <option value="">请选择字段</option>
                    {selectedTable.columns.map(col => (
                      <option key={col} value={col}>
                        {col}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Y 轴字段 */}
                <div>
                  <label className="designer-label">
                    {hints.yAxisLabel}
                    {hints.yAxisMultiple && <span className="text-gray-400 ml-1">（可多选）</span>}
                  </label>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto border border-gray-200 rounded-md p-2">
                    {selectedTable.columns.map(col => (
                      <label
                        key={col}
                        className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded"
                      >
                        <input
                          type="checkbox"
                          checked={tableConfig?.yAxisFields?.includes(col) || false}
                          onChange={() => handleYAxisFieldToggle(col)}
                          className="w-3.5 h-3.5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <span className="text-xs text-gray-700">{col}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 数据行数限制 */}
                {component.type !== 'table' && (
                <div>
                  <label className="designer-label">数据行数限制（0 = 不限制）</label>
                  <input
                    type="number"
                    className="designer-input"
                    value={tableConfig?.limit || 0}
                    onChange={(e) => handleLimitChange(Number(e.target.value))}
                    min="0"
                  />
                </div>
                )}

                {/* 表格组件：列配置 */}
                {component.type === 'table' && selectedTable && (
                  <TableColumnConfig component={component} selectedTable={selectedTable} updateConfig={updateConfig} />
                )}

                {/* 刷新按钮 */}
                <button
                  onClick={() => {
                    // 触发数据重新加载
                    window.dispatchEvent(new CustomEvent('refreshDataSource'));
                  }}
                  className="w-full h-8 flex items-center justify-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  刷新数据
                </button>
              </>
            )}
          </>
        )}

        {/* API 配置 */}
        {dataSource?.type === 'api' && (
          <div className="text-xs text-gray-500 py-2">
            API 数据源配置暂未实现，请使用数据表数据源
          </div>
        )}
      </div>
    </div>
  );
}

/* ===== 表格组件列配置（数据源面板内） ===== */
function TableColumnConfig({ component, selectedTable, updateConfig }: {
  component: DesignerComponent;
  selectedTable: DataTable;
  updateConfig: (id: string, config: any) => void;
}) {
  const config = component.config as TableConfig;
  const columns = config.columns || [];
  const availableFields = selectedTable.columns.filter(
    col => !columns.some(c => c.key === col)
  );

  const addColumn = (field: string) => {
    if (columns.some(c => c.key === field)) return;
    const newCols = [...columns, { key: field, title: field, width: 100, align: 'left' as const }];
    updateConfig(component.id, { ...config, columns: newCols } as TableConfig);
  };

  const removeColumn = (key: string) => {
    const newCols = columns.filter(c => c.key !== key);
    updateConfig(component.id, { ...config, columns: newCols } as TableConfig);
  };

  const moveColumn = (index: number, direction: -1 | 1) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= columns.length) return;
    const newCols = [...columns];
    [newCols[index], newCols[newIndex]] = [newCols[newIndex], newCols[index]];
    updateConfig(component.id, { ...config, columns: newCols } as TableConfig);
  };

  const updateColumnTitle = (key: string, title: string) => {
    const newCols = columns.map(c => c.key === key ? { ...c, title } : c);
    updateConfig(component.id, { ...config, columns: newCols } as TableConfig);
  };

  return (
    <div className="space-y-2">
      <label className="designer-label flex items-center justify-between">
        <span>列配置</span>
        <span className="text-[10px] text-gray-400">{columns.length} 列</span>
      </label>

      {/* 已添加的列 */}
      {columns.length > 0 && (
        <div className="space-y-1.5">
          {columns.map((col, index) => (
            <div
              key={col.key}
              className="flex items-center gap-1.5 p-1.5 border border-gray-200 rounded-md bg-gray-50/50 group"
            >
              <GripVertical size={12} className="text-gray-300 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <input
                  type="text"
                  className="w-full text-xs bg-transparent border-none outline-none text-gray-700 truncate px-0.5"
                  value={col.title}
                  onChange={(e) => updateColumnTitle(col.key, e.target.value)}
                />
                <div className="text-[10px] text-gray-400 px-0.5 truncate">{col.key}</div>
              </div>
              <div className="flex items-center gap-0.5 flex-shrink-0">
                <button
                  onClick={() => moveColumn(index, -1)}
                  disabled={index === 0}
                  className="w-5 h-5 flex items-center justify-center rounded text-gray-400 hover:text-gray-600 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  title="左移"
                >
                  <ChevronLeft size={12} />
                </button>
                <button
                  onClick={() => moveColumn(index, 1)}
                  disabled={index === columns.length - 1}
                  className="w-5 h-5 flex items-center justify-center rounded text-gray-400 hover:text-gray-600 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  title="右移"
                >
                  <ChevronRight size={12} />
                </button>
                <button
                  onClick={() => removeColumn(col.key)}
                  className="w-5 h-5 flex items-center justify-center rounded text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                  title="删除"
                >
                  <span className="text-xs">×</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 添加列 */}
      {availableFields.length > 0 && (
        <select
          className="designer-select text-xs"
          value=""
          onChange={(e) => { if (e.target.value) addColumn(e.target.value); }}
        >
          <option value="">+ 添加列</option>
          {availableFields.map(col => (
            <option key={col} value={col}>{col}</option>
          ))}
        </select>
      )}

      {/* 显示序号 */}
      <div className="flex items-center justify-between pt-1">
        <span className="text-xs text-gray-500">显示序号</span>
        <button
          className={`w-9 h-5 rounded-full transition-colors ${config.showIndex ? 'bg-blue-500' : 'bg-gray-300'}`}
          onClick={() => updateConfig(component.id, { ...config, showIndex: !config.showIndex } as TableConfig)}
        >
          <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${config.showIndex ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
        </button>
      </div>
    </div>
  );
}
