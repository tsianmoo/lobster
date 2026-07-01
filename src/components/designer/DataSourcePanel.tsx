'use client';

import { useState, useEffect } from 'react';
import { useDesignerStore } from '@/store/designer-store';
import { Database, Plus, Trash2, Edit2, Check, X, Filter, Link2 } from 'lucide-react';
import type { DataSourceConfig, DataSourceType, ComponentConfig, DimensionItem, MeasureItem, FieldFilter, FilterOperator } from '@/types/designer';

interface DataTable {
  id: string;
  name: string;
  fileName: string;
  columns: string[];
  rowCount: number;
}

interface DataSourcePanelProps {
  componentId: string;
  config: ComponentConfig;
  componentType?: string;
}

// 生成唯一ID
const generateId = () => `field_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

export function DataSourcePanel({ componentId, config, componentType }: DataSourcePanelProps) {
  const updateComponentConfig = useDesignerStore((s) => s.updateComponentConfig);
  const components = useDesignerStore((s) => s.components);
  const isPreview = useDesignerStore((s) => s.isPreview);
  
  const dataSource = (config as any).dataSource as DataSourceConfig | undefined;
  
  const [tables, setTables] = useState<DataTable[]>([]);
  const [selectedTable, setSelectedTable] = useState<DataTable | null>(null);
  
  const [localConfig, setLocalConfig] = useState<DataSourceConfig>(
    dataSource || {
      type: 'static',
      staticData: (config as any).data || [],
      refreshInterval: 0,
    }
  );

  // 编辑状态
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editingAlias, setEditingAlias] = useState('');
  const [showFilterModal, setShowFilterModal] = useState<string | null>(null);
  const [tempFilter, setTempFilter] = useState<FieldFilter>({ field: '', operator: 'eq', value: '' });

  // Fetch available tables
  useEffect(() => {
    const fetchTables = async () => {
      try {
        const res = await fetch('/api/data-tables');
        const data = await res.json();
        if (data.success) {
          setTables(data.data);
        }
      } catch (err) {
        console.error('Failed to fetch tables:', err);
      }
    };
    fetchTables();
  }, []);

  // 获取当前选中的表
  useEffect(() => {
    const tableId = localConfig.tableConfig?.tableId;
    if (tableId) {
      const table = tables.find(t => t.id === tableId);
      setSelectedTable(table || null);
    } else {
      setSelectedTable(null);
    }
  }, [localConfig.tableConfig?.tableId, tables]);

  const updateDataSource = (updates: Partial<DataSourceConfig>) => {
    const newConfig = { ...localConfig, ...updates };
    setLocalConfig(newConfig);
    
    updateComponentConfig(componentId, {
      ...config,
      dataSource: newConfig,
    } as any);
  };

  const handleTypeChange = (type: DataSourceType) => {
    updateDataSource({ type });
  };

  const handleTableChange = (tableId: string) => {
    const table = tables.find(t => t.id === tableId);
    updateDataSource({
      tableConfig: {
        tableId,
        xAxisField: '',
        yAxisFields: [],
        dimensions: [],
        measures: [],
      },
    });
  };

  // 添加维度
  const addDimension = (field: string) => {
    const currentDimensions = localConfig.tableConfig?.dimensions || [];
    const newDimension: DimensionItem = {
      id: generateId(),
      field,
      aggregation: 'none',
    };
    updateDataSource({
      tableConfig: {
        ...localConfig.tableConfig!,
        dimensions: [...currentDimensions, newDimension],
      },
    });
  };

  // 添加度量
  const addMeasure = (field: string) => {
    const currentMeasures = localConfig.tableConfig?.measures || [];
    const newMeasure: MeasureItem = {
      id: generateId(),
      field,
      aggregation: 'sum',
    };
    updateDataSource({
      tableConfig: {
        ...localConfig.tableConfig!,
        measures: [...currentMeasures, newMeasure],
      },
    });
  };

  // 删除维度
  const removeDimension = (id: string) => {
    const currentDimensions = localConfig.tableConfig?.dimensions || [];
    updateDataSource({
      tableConfig: {
        ...localConfig.tableConfig!,
        dimensions: currentDimensions.filter(d => d.id !== id),
      },
    });
  };

  // 删除度量
  const removeMeasure = (id: string) => {
    const currentMeasures = localConfig.tableConfig?.measures || [];
    updateDataSource({
      tableConfig: {
        ...localConfig.tableConfig!,
        measures: currentMeasures.filter(m => m.id !== id),
      },
    });
  };

  // 更新维度
  const updateDimension = (id: string, updates: Partial<DimensionItem>) => {
    const currentDimensions = localConfig.tableConfig?.dimensions || [];
    updateDataSource({
      tableConfig: {
        ...localConfig.tableConfig!,
        dimensions: currentDimensions.map(d => d.id === id ? { ...d, ...updates } : d),
      },
    });
  };

  // 更新度量
  const updateMeasure = (id: string, updates: Partial<MeasureItem>) => {
    const currentMeasures = localConfig.tableConfig?.measures || [];
    updateDataSource({
      tableConfig: {
        ...localConfig.tableConfig!,
        measures: currentMeasures.map(m => m.id === id ? { ...m, ...updates } : m),
      },
    });
  };

  // 保存别名
  const saveAlias = (type: 'dimension' | 'measure', id: string) => {
    if (type === 'dimension') {
      updateDimension(id, { alias: editingAlias });
    } else {
      updateMeasure(id, { alias: editingAlias });
    }
    setEditingField(null);
    setEditingAlias('');
  };

  // 保存过滤条件
  const saveFilter = (type: 'dimension' | 'measure', id: string, field: string) => {
    const filter: FieldFilter = { ...tempFilter, field };
    if (type === 'dimension') {
      updateDimension(id, { filter });
    } else {
      updateMeasure(id, { filter });
    }
    setShowFilterModal(null);
  };

  const dimensions = localConfig.tableConfig?.dimensions || [];
  const measures = localConfig.tableConfig?.measures || [];

  return (
    <div className="panel-section">
      <div className="panel-section-title flex items-center gap-1.5">
        <Database size={11} />
        数据源配置
      </div>

      <div className="space-y-3">
        {/* Data source type selector */}
        <div>
          <label className="designer-label">数据类型</label>
          <div className="flex gap-1">
            <button
              className={`designer-btn flex-1 !h-7 ${
                localConfig.type === 'static' ? 'designer-btn-primary' : 'designer-btn-ghost'
              }`}
              onClick={() => handleTypeChange('static')}
            >
              静态数据
            </button>
            <button
              className={`designer-btn flex-1 !h-7 ${
                localConfig.type === 'table' ? 'designer-btn-primary' : 'designer-btn-ghost'
              }`}
              onClick={() => handleTypeChange('table')}
            >
              数据表
            </button>
            <button
              className={`designer-btn flex-1 !h-7 ${
                localConfig.type === 'api' ? 'designer-btn-primary' : 'designer-btn-ghost'
              }`}
              onClick={() => handleTypeChange('api')}
            >
              API
            </button>
          </div>
        </div>

        {/* Table data source */}
        {localConfig.type === 'table' && (
          <>
            <div>
              <label className="designer-label">选择数据表</label>
              <select
                className="designer-select"
                value={localConfig.tableConfig?.tableId || ''}
                onChange={(e) => handleTableChange(e.target.value)}
              >
                <option value="">请选择数据表</option>
                {tables.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.rowCount}行)
                  </option>
                ))}
              </select>
            </div>

            {selectedTable && (
              <>
                {/* 字段列表 */}
                <div>
                  <label className="designer-label">字段列表（点击添加）</label>
                  <div className="border border-gray-200 rounded p-2 max-h-40 overflow-y-auto bg-gray-50">
                    {selectedTable.columns.map(col => (
                      <div key={col} className="flex items-center justify-between py-1 px-2 hover:bg-white rounded text-xs group">
                        <span className="font-medium">{col}</span>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => addDimension(col)}
                            className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 text-[10px]"
                            title="添加为维度"
                          >
                            +维度
                          </button>
                          <button
                            onClick={() => addMeasure(col)}
                            className="px-2 py-0.5 bg-green-100 text-green-700 rounded hover:bg-green-200 text-[10px]"
                            title="添加为度量"
                          >
                            +度量
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 维度框 */}
                <div>
                  <label className="designer-label flex items-center gap-1">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    维度（{dimensions.length}）
                  </label>
                  {dimensions.length === 0 ? (
                    <div className="text-xs text-gray-400 text-center py-3 border border-dashed border-gray-300 rounded">
                      暂无维度，点击上方字段添加
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {dimensions.map(dim => (
                        <div key={dim.id} className="flex items-center gap-1 p-1.5 bg-blue-50 border border-blue-200 rounded text-xs">
                          {editingField === `dim_${dim.id}` ? (
                            <input
                              type="text"
                              value={editingAlias}
                              onChange={(e) => setEditingAlias(e.target.value)}
                              onBlur={() => saveAlias('dimension', dim.id)}
                              onKeyDown={(e) => e.key === 'Enter' && saveAlias('dimension', dim.id)}
                              className="flex-1 px-1 py-0.5 border border-blue-300 rounded text-xs"
                              autoFocus
                              placeholder={dim.field}
                            />
                          ) : (
                            <span className="flex-1 font-medium truncate" title={dim.alias || dim.field}>
                              {dim.alias || dim.field}
                            </span>
                          )}
                          
                          <select
                            value={dim.aggregation || 'none'}
                            onChange={(e) => updateDimension(dim.id, { aggregation: e.target.value as any })}
                            className="px-1 py-0.5 border border-blue-200 rounded text-[10px] bg-white"
                          >
                            <option value="none">原值</option>
                            <option value="count">计数</option>
                            <option value="distinctCount">去重</option>
                          </select>

                          <select
                            value={dim.sortOrder || ''}
                            onChange={(e) => updateDimension(dim.id, { sortOrder: e.target.value as any })}
                            className="px-1 py-0.5 border border-blue-200 rounded text-[10px] bg-white"
                          >
                            <option value="">排序</option>
                            <option value="asc">↑升序</option>
                            <option value="desc">↓降序</option>
                          </select>

                          <button
                            onClick={() => {
                              setShowFilterModal(`dim_${dim.id}`);
                              setTempFilter(dim.filter || { field: dim.field, operator: 'eq', value: '' });
                            }}
                            className={`p-1 rounded ${dim.filter ? 'bg-orange-200 text-orange-700' : 'hover:bg-blue-100'}`}
                            title="过滤"
                          >
                            <Filter size={10} />
                          </button>

                          <button
                            onClick={() => {
                              setEditingField(`dim_${dim.id}`);
                              setEditingAlias(dim.alias || '');
                            }}
                            className="p-1 hover:bg-blue-100 rounded"
                            title="编辑别名"
                          >
                            <Edit2 size={10} />
                          </button>

                          <button
                            onClick={() => removeDimension(dim.id)}
                            className="p-1 hover:bg-red-100 text-red-500 rounded"
                            title="删除"
                          >
                            <Trash2 size={10} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 度量框 */}
                <div>
                  <label className="designer-label flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    度量（{measures.length}）
                  </label>
                  {measures.length === 0 ? (
                    <div className="text-xs text-gray-400 text-center py-3 border border-dashed border-gray-300 rounded">
                      暂无度量，点击上方字段添加
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {measures.map(mea => (
                        <div key={mea.id} className="flex items-center gap-1 p-1.5 bg-green-50 border border-green-200 rounded text-xs">
                          {editingField === `mea_${mea.id}` ? (
                            <input
                              type="text"
                              value={editingAlias}
                              onChange={(e) => setEditingAlias(e.target.value)}
                              onBlur={() => saveAlias('measure', mea.id)}
                              onKeyDown={(e) => e.key === 'Enter' && saveAlias('measure', mea.id)}
                              className="flex-1 px-1 py-0.5 border border-green-300 rounded text-xs"
                              autoFocus
                              placeholder={mea.field}
                            />
                          ) : (
                            <span className="flex-1 font-medium truncate" title={mea.alias || mea.field}>
                              {mea.alias || mea.field}
                            </span>
                          )}
                          
                          <select
                            value={mea.aggregation}
                            onChange={(e) => updateMeasure(mea.id, { aggregation: e.target.value as any })}
                            className="px-1 py-0.5 border border-green-200 rounded text-[10px] bg-white"
                          >
                            <option value="sum">求和</option>
                            <option value="avg">平均</option>
                            <option value="max">最大</option>
                            <option value="min">最小</option>
                            <option value="count">计数</option>
                          </select>

                          <button
                            onClick={() => {
                              setShowFilterModal(`mea_${mea.id}`);
                              setTempFilter(mea.filter || { field: mea.field, operator: 'eq', value: '' });
                            }}
                            className={`p-1 rounded ${mea.filter ? 'bg-orange-200 text-orange-700' : 'hover:bg-green-100'}`}
                            title="过滤"
                          >
                            <Filter size={10} />
                          </button>

                          <button
                            onClick={() => {
                              setEditingField(`mea_${mea.id}`);
                              setEditingAlias(mea.alias || '');
                            }}
                            className="p-1 hover:bg-green-100 rounded"
                            title="编辑别名"
                          >
                            <Edit2 size={10} />
                          </button>

                          <button
                            onClick={() => removeMeasure(mea.id)}
                            className="p-1 hover:bg-red-100 text-red-500 rounded"
                            title="删除"
                          >
                            <Trash2 size={10} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="designer-label">数据行数限制（0 = 全部）</label>
                  <input
                    type="number"
                    className="designer-input"
                    value={localConfig.tableConfig?.limit || 0}
                    onChange={(e) => {
                      updateDataSource({
                        tableConfig: {
                          ...localConfig.tableConfig!,
                          limit: Number(e.target.value) || 0,
                        },
                      });
                    }}
                    min="0"
                  />
                </div>
              </>
            )}
          </>
        )}

        {/* Static data editor */}
        {localConfig.type === 'static' && (
          <div>
            <label className="designer-label">数据 (JSON 数组)</label>
            <textarea
              className="designer-input !h-40 py-1.5 resize-none font-mono !text-xs"
              value={JSON.stringify(localConfig.staticData || (config as any).data || [], null, 2)}
              onChange={(e) => {
                try {
                  const parsed = JSON.parse(e.target.value);
                  if (Array.isArray(parsed)) {
                    updateDataSource({ staticData: parsed });
                  }
                } catch {}
              }}
              placeholder='[{"name": "示例", "value": 100}]'
            />
          </div>
        )}

        {/* API configuration */}
        {localConfig.type === 'api' && (
          <>
            <div>
              <label className="designer-label">API URL</label>
              <input
                type="text"
                className="designer-input"
                value={localConfig.apiUrl || ''}
                onChange={(e) => updateDataSource({ apiUrl: e.target.value })}
                placeholder="https://api.example.com/data"
              />
            </div>
            <div>
              <label className="designer-label">请求方法</label>
              <select
                className="designer-select"
                value={localConfig.apiMethod || 'GET'}
                onChange={(e) => updateDataSource({ apiMethod: e.target.value as 'GET' | 'POST' })}
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
              </select>
            </div>
          </>
        )}
      </div>

      {/* 关联组件配置 */}
      {components.filter(c => ['filter', 'date-range'].includes(c.type)).length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="panel-section-title flex items-center gap-1.5 mb-2">
            <Link2 size={11} />
            关联组件
          </div>
          <div className="text-xs text-gray-500 mb-2">
            选择要响应的交互组件
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto border border-gray-200 rounded-md p-2">
            {components.filter(c => ['filter', 'date-range'].includes(c.type)).map(comp => {
              const compConfig = comp.config as any;
              const isLinked = compConfig.linkedComponents?.includes(componentId) || false;
              const currentLinked = compConfig.linkedComponents || [];
              const newLinked = isLinked
                ? currentLinked.filter((id: string) => id !== componentId)
                : [...currentLinked, componentId];
              
              return (
                <label
                  key={comp.id}
                  className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded"
                >
                  <input
                    type="checkbox"
                    checked={isLinked}
                    onChange={(e) => {
                      updateComponentConfig(comp.id, { 
                        ...compConfig, 
                        linkedComponents: newLinked 
                      } as any);
                    }}
                    className="w-3.5 h-3.5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-xs text-gray-700">{comp.name || comp.type}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* 过滤条件弹窗 */}
      {showFilterModal && selectedTable && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]">
          <div className="bg-white rounded-lg shadow-xl p-4 w-80">
            <h3 className="text-sm font-medium mb-3">设置过滤条件</h3>
            
            <div className="space-y-3">
              <div>
                <label className="designer-label">操作符</label>
                <select
                  className="designer-select"
                  value={tempFilter.operator}
                  onChange={(e) => setTempFilter({ ...tempFilter, operator: e.target.value as FilterOperator })}
                >
                  <option value="eq">等于</option>
                  <option value="neq">不等于</option>
                  <option value="gt">大于</option>
                  <option value="gte">大于等于</option>
                  <option value="lt">小于</option>
                  <option value="lte">小于等于</option>
                  <option value="contains">包含</option>
                  <option value="startsWith">开头是</option>
                  <option value="endsWith">结尾是</option>
                </select>
              </div>

              <div>
                <label className="designer-label">值</label>
                <input
                  type="text"
                  className="designer-input"
                  value={String(tempFilter.value ?? '')}
                  onChange={(e) => setTempFilter({ ...tempFilter, value: e.target.value })}
                  placeholder="输入过滤值"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button
                onClick={() => {
                  const [type, id] = showFilterModal.split('_');
                  const field = type === 'dim' 
                    ? dimensions.find(d => d.id === id)?.field || ''
                    : measures.find(m => m.id === id)?.field || '';
                  saveFilter(type as 'dimension' | 'measure', id, field);
                }}
                className="flex-1 px-3 py-1.5 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
              >
                确定
              </button>
              <button
                onClick={() => setShowFilterModal(null)}
                className="flex-1 px-3 py-1.5 bg-gray-200 text-gray-700 rounded text-xs hover:bg-gray-300"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
