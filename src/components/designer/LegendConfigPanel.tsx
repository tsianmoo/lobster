'use client';

import { useDesignerStore } from '@/store/designer-store';
import type { LegendConfig, LegendPosition, LegendAlign } from '@/types/designer';
import { List, BarChart3 } from 'lucide-react';

interface LegendConfigPanelProps {
  componentId: string;
  dataKeys: string[]; // 用于自定义图例名称
}

// 图例位置选项
const LEGEND_POSITIONS = {
  top: [
    { value: 'topLeft', label: '↖', title: '顶部居左' },
    { value: 'top', label: '↑', title: '顶部居中' },
    { value: 'topRight', label: '↗', title: '顶部居右' },
  ],
  bottom: [
    { value: 'bottomLeft', label: '↙', title: '底部居左' },
    { value: 'bottom', label: '↓', title: '底部居中' },
    { value: 'bottomRight', label: '↘', title: '底部居右' },
  ],
  left: [
    { value: 'left', label: '←', title: '左侧居中' },
  ],
  right: [
    { value: 'right', label: '→', title: '右侧居中' },
  ],
};

export function LegendConfigPanel({ componentId, dataKeys }: LegendConfigPanelProps) {
  const updateChartStyle = useDesignerStore((s) => s.updateChartStyle);
  const components = useDesignerStore((s) => s.components);
  const component = components.find((c) => c.id === componentId);
  
  if (!component) return null;
  
  const legendConfig: LegendConfig = component.chartStyle.legendConfig || {
    show: true,
    position: 'bottom',
    align: 'center',
    fontSize: 12,
    color: '#6b7280',
    offsetX: 0,
    offsetY: 0,
    customNames: {},
    padding: 8,
    backgroundColor: '#ffffff',
    backgroundOpacity: 1,
    borderColor: '#e5e7eb',
    borderWidth: 1,
    borderStyle: 'solid',
    borderOpacity: 1,
    fontFamily: 'inherit',
    fontWeight: 400,
    textOpacity: 1,
    itemWidth: 60,
    itemHeight: 20,
    iconSize: 14,
  };

  const updateLegend = (updates: Partial<LegendConfig>) => {
    updateChartStyle(componentId, {
      legendConfig: { ...legendConfig, ...updates },
    });
  };

  const updateCustomName = (key: string, name: string) => {
    const customNames = { ...legendConfig.customNames, [key]: name };
    updateLegend({ customNames });
  };

  return (
    <div className="panel-section">
      <div className="panel-section-title flex items-center gap-1.5">
        <List size={11} />
        图例配置
      </div>

      <div className="space-y-3">
        {/* 显示开关 */}
        <div className="flex items-center justify-between">
          <label className="designer-label mb-0">显示图例</label>
          <div
            className={`relative w-9 h-5 rounded-full cursor-pointer transition-colors ${
              legendConfig.show ? 'bg-blue-500' : 'bg-gray-300'
            }`}
            onClick={() => updateLegend({ show: !legendConfig.show })}
          >
            <div
              className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                legendConfig.show ? 'translate-x-4.5' : 'translate-x-0.5'
              }`}
            />
          </div>
        </div>

        {legendConfig.show && (
          <>
            {/* 位置选择 - 分组展示 */}
            <div>
              <label className="designer-label">位置</label>
              <div className="space-y-2">
                {/* 顶部位置 */}
                <div className="flex items-center gap-1">
                  <span className="text-[10px] text-gray-400 w-8">顶部</span>
                  <div className="flex gap-1">
                    {LEGEND_POSITIONS.top.map((pos) => (
                      <button
                        key={pos.value}
                        className={`w-6 h-6 rounded text-[10px] transition-colors ${
                          legendConfig.position === pos.value
                            ? 'bg-blue-500 text-white'
                            : 'bg-[#f0f0f0] text-gray-600 hover:bg-gray-200'
                        }`}
                        onClick={() => updateLegend({ position: pos.value as LegendPosition })}
                        title={pos.title}
                      >
                        {pos.label}
                      </button>
                    ))}
                  </div>
                </div>
                {/* 底部位置 */}
                <div className="flex items-center gap-1">
                  <span className="text-[10px] text-gray-400 w-8">底部</span>
                  <div className="flex gap-1">
                    {LEGEND_POSITIONS.bottom.map((pos) => (
                      <button
                        key={pos.value}
                        className={`w-6 h-6 rounded text-[10px] transition-colors ${
                          legendConfig.position === pos.value
                            ? 'bg-blue-500 text-white'
                            : 'bg-[#f0f0f0] text-gray-600 hover:bg-gray-200'
                        }`}
                        onClick={() => updateLegend({ position: pos.value as LegendPosition })}
                        title={pos.title}
                      >
                        {pos.label}
                      </button>
                    ))}
                  </div>
                </div>
                {/* 左侧位置 */}
                <div className="flex items-center gap-1">
                  <span className="text-[10px] text-gray-400 w-8">左侧</span>
                  <div className="flex gap-1">
                    {LEGEND_POSITIONS.left.map((pos) => (
                      <button
                        key={pos.value}
                        className={`w-6 h-6 rounded text-[10px] transition-colors ${
                          legendConfig.position === pos.value
                            ? 'bg-blue-500 text-white'
                            : 'bg-[#f0f0f0] text-gray-600 hover:bg-gray-200'
                        }`}
                        onClick={() => updateLegend({ position: pos.value as LegendPosition })}
                        title={pos.title}
                      >
                        {pos.label}
                      </button>
                    ))}
                  </div>
                </div>
                {/* 右侧位置 */}
                <div className="flex items-center gap-1">
                  <span className="text-[10px] text-gray-400 w-8">右侧</span>
                  <div className="flex gap-1">
                    {LEGEND_POSITIONS.right.map((pos) => (
                      <button
                        key={pos.value}
                        className={`w-6 h-6 rounded text-[10px] transition-colors ${
                          legendConfig.position === pos.value
                            ? 'bg-blue-500 text-white'
                            : 'bg-[#f0f0f0] text-gray-600 hover:bg-gray-200'
                        }`}
                        onClick={() => updateLegend({ position: pos.value as LegendPosition })}
                        title={pos.title}
                      >
                        {pos.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 字体大小和颜色 */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">字号</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-10"
                  value={legendConfig.fontSize}
                  onChange={(e) => updateLegend({ fontSize: Number(e.target.value) || 12 })}
                  min={8}
                  max={24}
                />
              </div>
              <div className="flex items-center gap-1.5 flex-1">
                <input
                  type="color"
                  className="w-6 h-6 rounded cursor-pointer border border-gray-200"
                  value={legendConfig.color}
                  onChange={(e) => updateLegend({ color: e.target.value })}
                />
                <input
                  type="text"
                  className="designer-input flex-1"
                  value={legendConfig.color}
                  onChange={(e) => updateLegend({ color: e.target.value })}
                />
              </div>
            </div>

            {/* 内边距 */}
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">内边距</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                value={typeof legendConfig.padding === 'number' ? legendConfig.padding : 8}
                onChange={(e) => updateLegend({ padding: Number(e.target.value) || 0 })}
                min={0}
                max={20}
              />
            </div>

            {/* 边框配置 */}
            <div>
              <label className="designer-label">边框</label>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    className="w-5 h-5 rounded cursor-pointer border border-gray-200"
                    value={legendConfig.borderColor || '#e5e7eb'}
                    onChange={(e) => updateLegend({ borderColor: e.target.value })}
                  />
                  <span className="text-[10px] text-gray-500">颜色</span>
                </div>
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">宽度</span>
                  <input
                    type="number"
                    className="designer-input w-full !pl-10"
                    value={legendConfig.borderWidth || 1}
                    onChange={(e) => updateLegend({ borderWidth: Number(e.target.value) || 0 })}
                    min={0}
                    max={5}
                  />
                </div>
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">透明</span>
                  <input
                    type="number"
                    className="designer-input w-full !pl-10"
                    value={Math.round((legendConfig.borderOpacity || 1) * 100)}
                    onChange={(e) => updateLegend({ borderOpacity: (Number(e.target.value) || 0) / 100 })}
                    min={0}
                    max={100}
                  />
                </div>
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">样式</span>
                  <select
                    className="designer-select w-full !pl-10"
                    value={legendConfig.borderStyle || 'solid'}
                    onChange={(e) => updateLegend({ borderStyle: e.target.value as any })}
                  >
                    <option value="solid">实线</option>
                    <option value="dashed">虚线</option>
                    <option value="dotted">点线</option>
                    <option value="none">无</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 文字配置 */}
            <div className="space-y-2">
              <label className="designer-label">文字</label>
              <div className="grid grid-cols-2 gap-2">
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">字重</span>
                  <select
                    className="designer-select w-full !pl-10"
                    value={legendConfig.fontWeight || 400}
                    onChange={(e) => updateLegend({ fontWeight: Number(e.target.value) })}
                  >
                    <option value={300}>细</option>
                    <option value={400}>正常</option>
                    <option value={500}>中等</option>
                    <option value={600}>粗</option>
                    <option value={700}>特粗</option>
                  </select>
                </div>
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">透明度</span>
                  <input
                    type="number"
                    className="designer-input w-full !pl-10"
                    value={Math.round((legendConfig.textOpacity || 1) * 100)}
                    onChange={(e) => updateLegend({ textOpacity: (Number(e.target.value) || 0) / 100 })}
                    min={0}
                    max={100}
                  />
                </div>
              </div>
            </div>

            {/* 图例大小 */}
            <div className="space-y-2">
              <label className="designer-label">图例大小</label>
              <div className="grid grid-cols-3 gap-2">
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">宽</span>
                  <input
                    type="number"
                    className="designer-input w-full !pl-10"
                    value={legendConfig.itemWidth || 60}
                    onChange={(e) => updateLegend({ itemWidth: Number(e.target.value) || 60 })}
                    min={30}
                    max={150}
                  />
                </div>
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">高</span>
                  <input
                    type="number"
                    className="designer-input w-full !pl-10"
                    value={legendConfig.itemHeight || 20}
                    onChange={(e) => updateLegend({ itemHeight: Number(e.target.value) || 20 })}
                    min={10}
                    max={40}
                  />
                </div>
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">图标</span>
                  <input
                    type="number"
                    className="designer-input w-full !pl-10"
                    value={legendConfig.iconSize || 14}
                    onChange={(e) => updateLegend({ iconSize: Number(e.target.value) || 14 })}
                    min={8}
                    max={24}
                  />
                </div>
              </div>
            </div>

            {/* 自定义图例名称 */}
            {dataKeys.length > 0 && (
              <div>
                <label className="designer-label">自定义图例名称</label>
                <div className="space-y-1.5">
                  {dataKeys.map((key) => (
                    <div key={key} className="flex items-center gap-2">
                      <span className="text-xs text-gray-600 w-20 truncate" title={key}>
                        {key}
                      </span>
                      <span className="text-gray-400">→</span>
                      <input
                        type="text"
                        className="designer-input flex-1 !h-6 !text-xs"
                        value={legendConfig.customNames?.[key] || ''}
                        onChange={(e) => updateCustomName(key, e.target.value)}
                        placeholder={key}
                      />
                    </div>
                  ))}
                </div>
                <p className="text-[10px] text-gray-400 mt-1">
                  留空则使用原始字段名
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
