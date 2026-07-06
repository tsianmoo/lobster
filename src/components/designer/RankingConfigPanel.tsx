'use client';

import { useState, useEffect } from 'react';
import type { RankingConfig } from '@/types/designer';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { ColorPicker } from '@/components/ui/color-picker';

interface RankingConfigPanelProps {
  component: any;
  updateConfig: (id: string, config: any) => void;
  showDataSource?: boolean;
}

interface DataTable {
  id: string;
  name: string;
  columns: string[];
}

// 在函数外部定义组件，避免每次渲染时创建新组件
const Section = ({ id, title, children, expandedSections, toggleSection }: { 
  id: string; 
  title: string; 
  children: React.ReactNode;
  expandedSections: Record<string, boolean>;
  toggleSection: (id: string) => void;
}) => (
  <div className="border rounded-lg overflow-hidden" style={{ borderColor: '#e5e7eb' }}>
    <button
      onClick={() => toggleSection(id)}
      className="w-full px-3 py-2 flex items-center justify-between text-sm font-medium hover:bg-gray-50"
      style={{ background: '#f9fafb' }}
    >
      <span>{title}</span>
      {expandedSections[id] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
    </button>
    {expandedSections[id] && (
      <div className="p-3 space-y-3 border-t" style={{ borderColor: '#e5e7eb' }}>
        {children}
      </div>
    )}
  </div>
);

const Label = ({ children }: { children: React.ReactNode }) => (
  <label className="block text-xs font-medium mb-1">{children}</label>
);

const Input = ({ value, onChange, type = 'number', min, max, placeholder, className = '' }: any) => (
  <input
    type={type}
    className={`w-full px-2 py-1.5 text-sm border rounded ${className}`}
    style={{ borderColor: '#e5e7eb' }}
    value={value}
    onChange={onChange}
    min={min}
    max={max}
    placeholder={placeholder}
  />
);

const Select = ({ value, onChange, children }: any) => (
  <select
    className="w-full px-2 py-1.5 text-sm border rounded"
    style={{ borderColor: '#e5e7eb' }}
    value={value}
    onChange={onChange}
  >
    {children}
  </select>
);

const ColorInput = ({ value, onChange, label = '颜色' }: any) => (
  <ColorPicker
    value={value}
    onChange={(color) => onChange({ target: { value: color } })}
    label={label}
    showOpacity={false}
  />
);

const OpacitySlider = ({ value, onChange }: any) => (
  <input
    type="range"
    className="w-full"
    value={(value ?? 1) * 100}
    onChange={(e) => onChange(parseInt(e.target.value) / 100)}
    min={0}
    max={100}
  />
);

const FontWeightSelect = ({ value, onChange }: any) => (
  <Select value={value} onChange={onChange}>
    <option value={400}>正常</option>
    <option value={500}>中等</option>
    <option value={600}>半粗</option>
    <option value={700}>粗体</option>
  </Select>
);

export function RankingConfigPanel({ component, updateConfig, showDataSource = false }: RankingConfigPanelProps) {
  const config = component.config as RankingConfig;
  const [tables, setTables] = useState<DataTable[]>([]);
  const [selectedTable, setSelectedTable] = useState<DataTable | null>(null);

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    dataSource: true,
    display: true,
    scroll: true,
    rankStyle: false,
    imageStyle: false,
    nameStyle: false,
    valueStyle: false,
    progressBarStyle: false,
    rowStyle: false,
    containerStyle: false,
  });

  useEffect(() => {
    fetch('/api/data-tables')
      .then(res => res.json())
      .then(data => {
        const tableList = data.data || data.tables || [];
        setTables(tableList);
        const dsTableId = config.dataSource?.tableConfig?.tableId;
        if (dsTableId) {
          const table = tableList.find((t: DataTable) => t.id === dsTableId);
          if (table) setSelectedTable(table);
        }
      })
      .catch(err => console.error('Failed to fetch tables:', err));
  }, []);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const updateNested = (path: string, key: string, value: any) => {
    const current = (config as any)[path] || {};
    updateConfig(component.id, { ...config, [path]: { ...current, [key]: value } });
  };

  const handleTableSelect = (tableId: string) => {
    const table = tables.find(t => t.id === tableId);
    setSelectedTable(table || null);
    updateConfig(component.id, {
      ...config,
      dataSource: { type: 'table', tableConfig: { tableId, xAxisField: '', yAxisFields: [] } },
      nameField: '',
      valueField: '',
      imageField: '',
    });
  };

  return (
    <div className="space-y-4">
      {/* 数据源配置 - 仅在数据源 tab 显示 */}
      {showDataSource && (
        <Section id="dataSource" title="数据源配置" expandedSections={expandedSections} toggleSection={toggleSection}>
          <div>
            <Label>数据表</Label>
            <Select
              value={selectedTable?.id || ''}
              onChange={(e: any) => handleTableSelect(e.target.value)}
            >
              <option value="">选择数据表</option>
              {tables.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </Select>
          </div>
          {selectedTable && (
            <>
              <div>
                <Label>名称字段</Label>
                <Select
                  value={config.nameField || ''}
                  onChange={(e: any) => updateConfig(component.id, { ...config, nameField: e.target.value })}
                >
                  <option value="">选择字段</option>
                  {selectedTable.columns.map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>数值字段</Label>
                <Select
                  value={config.valueField || ''}
                  onChange={(e: any) => updateConfig(component.id, { ...config, valueField: e.target.value })}
                >
                  <option value="">选择字段</option>
                  {selectedTable.columns.map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>图片字段（可选）</Label>
                <Select
                  value={config.imageField || ''}
                  onChange={(e: any) => updateConfig(component.id, { ...config, imageField: e.target.value })}
                >
                  <option value="">选择字段</option>
                  {selectedTable.columns.map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>排序方式</Label>
                <Select
                  value={config.sortOrder || 'desc'}
                  onChange={(e: any) => updateConfig(component.id, { ...config, sortOrder: e.target.value })}
                >
                  <option value="desc">降序（从高到低）</option>
                  <option value="asc">升序（从低到高）</option>
                </Select>
              </div>
              <div>
                <Label>显示数量</Label>
                <Input
                  type="number"
                  value={config.displayCount || 10}
                  onChange={(e: any) => updateConfig(component.id, { ...config, displayCount: parseInt(e.target.value) || 10 })}
                  min={1}
                />
              </div>
            </>
          )}
        </Section>
      )}

      {/* 样式配置 - 仅在样式 tab 显示 */}
      {!showDataSource && (
        <>
          {/* 显示配置 */}
          <Section id="display" title="显示配置" expandedSections={expandedSections} toggleSection={toggleSection}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium">显示排名</span>
          <input
            type="checkbox"
            checked={config.showRank !== false}
            onChange={(e) => updateConfig(component.id, { ...config, showRank: e.target.checked })}
          />
        </div>
        <div>
          <Label>排名前缀</Label>
          <Input
            type="text"
            value={config.rankPrefix || ''}
            onChange={(e: any) => updateConfig(component.id, { ...config, rankPrefix: e.target.value })}
            placeholder="如：TOP"
          />
        </div>
      </Section>

      {/* 滚动配置 */}
      <Section id="scroll" title="滚动配置" expandedSections={expandedSections} toggleSection={toggleSection}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium">自动滚动</span>
          <input
            type="checkbox"
            checked={config.autoScroll || false}
            onChange={(e) => updateConfig(component.id, { ...config, autoScroll: e.target.checked })}
          />
        </div>
        {config.autoScroll && (
          <div>
            <Label>滚动速度（像素/秒）</Label>
            <Input
              type="number"
              value={config.scrollSpeed || 30}
              onChange={(e: any) => updateConfig(component.id, { ...config, scrollSpeed: parseInt(e.target.value) || 30 })}
              min={10}
              max={200}
            />
          </div>
        )}
      </Section>

      {/* 排名样式 */}
      <Section id="rankStyle" title="排名样式" expandedSections={expandedSections} toggleSection={toggleSection}>
        <div>
          <Label>字号</Label>
          <Input
            value={config.rankStyle?.fontSize || 14}
            onChange={(e: any) => updateNested('rankStyle', 'fontSize', parseInt(e.target.value) || 14)}
            min={8}
            max={48}
          />
        </div>
        <div>
          <Label>颜色</Label>
          <ColorInput
            value={config.rankStyle?.color || '#6b7280'}
            onChange={(e: any) => updateNested('rankStyle', 'color', e.target.value)}
          />
        </div>
        <div>
          <Label>透明度</Label>
          <OpacitySlider
            value={config.rankStyle?.opacity}
            onChange={(v: number) => updateNested('rankStyle', 'opacity', v)}
          />
        </div>
        <div>
          <Label>字重</Label>
          <FontWeightSelect
            value={config.rankStyle?.fontWeight || 600}
            onChange={(e: any) => updateNested('rankStyle', 'fontWeight', parseInt(e.target.value))}
          />
        </div>
        <div>
          <Label>宽度</Label>
          <Input
            value={config.rankStyle?.width || 40}
            onChange={(e: any) => updateNested('rankStyle', 'width', parseInt(e.target.value) || 40)}
            min={20}
            max={100}
          />
        </div>
        <div>
          <Label>前几名特殊颜色数量</Label>
          <Input
            value={config.rankStyle?.topCount || 3}
            onChange={(e: any) => updateNested('rankStyle', 'topCount', parseInt(e.target.value) || 3)}
            min={0}
            max={10}
          />
        </div>
        {(config.rankStyle?.topCount ?? 3) > 0 && (
          <div>
            <Label>前几名颜色（逗号分隔）</Label>
            <Input
              type="text"
              value={(config.rankStyle?.topColors || ['#ef4444', '#f97316', '#eab308']).join(',')}
              onChange={(e: any) => updateNested('rankStyle', 'topColors', e.target.value.split(',').map((c: string) => c.trim()))}
              placeholder="#ef4444,#f97316,#eab308"
            />
          </div>
        )}
      </Section>

      {/* 图片样式 */}
      <Section id="imageStyle" title="图片样式" expandedSections={expandedSections} toggleSection={toggleSection}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium">显示图片</span>
          <input
            type="checkbox"
            checked={config.imageStyle?.show !== false}
            onChange={(e) => updateNested('imageStyle', 'show', e.target.checked)}
          />
        </div>
        <div>
          <Label>宽度</Label>
          <Input
            value={config.imageStyle?.width || 40}
            onChange={(e: any) => updateNested('imageStyle', 'width', parseInt(e.target.value) || 40)}
            min={20}
            max={200}
          />
        </div>
        <div>
          <Label>高度</Label>
          <Input
            value={config.imageStyle?.height || 40}
            onChange={(e: any) => updateNested('imageStyle', 'height', parseInt(e.target.value) || 40)}
            min={20}
            max={200}
          />
        </div>
        <div>
          <Label>圆角</Label>
          <Input
            value={config.imageStyle?.borderRadius || 4}
            onChange={(e: any) => updateNested('imageStyle', 'borderRadius', parseInt(e.target.value) || 4)}
            min={0}
            max={100}
          />
        </div>
        <div>
          <Label>边框宽度</Label>
          <Input
            value={config.imageStyle?.borderWidth || 0}
            onChange={(e: any) => updateNested('imageStyle', 'borderWidth', parseInt(e.target.value) || 0)}
            min={0}
            max={10}
          />
        </div>
        <div>
          <Label>边框颜色</Label>
          <ColorInput
            value={config.imageStyle?.borderColor || '#e5e7eb'}
            onChange={(e: any) => updateNested('imageStyle', 'borderColor', e.target.value)}
          />
        </div>
      </Section>

      {/* 名称文本样式 */}
      <Section id="nameStyle" title="名称文本样式" expandedSections={expandedSections} toggleSection={toggleSection}>
        <div>
          <Label>字号</Label>
          <Input
            value={config.nameStyle?.fontSize || 14}
            onChange={(e: any) => updateNested('nameStyle', 'fontSize', parseInt(e.target.value) || 14)}
            min={8}
            max={48}
          />
        </div>
        <div>
          <Label>颜色</Label>
          <ColorInput
            value={config.nameStyle?.color || '#111827'}
            onChange={(e: any) => updateNested('nameStyle', 'color', e.target.value)}
          />
        </div>
        <div>
          <Label>透明度</Label>
          <OpacitySlider
            value={config.nameStyle?.opacity}
            onChange={(v: number) => updateNested('nameStyle', 'opacity', v)}
          />
        </div>
        <div>
          <Label>字重</Label>
          <FontWeightSelect
            value={config.nameStyle?.fontWeight || 400}
            onChange={(e: any) => updateNested('nameStyle', 'fontWeight', parseInt(e.target.value))}
          />
        </div>
        <div>
          <Label>最大宽度</Label>
          <Input
            value={config.nameStyle?.maxWidth || 200}
            onChange={(e: any) => updateNested('nameStyle', 'maxWidth', parseInt(e.target.value) || 200)}
            min={50}
            max={500}
          />
        </div>
      </Section>

      {/* 数值文本样式 */}
      <Section id="valueStyle" title="数值文本样式" expandedSections={expandedSections} toggleSection={toggleSection}>
        <div>
          <Label>字号</Label>
          <Input
            value={config.valueStyle?.fontSize || 14}
            onChange={(e: any) => updateNested('valueStyle', 'fontSize', parseInt(e.target.value) || 14)}
            min={8}
            max={48}
          />
        </div>
        <div>
          <Label>颜色</Label>
          <ColorInput
            value={config.valueStyle?.color || '#111827'}
            onChange={(e: any) => updateNested('valueStyle', 'color', e.target.value)}
          />
        </div>
        <div>
          <Label>透明度</Label>
          <OpacitySlider
            value={config.valueStyle?.opacity}
            onChange={(v: number) => updateNested('valueStyle', 'opacity', v)}
          />
        </div>
        <div>
          <Label>字重</Label>
          <FontWeightSelect
            value={config.valueStyle?.fontWeight || 600}
            onChange={(e: any) => updateNested('valueStyle', 'fontWeight', parseInt(e.target.value))}
          />
        </div>
        <div>
          <Label>对齐方式</Label>
          <Select
            value={config.valueStyle?.align || 'right'}
            onChange={(e: any) => updateNested('valueStyle', 'align', e.target.value)}
          >
            <option value="left">左对齐</option>
            <option value="center">居中</option>
            <option value="right">右对齐</option>
          </Select>
        </div>
        <div>
          <Label>小数位数</Label>
          <Input
            value={config.valueStyle?.decimals ?? 0}
            onChange={(e: any) => updateNested('valueStyle', 'decimals', parseInt(e.target.value) || 0)}
            min={0}
            max={10}
          />
        </div>
        <div>
          <Label>前缀</Label>
          <Input
            type="text"
            value={config.valueStyle?.prefix || ''}
            onChange={(e: any) => updateNested('valueStyle', 'prefix', e.target.value)}
            placeholder="如：¥"
          />
        </div>
        <div>
          <Label>后缀</Label>
          <Input
            type="text"
            value={config.valueStyle?.suffix || ''}
            onChange={(e: any) => updateNested('valueStyle', 'suffix', e.target.value)}
            placeholder="如：元"
          />
        </div>
      </Section>

      {/* 进度条样式 */}
      <Section id="progressBarStyle" title="进度条样式" expandedSections={expandedSections} toggleSection={toggleSection}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium">显示进度条</span>
          <input
            type="checkbox"
            checked={config.progressBarStyle?.show !== false}
            onChange={(e) => updateNested('progressBarStyle', 'show', e.target.checked)}
          />
        </div>
        <div>
          <Label>高度</Label>
          <Input
            value={config.progressBarStyle?.height || 6}
            onChange={(e: any) => updateNested('progressBarStyle', 'height', parseInt(e.target.value) || 6)}
            min={2}
            max={30}
          />
        </div>
        <div>
          <Label>背景颜色</Label>
          <ColorInput
            value={config.progressBarStyle?.backgroundColor || '#e5e7eb'}
            onChange={(e: any) => updateNested('progressBarStyle', 'backgroundColor', e.target.value)}
          />
        </div>
        <div>
          <Label>背景透明度</Label>
          <OpacitySlider
            value={config.progressBarStyle?.backgroundOpacity}
            onChange={(v: number) => updateNested('progressBarStyle', 'backgroundOpacity', v)}
          />
        </div>
        <div>
          <Label>进度条颜色</Label>
          <ColorInput
            value={config.progressBarStyle?.barColor || '#3b82f6'}
            onChange={(e: any) => updateNested('progressBarStyle', 'barColor', e.target.value)}
          />
        </div>
        <div>
          <Label>进度条透明度</Label>
          <OpacitySlider
            value={config.progressBarStyle?.barOpacity}
            onChange={(v: number) => updateNested('progressBarStyle', 'barOpacity', v)}
          />
        </div>
        <div>
          <Label>圆角</Label>
          <Input
            value={config.progressBarStyle?.borderRadius || 3}
            onChange={(e: any) => updateNested('progressBarStyle', 'borderRadius', parseInt(e.target.value) || 3)}
            min={0}
            max={15}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium">使用渐变色</span>
          <input
            type="checkbox"
            checked={config.progressBarStyle?.gradient || false}
            onChange={(e) => updateNested('progressBarStyle', 'gradient', e.target.checked)}
          />
        </div>
        {config.progressBarStyle?.gradient && (
          <div>
            <Label>渐变色（逗号分隔）</Label>
            <Input
              type="text"
              value={(config.progressBarStyle?.gradientColors || ['#3b82f6', '#8b5cf6']).join(',')}
              onChange={(e: any) => updateNested('progressBarStyle', 'gradientColors', e.target.value.split(',').map((c: string) => c.trim()))}
              placeholder="#3b82f6,#8b5cf6"
            />
          </div>
        )}
      </Section>

      {/* 行样式 */}
      <Section id="rowStyle" title="行样式" expandedSections={expandedSections} toggleSection={toggleSection}>
        <div>
          <Label>行高</Label>
          <Input
            value={config.rowStyle?.height || 48}
            onChange={(e: any) => updateNested('rowStyle', 'height', parseInt(e.target.value) || 48)}
            min={30}
            max={120}
          />
        </div>
        <div>
          <Label>行间距</Label>
          <Input
            value={config.rowStyle?.gap || 4}
            onChange={(e: any) => updateNested('rowStyle', 'gap', parseInt(e.target.value) || 4)}
            min={0}
            max={20}
          />
        </div>
        <div>
          <Label>内边距</Label>
          <Input
            value={config.rowStyle?.padding || 8}
            onChange={(e: any) => updateNested('rowStyle', 'padding', parseInt(e.target.value) || 8)}
            min={0}
            max={30}
          />
        </div>
        <div>
          <Label>背景颜色</Label>
          <ColorInput
            value={config.rowStyle?.backgroundColor || '#ffffff'}
            onChange={(e: any) => updateNested('rowStyle', 'backgroundColor', e.target.value)}
          />
        </div>
        <div>
          <Label>背景透明度</Label>
          <OpacitySlider
            value={config.rowStyle?.backgroundOpacity}
            onChange={(v: number) => updateNested('rowStyle', 'backgroundOpacity', v)}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium">显示底部分割线</span>
          <input
            type="checkbox"
            checked={config.rowStyle?.borderBottom !== false}
            onChange={(e) => updateNested('rowStyle', 'borderBottom', e.target.checked)}
          />
        </div>
        {config.rowStyle?.borderBottom !== false && (
          <>
            <div>
              <Label>分割线颜色</Label>
              <ColorInput
                value={config.rowStyle?.borderBottomColor || '#f3f4f6'}
                onChange={(e: any) => updateNested('rowStyle', 'borderBottomColor', e.target.value)}
              />
            </div>
            <div>
              <Label>分割线透明度</Label>
              <OpacitySlider
                value={config.rowStyle?.borderBottomOpacity}
                onChange={(v: number) => updateNested('rowStyle', 'borderBottomOpacity', v)}
              />
            </div>
          </>
        )}
      </Section>

      {/* 容器样式 */}
      <Section id="containerStyle" title="容器样式" expandedSections={expandedSections} toggleSection={toggleSection}>
        <div>
          <Label>背景颜色</Label>
          <ColorInput
            value={config.containerStyle?.backgroundColor || '#ffffff'}
            onChange={(e: any) => updateNested('containerStyle', 'backgroundColor', e.target.value)}
          />
        </div>
        <div>
          <Label>背景透明度</Label>
          <OpacitySlider
            value={config.containerStyle?.backgroundOpacity}
            onChange={(v: number) => updateNested('containerStyle', 'backgroundOpacity', v)}
          />
        </div>
        <div>
          <Label>圆角</Label>
          <Input
            value={config.containerStyle?.borderRadius || 8}
            onChange={(e: any) => updateNested('containerStyle', 'borderRadius', parseInt(e.target.value) || 8)}
            min={0}
            max={30}
          />
        </div>
        <div>
          <Label>内边距</Label>
          <Input
            value={config.containerStyle?.padding || 12}
            onChange={(e: any) => updateNested('containerStyle', 'padding', parseInt(e.target.value) || 12)}
            min={0}
            max={40}
          />
        </div>
        <div>
          <Label>边框宽度</Label>
          <Input
            value={config.containerStyle?.borderWidth || 0}
            onChange={(e: any) => updateNested('containerStyle', 'borderWidth', parseInt(e.target.value) || 0)}
            min={0}
            max={10}
          />
        </div>
        <div>
          <Label>边框颜色</Label>
          <ColorInput
            value={config.containerStyle?.borderColor || '#e5e7eb'}
            onChange={(e: any) => updateNested('containerStyle', 'borderColor', e.target.value)}
          />
        </div>
        <div>
          <Label>边框透明度</Label>
          <OpacitySlider
            value={config.containerStyle?.borderOpacity}
            onChange={(v: number) => updateNested('containerStyle', 'borderOpacity', v)}
          />
        </div>
      </Section>
        </>
      )}
    </div>
  );
}
