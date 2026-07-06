'use client';

import { useDesignerStore } from '@/store/designer-store';
import type { LegendConfig, LegendPosition, LegendAlign } from '@/types/designer';
import { List, BarChart3 } from 'lucide-react';
import { ColorPicker } from '@/components/ui/color-picker';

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
    padding: 1,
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
            {/* 位置和字号 - 一行两列 */}
            <div className="grid grid-cols-2 gap-2">
              {/* 位置选择 */}
              <div>
                <div className="grid grid-cols-3 gap-1">
                  {LEGEND_POSITIONS.top.map((pos) => (
                    <button
                      key={pos.value}
                      className={`w-full h-6 rounded text-[11px] transition-colors ${
                        legendConfig.position === pos.value
                          ? 'bg-blue-500 text-white'
                          : 'bg-[#f0f0f0] text-gray-500 hover:bg-gray-200'
                      }`}
                      onClick={() => updateLegend({ position: pos.value as LegendPosition })}
                      title={pos.title}
                    >
                      {pos.label}
                    </button>
                  ))}
                  {LEGEND_POSITIONS.bottom.map((pos) => (
                    <button
                      key={pos.value}
                      className={`w-full h-6 rounded text-[11px] transition-colors ${
                        legendConfig.position === pos.value
                          ? 'bg-blue-500 text-white'
                          : 'bg-[#f0f0f0] text-gray-500 hover:bg-gray-200'
                      }`}
                      onClick={() => updateLegend({ position: pos.value as LegendPosition })}
                      title={pos.title}
                    >
                      {pos.label}
                    </button>
                  ))}
                  {LEGEND_POSITIONS.left.map((pos) => (
                    <button
                      key={pos.value}
                      className={`w-full h-6 rounded text-[11px] transition-colors ${
                        legendConfig.position === pos.value
                          ? 'bg-blue-500 text-white'
                          : 'bg-[#f0f0f0] text-gray-500 hover:bg-gray-200'
                      }`}
                      onClick={() => updateLegend({ position: pos.value as LegendPosition })}
                      title={pos.title}
                    >
                      {pos.label}
                    </button>
                  ))}
                  {LEGEND_POSITIONS.right.map((pos) => (
                    <button
                      key={pos.value}
                      className={`w-full h-6 rounded text-[11px] transition-colors ${
                        legendConfig.position === pos.value
                          ? 'bg-blue-500 text-white'
                          : 'bg-[#f0f0f0] text-gray-500 hover:bg-gray-200'
                      }`}
                      onClick={() => updateLegend({ position: pos.value as LegendPosition })}
                      title={pos.title}
                    >
                      {pos.label}
                    </button>
                  ))}
                </div>
              </div>
              {/* 字号 */}
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">字号</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-10"
                  value={legendConfig.fontSize}
                  onChange={(e) => updateLegend({ fontSize: Number(e.target.value) || 12 })}
                  min={8}
                  max={24}
                />
              </div>
            </div>

            {/* 颜色 + 透明度 - 同一个输入框 */}
            <div className="flex items-center gap-1">
              <span className="text-[11px] text-gray-400 whitespace-nowrap">颜色</span>
              <ColorPicker
                value={legendConfig.color}
                onChange={(color) => updateLegend({ color })}
                label="颜色"
                showOpacity={false}
              />
              <input
                type="number"
                className="designer-input flex-1"
                value={Math.round((legendConfig.textOpacity || 1) * 100)}
                onChange={(e) => updateLegend({ textOpacity: Number(e.target.value) / 100 })}
                min={0}
                max={100}
              />
              <span className="text-[11px] text-gray-500 w-8 text-right">{Math.round((legendConfig.textOpacity || 1) * 100)}%</span>
            </div>

            {/* 自定义图例名称 */}
            {dataKeys.length > 0 && (
              <div>
                <label className="designer-label">自定义图例名称</label>
                <div className="space-y-1.5">
                  {dataKeys.map((key) => (
                    <div key={key} className="grid grid-cols-2 gap-2">
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">字段</span>
                        <input
                          type="text"
                          className="designer-input w-full !pl-10 !h-7 !text-xs bg-gray-50"
                          value={key}
                          readOnly
                          title={key}
                        />
                      </div>
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">名称</span>
                        <input
                          type="text"
                          className="designer-input w-full !pl-10 !h-7 !text-xs"
                          value={legendConfig.customNames?.[key] || ''}
                          onChange={(e) => updateCustomName(key, e.target.value)}
                          placeholder={key}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-gray-400 mt-1">
                  名称留空则使用原始字段名
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
