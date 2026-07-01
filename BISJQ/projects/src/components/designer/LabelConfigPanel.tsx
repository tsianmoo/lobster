'use client';

import { useDesignerStore } from '@/store/designer-store';
import type { LabelConfig, LabelPosition } from '@/types/designer';
import { Tag } from 'lucide-react';

interface LabelConfigPanelProps {
  componentId: string;
  labelConfig?: LabelConfig;
}

const LABEL_POSITIONS: { value: LabelPosition; label: string }[] = [
  { value: 'top', label: '顶部' },
  { value: 'middle', label: '中间' },
  { value: 'bottom', label: '底部' },
  { value: 'auto', label: '自适应' },
];

export function LabelConfigPanel({ componentId, labelConfig }: LabelConfigPanelProps) {
  const updateChartStyle = useDesignerStore((s) => s.updateChartStyle);
  const components = useDesignerStore((s) => s.components);
  const component = components.find((c) => c.id === componentId);
  
  if (!component) return null;
  
  const config: LabelConfig = labelConfig || {
    show: false,
    position: 'auto',
    fontSize: 12,
    color: '#666666',
  };

  const updateLabel = (updates: Partial<LabelConfig>) => {
    // 更新组件的 labelConfig
    const newConfig = { ...config, ...updates };
    useDesignerStore.getState().updateComponentConfig(componentId, { 
      labelConfig: newConfig 
    });
  };

  return (
    <div className="panel-section">
      <div className="panel-section-title flex items-center gap-1.5">
        <Tag size={11} />
        标签配置
      </div>

      <div className="space-y-3">
        {/* 显示开关 */}
        <div className="flex items-center justify-between">
          <label className="designer-label mb-0">显示标签</label>
          <div
            className={`relative w-9 h-5 rounded-full cursor-pointer transition-colors ${
              config.show ? 'bg-blue-500' : 'bg-gray-300'
            }`}
            onClick={() => updateLabel({ show: !config.show })}
          >
            <div
              className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                config.show ? 'translate-x-4.5' : 'translate-x-0.5'
              }`}
            />
          </div>
        </div>

        {config.show && (
          <>
            {/* 标签位置 */}
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">位置</span>
              <select
                className="designer-select w-full !pl-10"
                value={config.position}
                onChange={(e) => updateLabel({ position: e.target.value as LabelPosition })}
              >
                {LABEL_POSITIONS.map((pos) => (
                  <option key={pos.value} value={pos.value}>
                    {pos.label}
                  </option>
                ))}
              </select>
            </div>

            {/* 字体大小和颜色 */}
            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">字号</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-10"
                  value={config.fontSize || 12}
                  onChange={(e) => updateLabel({ fontSize: Number(e.target.value) || 12 })}
                  min={8}
                  max={24}
                />
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  className="w-6 h-6 rounded cursor-pointer border border-gray-200"
                  value={config.color || '#666666'}
                  onChange={(e) => updateLabel({ color: e.target.value })}
                />
                <input
                  type="text"
                  className="designer-input flex-1"
                  value={config.color || '#666666'}
                  onChange={(e) => updateLabel({ color: e.target.value })}
                />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
