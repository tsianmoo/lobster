'use client';

import { useState, useEffect } from 'react';
import { Link2, Database } from 'lucide-react';
import type { DesignerComponent, FilterConfig, DateRangeConfig } from '@/types/designer';
import { useDesignerStore } from '@/store/designer-store';

interface FilterConfigPanelProps {
  component: DesignerComponent;
  updateConfig: (id: string, config: any) => void;
}

interface DataTable {
  id: string;
  name: string;
  fileName: string;
  columns: string[];
  rowCount: number;
}

// 筛选器数据源配置面板（用于数据源 tab）
export function FilterDataSourcePanel({ component, updateConfig }: FilterConfigPanelProps) {
  const components = useDesignerStore((s) => s.components);
  const config = component.config as FilterConfig;
  
  const [tables, setTables] = useState<DataTable[]>([]);
  const [selectedTable, setSelectedTable] = useState<DataTable | null>(null);
  
  const dataSource = (config as any).dataSource;

  // 获取可用数据表
  useEffect(() => {
    fetch('/api/data-tables')
      .then(res => res.json())
      .then(data => {
        const tableList = data.data || data.tables || [];
        setTables(tableList);
        const dsTableId = dataSource?.tableConfig?.tableId;
        if (dsTableId) {
          const table = tableList.find((t: DataTable) => t.id === dsTableId);
          if (table) setSelectedTable(table);
        }
      })
      .catch(err => console.error('Failed to fetch tables:', err));
  }, []);

  const handleTableSelect = (tableId: string) => {
    const table = tables.find(t => t.id === tableId);
    if (table) {
      setSelectedTable(table);
      updateConfig(component.id, {
        ...config,
        dataSource: {
          type: 'table',
          tableConfig: {
            tableId: table.id,
          },
          refreshInterval: 0,
        },
      });
    }
  };

  const handleFieldConfigChange = (field: string, value: string) => {
    updateConfig(component.id, {
      ...config,
      fieldConfig: {
        ...config.fieldConfig,
        [field]: value,
      },
    });
  };

  const handleLinkedComponentsChange = (componentId: string, checked: boolean) => {
    const currentLinked = config.linkedComponents || [];
    const newLinked = checked
      ? [...currentLinked, componentId]
      : currentLinked.filter(id => id !== componentId);

    updateConfig(component.id, { 
      ...config, 
      linkedComponents: newLinked,
    });
  };

  // 获取可关联的组件
  const chartComponents = components.filter(c => 
    ['bar-chart', 'line-chart', 'area-chart', 'radar-chart', 'stacked-bar-chart', 'pie-chart', 'donut-chart', 'rose-chart', 'table', 'number-card', 'progress', 'scroll-list', 'metric-group'].includes(c.type)
  );

  return (
    <div className="space-y-4">
      {/* 数据源配置 */}
      <div className="panel-section">
        <div className="panel-section-title flex items-center gap-1.5">
          <Database size={11} />
          数据源配置
        </div>
        <div className="space-y-3">
          <div>
            <label className="designer-label">选择数据表</label>
            <select
              className="designer-input"
              value={selectedTable?.id || ''}
              onChange={(e) => handleTableSelect(e.target.value)}
            >
              <option value="">请选择数据表</option>
              {tables.map(table => (
                <option key={table.id} value={table.id}>
                  {table.name} ({table.rowCount} 行)
                </option>
              ))}
            </select>
          </div>
          
          {selectedTable && (
            <>
              <div>
                <label className="designer-label">值字段（筛选值）</label>
                <select
                  className="designer-input"
                  value={config.fieldConfig?.valueField || ''}
                  onChange={(e) => handleFieldConfigChange('valueField', e.target.value)}
                >
                  <option value="">请选择字段</option>
                  {selectedTable.columns.map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="designer-label">显示字段（标签）</label>
                <select
                  className="designer-input"
                  value={config.fieldConfig?.labelField || ''}
                  onChange={(e) => handleFieldConfigChange('labelField', e.target.value)}
                >
                  <option value="">请选择字段</option>
                  {selectedTable.columns.map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="designer-label">筛选字段（用于过滤图表）</label>
                <select
                  className="designer-input"
                  value={config.fieldConfig?.filterField || ''}
                  onChange={(e) => handleFieldConfigChange('filterField', e.target.value)}
                >
                  <option value="">请选择字段</option>
                  {selectedTable.columns.map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>
            </>
          )}
        </div>
      </div>

      {/* 关联组件配置 */}
      <div className="panel-section">
        <div className="panel-section-title flex items-center gap-1.5">
          <Link2 size={11} />
          关联组件
        </div>
        <div className="text-xs text-gray-500 mb-2">
          选择筛选器要控制的图表组件
        </div>
        <div className="space-y-1.5 max-h-48 overflow-y-auto border border-gray-200 rounded-md p-2">
          {chartComponents.length === 0 ? (
            <div className="text-xs text-gray-400 py-2">暂无可关联的图表组件</div>
          ) : (
            chartComponents.map(comp => (
              <label
                key={comp.id}
                className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded"
              >
                <input
                  type="checkbox"
                  checked={config.linkedComponents?.includes(comp.id) || false}
                  onChange={(e) => handleLinkedComponentsChange(comp.id, e.target.checked)}
                  className="w-3.5 h-3.5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-xs text-gray-700">{comp.name || comp.type}</span>
              </label>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// 日期范围数据源配置面板（用于数据源 tab）
interface DateRangeDataSourcePanelProps {
  component: DesignerComponent;
  updateConfig: (id: string, config: any) => void;
}

export function DateRangeDataSourcePanel({ component, updateConfig }: DateRangeDataSourcePanelProps) {
  const components = useDesignerStore((s) => s.components);
  const config = component.config as DateRangeConfig;
  
  const [tables, setTables] = useState<DataTable[]>([]);
  const [selectedTable, setSelectedTable] = useState<DataTable | null>(null);
  
  const dataSource = (config as any).dataSource;

  // 获取可用数据表
  useEffect(() => {
    fetch('/api/data-tables')
      .then(res => res.json())
      .then(data => {
        const tableList = data.data || data.tables || [];
        setTables(tableList);
        const dsTableId = dataSource?.tableConfig?.tableId;
        if (dsTableId) {
          const table = tableList.find((t: DataTable) => t.id === dsTableId);
          if (table) setSelectedTable(table);
        }
      })
      .catch(err => console.error('Failed to fetch tables:', err));
  }, []);

  const handleTableSelect = (tableId: string) => {
    const table = tables.find(t => t.id === tableId);
    if (table) {
      setSelectedTable(table);
      updateConfig(component.id, {
        ...config,
        dataSource: {
          type: 'table',
          tableConfig: {
            tableId: table.id,
          },
          refreshInterval: 0,
        },
      });
    }
  };

  const handleFieldConfigChange = (field: string, value: string) => {
    updateConfig(component.id, {
      ...config,
      fieldConfig: {
        ...config.fieldConfig,
        [field]: value,
      },
    });
  };

  const handleLinkedComponentsChange = (componentId: string, checked: boolean) => {
    const currentLinked = config.linkedComponents || [];
    const newLinked = checked
      ? [...currentLinked, componentId]
      : currentLinked.filter(id => id !== componentId);

    updateConfig(component.id, { 
      ...config, 
      linkedComponents: newLinked,
    });
  };

  // 获取可关联的组件
  const chartComponents = components.filter(c => 
    ['bar-chart', 'line-chart', 'area-chart', 'radar-chart', 'stacked-bar-chart', 'pie-chart', 'donut-chart', 'rose-chart', 'table', 'number-card', 'progress', 'scroll-list', 'metric-group'].includes(c.type)
  );

  return (
    <div className="space-y-4">
      {/* 数据源配置 */}
      <div className="panel-section">
        <div className="panel-section-title flex items-center gap-1.5">
          <Database size={11} />
          数据源配置
        </div>
        <div className="space-y-3">
          <div>
            <label className="designer-label">选择数据表</label>
            <select
              className="designer-input"
              value={selectedTable?.id || ''}
              onChange={(e) => handleTableSelect(e.target.value)}
            >
              <option value="">请选择数据表</option>
              {tables.map(table => (
                <option key={table.id} value={table.id}>
                  {table.name} ({table.rowCount} 行)
                </option>
              ))}
            </select>
          </div>
          
          {selectedTable && (
            <div>
              <label className="designer-label">日期字段（用于过滤）</label>
              <select
                className="designer-input"
                value={config.fieldConfig?.dateField || ''}
                onChange={(e) => handleFieldConfigChange('dateField', e.target.value)}
              >
                <option value="">请选择日期字段</option>
                {selectedTable.columns.map(col => (
                  <option key={col} value={col}>{col}</option>
                ))}
              </select>
              <div className="text-xs text-gray-500 mt-1">
                💡 选择数据表中的日期/时间字段，用于筛选关联图表的数据范围
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 关联组件配置 */}
      <div className="panel-section">
        <div className="panel-section-title flex items-center gap-1.5">
          <Link2 size={11} />
          关联组件
        </div>
        <div className="text-xs text-gray-500 mb-2">
          选择日期范围要控制的图表组件
        </div>
        <div className="space-y-1.5 max-h-48 overflow-y-auto border border-gray-200 rounded-md p-2">
          {chartComponents.length === 0 ? (
            <div className="text-xs text-gray-400 py-2">暂无可关联的图表组件</div>
          ) : (
            chartComponents.map(comp => (
              <label
                key={comp.id}
                className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded"
              >
                <input
                  type="checkbox"
                  checked={config.linkedComponents?.includes(comp.id) || false}
                  onChange={(e) => handleLinkedComponentsChange(comp.id, e.target.checked)}
                  className="w-3.5 h-3.5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-xs text-gray-700">{comp.name || comp.type}</span>
              </label>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function FilterConfigPanel({ component, updateConfig }: FilterConfigPanelProps) {
  const components = useDesignerStore((s) => s.components);
  
  const config = component.config as FilterConfig;

  const handleLinkedComponentsChange = (componentId: string, checked: boolean) => {
    const currentLinked = config.linkedComponents || [];
    const newLinked = checked
      ? [...currentLinked, componentId]
      : currentLinked.filter(id => id !== componentId);

    updateConfig(component.id, { 
      ...config, 
      linkedComponents: newLinked,
    });
  };

  // 获取可关联的组件（图表 + 数据展示组件）
  const chartComponents = components.filter(c => 
    ['bar-chart', 'line-chart', 'area-chart', 'radar-chart', 'stacked-bar-chart', 'pie-chart', 'donut-chart', 'rose-chart', 'table', 'number-card', 'progress', 'scroll-list', 'metric-group'].includes(c.type)
  );

  return (
    <div className="space-y-4">
      {/* 基础配置 */}
      <div className="panel-section">
        <div className="panel-section-title">基础配置</div>
        <div className="space-y-3">
          <div>
            <label className="designer-label">标签文本</label>
            <input
              type="text"
              className="designer-input"
              value={config.label}
              onChange={(e) => updateConfig(component.id, { ...config, label: e.target.value })}
            />
          </div>
          <div>
            <label className="designer-label">占位符</label>
            <input
              type="text"
              className="designer-input"
              value={config.placeholder}
              onChange={(e) => updateConfig(component.id, { ...config, placeholder: e.target.value })}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">多选模式</span>
            <button
              className={`w-9 h-5 rounded-full transition-colors ${config.multiple ? 'bg-blue-500' : 'bg-gray-300'}`}
              onClick={() => updateConfig(component.id, { ...config, multiple: !config.multiple })}
            >
              <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${config.multiple ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
            </button>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">启用搜索</span>
            <button
              className={`w-9 h-5 rounded-full transition-colors ${config.searchable ? 'bg-blue-500' : 'bg-gray-300'}`}
              onClick={() => updateConfig(component.id, { ...config, searchable: !config.searchable })}
            >
              <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${config.searchable ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
            </button>
          </div>
          {config.multiple && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">显示全选/反选</span>
              <button
                className={`w-9 h-5 rounded-full transition-colors ${config.showSelectAll ? 'bg-blue-500' : 'bg-gray-300'}`}
                onClick={() => updateConfig(component.id, { ...config, showSelectAll: !config.showSelectAll })}
              >
                <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${config.showSelectAll ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 容器样式配置 */}
      <div className="panel-section">
        <div className="panel-section-title">容器样式</div>
        <div className="space-y-3">
          {/* 背景色和边框颜色 - 一行2列，带标题和透明度 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="designer-label">背景色</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  className="w-4 h-4 rounded cursor-pointer border border-gray-200"
                  value={config.backgroundColor || '#ffffff'}
                  onChange={(e) => updateConfig(component.id, { ...config, backgroundColor: e.target.value })}
                />
                <input
                  type="text"
                  className="designer-input flex-1"
                  value={config.backgroundColor || '#ffffff'}
                  onChange={(e) => updateConfig(component.id, { ...config, backgroundColor: e.target.value })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">透明</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-10"
                  min="0"
                  max="100"
                  value={Math.round((config.backgroundOpacity ?? 1) * 100)}
                  onChange={(e) => updateConfig(component.id, { ...config, backgroundOpacity: Number(e.target.value) / 100 })}
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="designer-label">边框颜色</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  className="w-4 h-4 rounded cursor-pointer border border-gray-200"
                  value={config.borderColor || '#d1d5db'}
                  onChange={(e) => updateConfig(component.id, { ...config, borderColor: e.target.value })}
                />
                <input
                  type="text"
                  className="designer-input flex-1"
                  value={config.borderColor || '#d1d5db'}
                  onChange={(e) => updateConfig(component.id, { ...config, borderColor: e.target.value })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">透明</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-10"
                  min="0"
                  max="100"
                  value={Math.round((config.borderOpacity ?? 1) * 100)}
                  onChange={(e) => updateConfig(component.id, { ...config, borderOpacity: Number(e.target.value) / 100 })}
                />
              </div>
            </div>
          </div>
          {/* 边框宽度和圆角 - 一行2列 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">边框</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                value={config.borderWidth ?? 0}
                onChange={(e) => updateConfig(component.id, { ...config, borderWidth: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">圆角</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                value={config.borderRadius ?? 4}
                onChange={(e) => updateConfig(component.id, { ...config, borderRadius: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>
          {/* 最小宽度和最小高度 - 一行2列 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">最小宽</span>
              <input
                type="number"
                className="designer-input w-full !pl-12"
                value={config.minWidth ?? 0}
                onChange={(e) => updateConfig(component.id, { ...config, minWidth: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">最小高</span>
              <input
                type="number"
                className="designer-input w-full !pl-12"
                value={config.minHeight ?? 0}
                onChange={(e) => updateConfig(component.id, { ...config, minHeight: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>
          {/* 内边距开关 */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">独立内边距</span>
            <button
              className={`w-9 h-5 rounded-full transition-colors ${config.paddingIndependent ? 'bg-blue-500' : 'bg-gray-300'}`}
              onClick={() => updateConfig(component.id, { ...config, paddingIndependent: !config.paddingIndependent })}
            >
              <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${config.paddingIndependent ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
            </button>
          </div>
          {/* 内边距配置 */}
          {config.paddingIndependent ? (
            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">上</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-7"
                  value={config.paddingTop ?? 0}
                  onChange={(e) => updateConfig(component.id, { ...config, paddingTop: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">右</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-7"
                  value={config.paddingRight ?? 0}
                  onChange={(e) => updateConfig(component.id, { ...config, paddingRight: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">下</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-7"
                  value={config.paddingBottom ?? 0}
                  onChange={(e) => updateConfig(component.id, { ...config, paddingBottom: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">左</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-7"
                  value={config.paddingLeft ?? 0}
                  onChange={(e) => updateConfig(component.id, { ...config, paddingLeft: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>
          ) : (
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">边距</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                value={config.padding ?? 0}
                onChange={(e) => updateConfig(component.id, { ...config, padding: parseInt(e.target.value) || 0 })}
              />
            </div>
          )}
        </div>
      </div>

      {/* 输入框样式配置 */}
      <div className="panel-section">
        <div className="panel-section-title">输入框样式</div>
        <div className="space-y-3">
          {/* 背景色和边框颜色 - 一行2列，带透明度 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="designer-label">背景色</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  className="w-4 h-4 rounded cursor-pointer border border-gray-200"
                  value={config.inputBackgroundColor || '#ffffff'}
                  onChange={(e) => updateConfig(component.id, { ...config, inputBackgroundColor: e.target.value })}
                />
                <input
                  type="text"
                  className="designer-input flex-1"
                  value={config.inputBackgroundColor || '#ffffff'}
                  onChange={(e) => updateConfig(component.id, { ...config, inputBackgroundColor: e.target.value })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">透明</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-10"
                  min="0"
                  max="100"
                  value={Math.round((config.inputBackgroundOpacity ?? 1) * 100)}
                  onChange={(e) => updateConfig(component.id, { ...config, inputBackgroundOpacity: Number(e.target.value) / 100 })}
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="designer-label">边框颜色</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  className="w-4 h-4 rounded cursor-pointer border border-gray-200"
                  value={config.inputBorderColor || '#d1d5db'}
                  onChange={(e) => updateConfig(component.id, { ...config, inputBorderColor: e.target.value })}
                />
                <input
                  type="text"
                  className="designer-input flex-1"
                  value={config.inputBorderColor || '#d1d5db'}
                  onChange={(e) => updateConfig(component.id, { ...config, inputBorderColor: e.target.value })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">透明</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-10"
                  min="0"
                  max="100"
                  value={Math.round((config.inputBorderOpacity ?? 1) * 100)}
                  onChange={(e) => updateConfig(component.id, { ...config, inputBorderOpacity: Number(e.target.value) / 100 })}
                />
              </div>
            </div>
          </div>
          {/* 边框宽度和圆角 - 一行2列 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">边框</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                value={config.inputBorderWidth ?? 1}
                onChange={(e) => updateConfig(component.id, { ...config, inputBorderWidth: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">圆角</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                value={config.inputBorderRadius ?? 4}
                onChange={(e) => updateConfig(component.id, { ...config, inputBorderRadius: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>
          {/* 内边距开关 */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">独立内边距</span>
            <button
              className={`w-9 h-5 rounded-full transition-colors ${config.inputPaddingIndependent ? 'bg-blue-500' : 'bg-gray-300'}`}
              onClick={() => updateConfig(component.id, { ...config, inputPaddingIndependent: !config.inputPaddingIndependent })}
            >
              <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${config.inputPaddingIndependent ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
            </button>
          </div>
          {/* 内边距配置 */}
          {config.inputPaddingIndependent ? (
            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">上</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-7"
                  value={config.inputPaddingTop ?? 8}
                  onChange={(e) => updateConfig(component.id, { ...config, inputPaddingTop: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">右</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-7"
                  value={config.inputPaddingRight ?? 8}
                  onChange={(e) => updateConfig(component.id, { ...config, inputPaddingRight: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">下</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-7"
                  value={config.inputPaddingBottom ?? 8}
                  onChange={(e) => updateConfig(component.id, { ...config, inputPaddingBottom: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">左</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-7"
                  value={config.inputPaddingLeft ?? 8}
                  onChange={(e) => updateConfig(component.id, { ...config, inputPaddingLeft: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>
          ) : (
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">边距</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                value={config.inputPadding ?? 8}
                onChange={(e) => updateConfig(component.id, { ...config, inputPadding: parseInt(e.target.value) || 0 })}
              />
            </div>
          )}
        </div>
      </div>
      {/* 输入框宽度和高度 */}
      <div className="panel-section">
        <div className="panel-section-title">输入框尺寸</div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">宽度</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                placeholder="自动"
                value={config.inputWidth ?? ''}
                onChange={(e) => updateConfig(component.id, { ...config, inputWidth: e.target.value ? parseInt(e.target.value) : undefined })}
              />
            </div>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">高度</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                placeholder="自动"
                value={config.inputHeight ?? ''}
                onChange={(e) => updateConfig(component.id, { ...config, inputHeight: e.target.value ? parseInt(e.target.value) : undefined })}
              />
            </div>
          </div>
          <div className="text-xs text-gray-400 bg-gray-50 p-1.5 rounded">
            💡 设置输入框固定宽高后，拖拽组件大小不会改变输入框尺寸
          </div>
        </div>
      </div>

      {/* 标签文本样式 */}
      <div className="panel-section">
        <div className="panel-section-title">标签文本样式</div>
        <div className="space-y-3">
          {/* 字号和字体 - 一行2列 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">字号</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                value={config.labelFontSize ?? 14}
                onChange={(e) => updateConfig(component.id, { ...config, labelFontSize: parseInt(e.target.value) || 14 })}
              />
            </div>
            <div>
              <select
                className="designer-input w-full"
                value={config.labelFontFamily || 'inherit'}
                onChange={(e) => updateConfig(component.id, { ...config, labelFontFamily: e.target.value })}
              >
                <option value="inherit">继承</option>
                <option value="sans-serif">无衬线</option>
                <option value="serif">衬线</option>
                <option value="monospace">等宽</option>
                <option value="Arial">Arial</option>
                <option value="Microsoft YaHei">微软雅黑</option>
                <option value="SimSun">宋体</option>
              </select>
            </div>
          </div>
          {/* 颜色和透明度 - 一行2列 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-1.5">
              <input
                type="color"
                className="w-4 h-4 rounded cursor-pointer border border-gray-200"
                value={config.labelColor || '#4b5563'}
                onChange={(e) => updateConfig(component.id, { ...config, labelColor: e.target.value })}
              />
              <input
                type="text"
                className="designer-input flex-1"
                value={config.labelColor || '#4b5563'}
                onChange={(e) => updateConfig(component.id, { ...config, labelColor: e.target.value })}
              />
            </div>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">透明</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                min="0"
                max="100"
                value={Math.round((config.labelOpacity ?? 1) * 100)}
                onChange={(e) => updateConfig(component.id, { ...config, labelOpacity: Number(e.target.value) / 100 })}
              />
            </div>
          </div>
          {/* 加粗开关 */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">加粗</span>
            <button
              className={`w-9 h-5 rounded-full transition-colors ${config.labelBold ? 'bg-blue-500' : 'bg-gray-300'}`}
              onClick={() => updateConfig(component.id, { ...config, labelBold: !config.labelBold })}
            >
              <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${config.labelBold ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>
      </div>

      {/* 内容文本样式 */}
      <div className="panel-section">
        <div className="panel-section-title">内容文本样式</div>
        <div className="space-y-3">
          {/* 字号和字体 - 一行2列 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">字号</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                value={config.contentFontSize ?? 14}
                onChange={(e) => updateConfig(component.id, { ...config, contentFontSize: parseInt(e.target.value) || 14 })}
              />
            </div>
            <div>
              <select
                className="designer-input w-full"
                value={config.contentFontFamily || 'inherit'}
                onChange={(e) => updateConfig(component.id, { ...config, contentFontFamily: e.target.value })}
              >
                <option value="inherit">继承</option>
                <option value="sans-serif">无衬线</option>
                <option value="serif">衬线</option>
                <option value="monospace">等宽</option>
                <option value="Arial">Arial</option>
                <option value="Microsoft YaHei">微软雅黑</option>
                <option value="SimSun">宋体</option>
              </select>
            </div>
          </div>
          {/* 颜色和透明度 - 一行2列 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-1.5">
              <input
                type="color"
                className="w-4 h-4 rounded cursor-pointer border border-gray-200"
                value={config.contentColor || '#111827'}
                onChange={(e) => updateConfig(component.id, { ...config, contentColor: e.target.value })}
              />
              <input
                type="text"
                className="designer-input flex-1"
                value={config.contentColor || '#111827'}
                onChange={(e) => updateConfig(component.id, { ...config, contentColor: e.target.value })}
              />
            </div>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">透明</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                min="0"
                max="100"
                value={Math.round((config.contentOpacity ?? 1) * 100)}
                onChange={(e) => updateConfig(component.id, { ...config, contentOpacity: Number(e.target.value) / 100 })}
              />
            </div>
          </div>
          {/* 加粗开关 */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">加粗</span>
            <button
              className={`w-9 h-5 rounded-full transition-colors ${config.contentBold ? 'bg-blue-500' : 'bg-gray-300'}`}
              onClick={() => updateConfig(component.id, { ...config, contentBold: !config.contentBold })}
            >
              <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${config.contentBold ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>
      </div>

      {/* 关联组件配置 */}
      <div className="panel-section">
        <div className="panel-section-title flex items-center gap-1.5">
          <Link2 size={11} />
          关联组件
        </div>
        <div className="text-xs text-gray-500 mb-2">
          选择筛选器要控制的图表组件
        </div>
        <div className="space-y-1.5 max-h-48 overflow-y-auto border border-gray-200 rounded-md p-2">
          {chartComponents.length === 0 ? (
            <div className="text-xs text-gray-400 py-2">暂无可关联的图表组件</div>
          ) : (
            chartComponents.map(comp => (
              <label
                key={comp.id}
                className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded"
              >
                <input
                  type="checkbox"
                  checked={config.linkedComponents?.includes(comp.id) || false}
                  onChange={(e) => handleLinkedComponentsChange(comp.id, e.target.checked)}
                  className="w-3.5 h-3.5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-xs text-gray-700">{comp.name || comp.type}</span>
              </label>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

interface DateRangeConfigPanelProps {
  component: DesignerComponent;
  updateConfig: (id: string, config: any) => void;
}

export function DateRangeConfigPanel({ component, updateConfig }: DateRangeConfigPanelProps) {
  const components = useDesignerStore((s) => s.components);
  const config = component.config as DateRangeConfig;

  const handleLinkedComponentsChange = (componentId: string, checked: boolean) => {
    const currentLinked = config.linkedComponents || [];
    const newLinked = checked
      ? [...currentLinked, componentId]
      : currentLinked.filter(id => id !== componentId);

    updateConfig(component.id, { 
      ...config, 
      linkedComponents: newLinked,
    });
  };

  // 获取可关联的组件（图表 + 数据展示组件）
  const chartComponents = components.filter(c => 
    ['bar-chart', 'line-chart', 'area-chart', 'radar-chart', 'stacked-bar-chart', 'pie-chart', 'donut-chart', 'rose-chart', 'table', 'number-card', 'progress', 'scroll-list', 'metric-group'].includes(c.type)
  );

  return (
    <div className="space-y-4">
      {/* 基础配置 */}
      <div className="panel-section">
        <div className="panel-section-title">基础配置</div>
        <div className="space-y-3">
          <div>
            <label className="designer-label">标签文本</label>
            <input
              type="text"
              className="designer-input"
              value={config.label}
              onChange={(e) => updateConfig(component.id, { ...config, label: e.target.value })}
            />
          </div>
          <div>
            <label className="designer-label">日期格式</label>
            <select
              className="designer-input"
              value={config.format}
              onChange={(e) => updateConfig(component.id, { ...config, format: e.target.value })}
            >
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              <option value="YYYY/MM/DD">YYYY/MM/DD</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
            </select>
          </div>
          
          {/* 动态时间配置 */}
          <div className="border-t border-gray-200 pt-3 mt-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500">启用动态时间</span>
              <button
                className={`w-9 h-5 rounded-full transition-colors ${
                  config.dynamicTime?.enabled ? 'bg-blue-500' : 'bg-gray-300'
                }`}
                onClick={() =>
                  updateConfig(component.id, {
                    ...config,
                    dynamicTime: {
                      ...config.dynamicTime,
                      enabled: !config.dynamicTime?.enabled,
                    },
                  })
                }
              >
                <div
                  className="w-3.5 h-3.5 rounded-full bg-white transition-transform"
                  style={{ transform: config.dynamicTime?.enabled ? 'translateX(18px)' : 'translateX(2px)' }}
                />
              </button>
            </div>
            
            {config.dynamicTime?.enabled && (
              <div className="space-y-3">
                <div>
                  <label className="designer-label">预设时间范围</label>
                  <select
                    className="designer-input"
                    value={config.dynamicTime?.preset || 'today'}
                    onChange={(e) =>
                      updateConfig(component.id, {
                        ...config,
                        dynamicTime: {
                          ...config.dynamicTime,
                          preset: e.target.value as any,
                        },
                      })
                    }
                  >
                    <option value="today">今天</option>
                    <option value="yesterday">昨天</option>
                    <option value="thisWeek">本周</option>
                    <option value="lastWeek">上周</option>
                    <option value="thisMonth">本月</option>
                    <option value="lastMonth">上月</option>
                    <option value="thisQuarter">本季度</option>
                    <option value="lastQuarter">上季度</option>
                    <option value="thisYear">本年</option>
                    <option value="lastYear">去年</option>
                    <option value="last7Days">近7天</option>
                    <option value="last30Days">近30天</option>
                    <option value="last90Days">近90天</option>
                    <option value="monthStartToToday">月初至今</option>
                    <option value="quarterStartToToday">季初至今</option>
                    <option value="yearStartToToday">年初至今</option>
                    <option value="custom">自定义</option>
                  </select>
                </div>
                
                {config.dynamicTime?.preset === 'custom' && (
                  <div className="space-y-3 border-t border-gray-200 pt-3">
                    <div>
                      <label className="designer-label">开始时间表达式</label>
                      <input
                        type="text"
                        className="designer-input"
                        placeholder="如：月第一天-1月 或 当前月-1"
                        value={config.dynamicTime?.customStart || ''}
                        onChange={(e) =>
                          updateConfig(component.id, {
                            ...config,
                            dynamicTime: {
                              ...config.dynamicTime,
                              customStart: e.target.value,
                            },
                          })
                        }
                      />
                      <div className="text-xs text-gray-500 mt-1">
                        支持：今天、昨天、月第一天、月最后一天、季度第一天、年第一天等
                      </div>
                    </div>
                    <div>
                      <label className="designer-label">结束时间表达式</label>
                      <input
                        type="text"
                        className="designer-input"
                        placeholder="如：今天 或 月最后一天"
                        value={config.dynamicTime?.customEnd || ''}
                        onChange={(e) =>
                          updateConfig(component.id, {
                            ...config,
                            dynamicTime: {
                              ...config.dynamicTime,
                              customEnd: e.target.value,
                            },
                          })
                        }
                      />
                      <div className="text-xs text-gray-500 mt-1">
                        支持：今天、昨天、月最后一天、季度最后一天、年最后一天等
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="text-xs text-gray-500 bg-blue-50 p-2 rounded">
                  💡 启用动态时间后，每次打开页面都会自动计算并显示对应的时间范围
                </div>
              </div>
            )}
          </div>
          
          {/* 手动设置日期（仅在未启用动态时间时显示） */}
          {!config.dynamicTime?.enabled && (
            <>
              <div>
                <label className="designer-label">开始日期</label>
                <input
                  type="date"
                  className="designer-input"
                  value={config.startDate}
                  onChange={(e) => updateConfig(component.id, { ...config, startDate: e.target.value })}
                />
              </div>
              <div>
                <label className="designer-label">结束日期</label>
                <input
                  type="date"
                  className="designer-input"
                  value={config.endDate}
                  onChange={(e) => updateConfig(component.id, { ...config, endDate: e.target.value })}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* 容器样式配置 */}
      <div className="panel-section">
        <div className="panel-section-title">容器样式</div>
        <div className="space-y-3">
          {/* 背景色和边框颜色 - 一行2列，带标题和透明度 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="designer-label">背景色</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  className="w-4 h-4 rounded cursor-pointer border border-gray-200"
                  value={config.backgroundColor || '#ffffff'}
                  onChange={(e) => updateConfig(component.id, { ...config, backgroundColor: e.target.value })}
                />
                <input
                  type="text"
                  className="designer-input flex-1"
                  value={config.backgroundColor || '#ffffff'}
                  onChange={(e) => updateConfig(component.id, { ...config, backgroundColor: e.target.value })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">透明</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-10"
                  min="0"
                  max="100"
                  value={Math.round((config.backgroundOpacity ?? 1) * 100)}
                  onChange={(e) => updateConfig(component.id, { ...config, backgroundOpacity: Number(e.target.value) / 100 })}
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="designer-label">边框颜色</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  className="w-4 h-4 rounded cursor-pointer border border-gray-200"
                  value={config.borderColor || '#d1d5db'}
                  onChange={(e) => updateConfig(component.id, { ...config, borderColor: e.target.value })}
                />
                <input
                  type="text"
                  className="designer-input flex-1"
                  value={config.borderColor || '#d1d5db'}
                  onChange={(e) => updateConfig(component.id, { ...config, borderColor: e.target.value })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">透明</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-10"
                  min="0"
                  max="100"
                  value={Math.round((config.borderOpacity ?? 1) * 100)}
                  onChange={(e) => updateConfig(component.id, { ...config, borderOpacity: Number(e.target.value) / 100 })}
                />
              </div>
            </div>
          </div>
          {/* 边框宽度和圆角 - 一行2列 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">边框</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                value={config.borderWidth ?? 0}
                onChange={(e) => updateConfig(component.id, { ...config, borderWidth: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">圆角</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                value={config.borderRadius ?? 4}
                onChange={(e) => updateConfig(component.id, { ...config, borderRadius: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>
          {/* 最小宽度和最小高度 - 一行2列 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">最小宽</span>
              <input
                type="number"
                className="designer-input w-full !pl-12"
                value={config.minWidth ?? 0}
                onChange={(e) => updateConfig(component.id, { ...config, minWidth: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">最小高</span>
              <input
                type="number"
                className="designer-input w-full !pl-12"
                value={config.minHeight ?? 0}
                onChange={(e) => updateConfig(component.id, { ...config, minHeight: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>
          {/* 内边距开关 */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">独立内边距</span>
            <button
              className={`w-9 h-5 rounded-full transition-colors ${config.paddingIndependent ? 'bg-blue-500' : 'bg-gray-300'}`}
              onClick={() => updateConfig(component.id, { ...config, paddingIndependent: !config.paddingIndependent })}
            >
              <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${config.paddingIndependent ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
            </button>
          </div>
          {/* 内边距配置 */}
          {config.paddingIndependent ? (
            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">上</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-7"
                  value={config.paddingTop ?? 0}
                  onChange={(e) => updateConfig(component.id, { ...config, paddingTop: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">右</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-7"
                  value={config.paddingRight ?? 0}
                  onChange={(e) => updateConfig(component.id, { ...config, paddingRight: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">下</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-7"
                  value={config.paddingBottom ?? 0}
                  onChange={(e) => updateConfig(component.id, { ...config, paddingBottom: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">左</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-7"
                  value={config.paddingLeft ?? 0}
                  onChange={(e) => updateConfig(component.id, { ...config, paddingLeft: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>
          ) : (
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">边距</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                value={config.padding ?? 0}
                onChange={(e) => updateConfig(component.id, { ...config, padding: parseInt(e.target.value) || 0 })}
              />
            </div>
          )}
        </div>
      </div>

      {/* 输入框样式配置 */}
      <div className="panel-section">
        <div className="panel-section-title">输入框样式</div>
        <div className="space-y-3">
          {/* 背景色和边框颜色 - 一行2列，带透明度 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="designer-label">背景色</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  className="w-4 h-4 rounded cursor-pointer border border-gray-200"
                  value={config.inputBackgroundColor || '#ffffff'}
                  onChange={(e) => updateConfig(component.id, { ...config, inputBackgroundColor: e.target.value })}
                />
                <input
                  type="text"
                  className="designer-input flex-1"
                  value={config.inputBackgroundColor || '#ffffff'}
                  onChange={(e) => updateConfig(component.id, { ...config, inputBackgroundColor: e.target.value })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">透明</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-10"
                  min="0"
                  max="100"
                  value={Math.round((config.inputBackgroundOpacity ?? 1) * 100)}
                  onChange={(e) => updateConfig(component.id, { ...config, inputBackgroundOpacity: Number(e.target.value) / 100 })}
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="designer-label">边框颜色</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  className="w-4 h-4 rounded cursor-pointer border border-gray-200"
                  value={config.inputBorderColor || '#d1d5db'}
                  onChange={(e) => updateConfig(component.id, { ...config, inputBorderColor: e.target.value })}
                />
                <input
                  type="text"
                  className="designer-input flex-1"
                  value={config.inputBorderColor || '#d1d5db'}
                  onChange={(e) => updateConfig(component.id, { ...config, inputBorderColor: e.target.value })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">透明</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-10"
                  min="0"
                  max="100"
                  value={Math.round((config.inputBorderOpacity ?? 1) * 100)}
                  onChange={(e) => updateConfig(component.id, { ...config, inputBorderOpacity: Number(e.target.value) / 100 })}
                />
              </div>
            </div>
          </div>
          {/* 边框宽度和圆角 - 一行2列 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">边框</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                value={config.inputBorderWidth ?? 1}
                onChange={(e) => updateConfig(component.id, { ...config, inputBorderWidth: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">圆角</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                value={config.inputBorderRadius ?? 4}
                onChange={(e) => updateConfig(component.id, { ...config, inputBorderRadius: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>
          {/* 内边距开关 */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">独立内边距</span>
            <button
              className={`w-9 h-5 rounded-full transition-colors ${config.inputPaddingIndependent ? 'bg-blue-500' : 'bg-gray-300'}`}
              onClick={() => updateConfig(component.id, { ...config, inputPaddingIndependent: !config.inputPaddingIndependent })}
            >
              <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${config.inputPaddingIndependent ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
            </button>
          </div>
          {/* 内边距配置 */}
          {config.inputPaddingIndependent ? (
            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">上</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-7"
                  value={config.inputPaddingTop ?? 8}
                  onChange={(e) => updateConfig(component.id, { ...config, inputPaddingTop: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">右</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-7"
                  value={config.inputPaddingRight ?? 8}
                  onChange={(e) => updateConfig(component.id, { ...config, inputPaddingRight: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">下</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-7"
                  value={config.inputPaddingBottom ?? 8}
                  onChange={(e) => updateConfig(component.id, { ...config, inputPaddingBottom: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">左</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-7"
                  value={config.inputPaddingLeft ?? 8}
                  onChange={(e) => updateConfig(component.id, { ...config, inputPaddingLeft: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>
          ) : (
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">边距</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                value={config.inputPadding ?? 8}
                onChange={(e) => updateConfig(component.id, { ...config, inputPadding: parseInt(e.target.value) || 0 })}
              />
            </div>
          )}
        </div>
      </div>
      {/* 输入框宽度和高度 */}
      <div className="panel-section">
        <div className="panel-section-title">输入框尺寸</div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">宽度</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                placeholder="自动"
                value={config.inputWidth ?? ''}
                onChange={(e) => updateConfig(component.id, { ...config, inputWidth: e.target.value ? parseInt(e.target.value) : undefined })}
              />
            </div>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">高度</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                placeholder="自动"
                value={config.inputHeight ?? ''}
                onChange={(e) => updateConfig(component.id, { ...config, inputHeight: e.target.value ? parseInt(e.target.value) : undefined })}
              />
            </div>
          </div>
          <div className="text-xs text-gray-400 bg-gray-50 p-1.5 rounded">
            💡 设置输入框固定宽高后，拖拽组件大小不会改变输入框尺寸
          </div>
        </div>
      </div>

      {/* 标签文本样式 */}
      <div className="panel-section">
        <div className="panel-section-title">标签文本样式</div>
        <div className="space-y-3">
          {/* 字号和字体 - 一行2列 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">字号</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                value={config.labelFontSize ?? 14}
                onChange={(e) => updateConfig(component.id, { ...config, labelFontSize: parseInt(e.target.value) || 14 })}
              />
            </div>
            <div>
              <select
                className="designer-input w-full"
                value={config.labelFontFamily || 'inherit'}
                onChange={(e) => updateConfig(component.id, { ...config, labelFontFamily: e.target.value })}
              >
                <option value="inherit">继承</option>
                <option value="sans-serif">无衬线</option>
                <option value="serif">衬线</option>
                <option value="monospace">等宽</option>
                <option value="Arial">Arial</option>
                <option value="Microsoft YaHei">微软雅黑</option>
                <option value="SimSun">宋体</option>
              </select>
            </div>
          </div>
          {/* 颜色和透明度 - 一行2列 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-1.5">
              <input
                type="color"
                className="w-4 h-4 rounded cursor-pointer border border-gray-200"
                value={config.labelColor || '#4b5563'}
                onChange={(e) => updateConfig(component.id, { ...config, labelColor: e.target.value })}
              />
              <input
                type="text"
                className="designer-input flex-1"
                value={config.labelColor || '#4b5563'}
                onChange={(e) => updateConfig(component.id, { ...config, labelColor: e.target.value })}
              />
            </div>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">透明</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                min="0"
                max="100"
                value={Math.round((config.labelOpacity ?? 1) * 100)}
                onChange={(e) => updateConfig(component.id, { ...config, labelOpacity: Number(e.target.value) / 100 })}
              />
            </div>
          </div>
          {/* 加粗开关 */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">加粗</span>
            <button
              className={`w-9 h-5 rounded-full transition-colors ${config.labelBold ? 'bg-blue-500' : 'bg-gray-300'}`}
              onClick={() => updateConfig(component.id, { ...config, labelBold: !config.labelBold })}
            >
              <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${config.labelBold ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>
      </div>

      {/* 内容文本样式 */}
      <div className="panel-section">
        <div className="panel-section-title">内容文本样式</div>
        <div className="space-y-3">
          {/* 字号和字体 - 一行2列 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">字号</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                value={config.contentFontSize ?? 14}
                onChange={(e) => updateConfig(component.id, { ...config, contentFontSize: parseInt(e.target.value) || 14 })}
              />
            </div>
            <div>
              <select
                className="designer-input w-full"
                value={config.contentFontFamily || 'inherit'}
                onChange={(e) => updateConfig(component.id, { ...config, contentFontFamily: e.target.value })}
              >
                <option value="inherit">继承</option>
                <option value="sans-serif">无衬线</option>
                <option value="serif">衬线</option>
                <option value="monospace">等宽</option>
                <option value="Arial">Arial</option>
                <option value="Microsoft YaHei">微软雅黑</option>
                <option value="SimSun">宋体</option>
              </select>
            </div>
          </div>
          {/* 颜色和透明度 - 一行2列 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-1.5">
              <input
                type="color"
                className="w-4 h-4 rounded cursor-pointer border border-gray-200"
                value={config.contentColor || '#111827'}
                onChange={(e) => updateConfig(component.id, { ...config, contentColor: e.target.value })}
              />
              <input
                type="text"
                className="designer-input flex-1"
                value={config.contentColor || '#111827'}
                onChange={(e) => updateConfig(component.id, { ...config, contentColor: e.target.value })}
              />
            </div>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">透明</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                min="0"
                max="100"
                value={Math.round((config.contentOpacity ?? 1) * 100)}
                onChange={(e) => updateConfig(component.id, { ...config, contentOpacity: Number(e.target.value) / 100 })}
              />
            </div>
          </div>
          {/* 加粗开关 */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">加粗</span>
            <button
              className={`w-9 h-5 rounded-full transition-colors ${config.contentBold ? 'bg-blue-500' : 'bg-gray-300'}`}
              onClick={() => updateConfig(component.id, { ...config, contentBold: !config.contentBold })}
            >
              <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${config.contentBold ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>
      </div>

      {/* 关联组件配置 */}
      <div className="panel-section">
        <div className="panel-section-title flex items-center gap-1.5">
          <Link2 size={11} />
          关联组件
        </div>
        <div className="text-xs text-gray-500 mb-2">
          选择日期范围要控制的图表组件
        </div>
        <div className="space-y-1.5 max-h-48 overflow-y-auto border border-gray-200 rounded-md p-2">
          {chartComponents.length === 0 ? (
            <div className="text-xs text-gray-400 py-2">暂无可关联的图表组件</div>
          ) : (
            chartComponents.map(comp => (
              <label
                key={comp.id}
                className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded"
              >
                <input
                  type="checkbox"
                  checked={config.linkedComponents?.includes(comp.id) || false}
                  onChange={(e) => handleLinkedComponentsChange(comp.id, e.target.checked)}
                  className="w-3.5 h-3.5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-xs text-gray-700">{comp.name || comp.type}</span>
              </label>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
