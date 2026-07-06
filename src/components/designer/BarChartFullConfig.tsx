'use client';

import { useDesignerStore } from '@/store/designer-store';
import { useState } from 'react';
import type {
  BarChartConfig,
  BarSeriesStyle,
  LabelConfig,
  LabelPosition,
  LegendConfig,
  LegendPosition,
  GridConfig,
} from '@/types/designer';
import {
  Palette,
  Axis3D,
  Grid3x3,
  BarChart3,
  Tag,
  List,
  Move,
} from 'lucide-react';
import { CollapsibleSection } from './CollapsibleSection';
import { ColorPicker } from '@/components/ui/color-picker';

const PATTERNS = [
  { value: 'none', label: '无' },
  { value: 'diagonal-stripes', label: '斜纹' },
  { value: 'cross-stripes', label: '十字' },
  { value: 'dots', label: '点状' },
  { value: 'grid', label: '网格' },
  { value: 'zigzag', label: '锯齿' },
  { value: 'waves', label: '波浪' },
  { value: 'blocks', label: '块状' },
  { value: 'horizontal-stripes', label: '横纹' },
];

const LABEL_POSITIONS: { value: LabelPosition; label: string }[] = [
  { value: 'top', label: '顶部' },
  { value: 'middle', label: '中间' },
  { value: 'bottom', label: '底部' },
  { value: 'auto', label: '自适应' },
];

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
  left: [{ value: 'left', label: '←', title: '左侧居中' }],
  right: [{ value: 'right', label: '→', title: '右侧居中' }],
};

type Comp = NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]>;

export function BarChartFullConfig({ component }: { component: Comp }) {
  const { updateComponentConfig, updateComponentPosition, updateComponentSize, updateChartStyle, updateAxisConfig } = useDesignerStore();

  const config = component.config as BarChartConfig;
  const chartStyle = component.chartStyle;
  const axisConfig = component.axisConfig;
  const barStyles = config.barStyles || [];
  const gridConfig = config.gridConfig || { show: true, strokeDasharray: 0, stroke: '#e5e7eb', strokeWidth: 1 };
  const labelConfig: LabelConfig = (config as any).labelConfig || { show: false, position: 'auto', fontSize: 12, color: '#666666' };
  const legendConfig: LegendConfig = chartStyle.legendConfig || {
    show: true, position: 'bottom', align: 'center', fontSize: 12, color: '#6b7280',
    offsetX: 0, offsetY: 0, customNames: {}, padding: 8,
    backgroundColor: '#ffffff', backgroundOpacity: 1,
    borderColor: '#e5e7eb', borderWidth: 1, borderStyle: 'solid', borderOpacity: 1,
    fontFamily: 'inherit', fontWeight: 400, textOpacity: 1,
    itemWidth: 60, itemHeight: 20, iconSize: 14,
  };
  const compId = component.id;

  const updateCfg = (u: Partial<BarChartConfig>) => updateComponentConfig(compId, { ...config, ...u } as BarChartConfig);
  const updateLabel = (u: Partial<LabelConfig>) => updateComponentConfig(compId, { labelConfig: { ...labelConfig, ...u } } as any);
  const updateLegend = (u: Partial<LegendConfig>) => updateChartStyle(compId, { legendConfig: { ...legendConfig, ...u } });
  const updateGrid = (u: Partial<GridConfig>) => updateComponentConfig(compId, { gridConfig: { ...gridConfig, ...u } } as BarChartConfig);
  const updateSeries = (i: number, u: Partial<BarSeriesStyle>) => {
    const ns = [...barStyles]; ns[i] = { ...ns[i], ...u }; updateCfg({ barStyles: ns });
  };

  const [expandedSeries, setExpandedSeries] = useState<number | null>(null);

  return (
    <>
      {/* ===== 1. 位置与尺寸 ===== */}
      <CollapsibleSection title="位置与尺寸" icon={<Move size={11} className="text-gray-500" />} sectionId={`bar-pos-${compId}`} defaultExpanded={true}>
        <div className="grid grid-cols-2 gap-2">
          <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">X</span>
            <input type="number" className="designer-input w-full !pl-7" value={component.position.x} onChange={(e) => updateComponentPosition(compId, { ...component.position, x: Number(e.target.value) })} /></div>
          <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">Y</span>
            <input type="number" className="designer-input w-full !pl-7" value={component.position.y} onChange={(e) => updateComponentPosition(compId, { ...component.position, y: Number(e.target.value) })} /></div>
          <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">宽</span>
            <input type="number" className="designer-input w-full !pl-7" value={component.size.width} onChange={(e) => updateComponentSize(compId, { ...component.size, width: Number(e.target.value) })} /></div>
          <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">高</span>
            <input type="number" className="designer-input w-full !pl-7" value={component.size.height} onChange={(e) => updateComponentSize(compId, { ...component.size, height: Number(e.target.value) })} /></div>
        </div>
      </CollapsibleSection>

      {/* ===== 2. 组件背景与边框 ===== */}
      <CollapsibleSection title="组件背景与边框" icon={<Palette size={11} className="text-gray-500" />} sectionId={`bar-bg-${compId}`}>
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-gray-400 whitespace-nowrap">背景色</span>
          <ColorPicker
            value={chartStyle.backgroundColor}
            onChange={(color: string, opacity?: number) => updateChartStyle(compId, { backgroundColor: color, backgroundOpacity: opacity ?? 1 })}
            className="flex-1"
          />
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[11px] text-gray-400 whitespace-nowrap">透明</span>
          <input type="number" className="designer-input flex-1" value={Math.round(chartStyle.backgroundOpacity * 100)} onChange={(e) => updateChartStyle(compId, { backgroundOpacity: Number(e.target.value) / 100 })} min={0} max={100} />
          <span className="text-[11px] text-gray-500 w-8 text-right">{Math.round(chartStyle.backgroundOpacity * 100)}%</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[11px] text-gray-400 whitespace-nowrap">背景图</span>
          <input type="text" className="designer-input flex-1" placeholder="图片URL" value={chartStyle.backgroundImage || ''} onChange={(e) => updateChartStyle(compId, { backgroundImage: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">圆角</span>
            <input type="number" className="designer-input w-full !pl-10" value={typeof chartStyle.borderRadius === "number" ? chartStyle.borderRadius : 0} onChange={(e) => updateChartStyle(compId, { borderRadius: Number(e.target.value) })} min={0} max={30} /></div>
          <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">边宽</span>
            <input type="number" className="designer-input w-full !pl-10" value={chartStyle.borderWidth || 0} onChange={(e) => updateChartStyle(compId, { borderWidth: Number(e.target.value) })} min={0} max={10} /></div>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">上</span>
            <input type="number" className="designer-input w-full !pl-7" value={(typeof chartStyle.padding === "object" ? chartStyle.padding?.top : 0)} onChange={(e) => updateChartStyle(compId, { padding: { ...(typeof chartStyle.padding === "object" ? chartStyle.padding : { top: 0, right: 0, bottom: 0, left: 0 }), top: Number(e.target.value) } })} min={0} /></div>
          <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">下</span>
            <input type="number" className="designer-input w-full !pl-7" value={(typeof chartStyle.padding === "object" ? chartStyle.padding?.bottom : 0)} onChange={(e) => updateChartStyle(compId, { padding: { ...(typeof chartStyle.padding === "object" ? chartStyle.padding : { top: 0, right: 0, bottom: 0, left: 0 }), bottom: Number(e.target.value) } })} min={0} /></div>
          <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">左</span>
            <input type="number" className="designer-input w-full !pl-7" value={(typeof chartStyle.padding === "object" ? chartStyle.padding?.left : 0)} onChange={(e) => updateChartStyle(compId, { padding: { ...(typeof chartStyle.padding === "object" ? chartStyle.padding : { top: 0, right: 0, bottom: 0, left: 0 }), left: Number(e.target.value) } })} min={0} /></div>
          <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">右</span>
            <input type="number" className="designer-input w-full !pl-7" value={(typeof chartStyle.padding === "object" ? chartStyle.padding?.right : 0)} onChange={(e) => updateChartStyle(compId, { padding: { ...(typeof chartStyle.padding === "object" ? chartStyle.padding : { top: 0, right: 0, bottom: 0, left: 0 }), right: Number(e.target.value) } })} min={0} /></div>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[11px] text-gray-400 whitespace-nowrap">边框色</span>
          <ColorPicker
            value={chartStyle.borderColor || '#e5e7eb'}
            onChange={(color, opacity) => updateChartStyle(compId, { borderColor: color, borderOpacity: opacity ?? 1 })}
            className="flex-1"
          />
        </div>
      </CollapsibleSection>

      {/* ===== 3. 坐标轴样式 ===== */}
      <CollapsibleSection title="坐标轴样式" sectionId={`bar-axis-${compId}`}>
        <div className="grid grid-cols-2 gap-1.5">
          <div className="flex items-center justify-between"><span className="text-[11px] text-gray-500">X 轴</span>
            <button className={`w-7 h-4 rounded-full transition-colors ${axisConfig.showXAxis ? 'bg-blue-500' : 'bg-gray-300'}`} onClick={() => updateAxisConfig(compId, { showXAxis: !axisConfig.showXAxis })}>
              <div className={`w-3 h-3 rounded-full bg-white transition-transform ${axisConfig.showXAxis ? 'translate-x-3.5' : 'translate-x-0.5'}`} /></button></div>
          <div className="flex items-center justify-between"><span className="text-[11px] text-gray-500">Y 轴</span>
            <button className={`w-7 h-4 rounded-full transition-colors ${axisConfig.showYAxis ? 'bg-blue-500' : 'bg-gray-300'}`} onClick={() => updateAxisConfig(compId, { showYAxis: !axisConfig.showYAxis })}>
              <div className={`w-3 h-3 rounded-full bg-white transition-transform ${axisConfig.showYAxis ? 'translate-x-3.5' : 'translate-x-0.5'}`} /></button></div>
        </div>
        <div className="grid grid-cols-2 gap-1.5 mt-2">
          <div className="flex items-center justify-between"><span className="text-[11px] text-gray-500">横向网格</span>
            <button className={`w-7 h-4 rounded-full transition-colors ${gridConfig.showHorizontal !== false ? 'bg-blue-500' : 'bg-gray-300'}`} onClick={() => updateGrid({ showHorizontal: !(gridConfig.showHorizontal !== false) })}>
              <div className={`w-3 h-3 rounded-full bg-white transition-transform ${gridConfig.showHorizontal !== false ? 'translate-x-3.5' : 'translate-x-0.5'}`} /></button></div>
          <div className="flex items-center justify-between"><span className="text-[11px] text-gray-500">纵向网格</span>
            <button className={`w-7 h-4 rounded-full transition-colors ${gridConfig.showVertical !== false ? 'bg-blue-500' : 'bg-gray-300'}`} onClick={() => updateGrid({ showVertical: !(gridConfig.showVertical !== false) })}>
              <div className={`w-3 h-3 rounded-full bg-white transition-transform ${gridConfig.showVertical !== false ? 'translate-x-3.5' : 'translate-x-0.5'}`} /></button></div>
        </div>
        <div className="grid grid-cols-2 gap-1.5 mt-2">
          <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">X字号</span>
            <input type="number" className="designer-input w-full !pl-10" value={axisConfig.xFontSize} onChange={(e) => updateAxisConfig(compId, { xFontSize: Number(e.target.value) })} /></div>
          <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">Y字号</span>
            <input type="number" className="designer-input w-full !pl-10" value={axisConfig.yFontSize} onChange={(e) => updateAxisConfig(compId, { yFontSize: Number(e.target.value) })} /></div>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">X标签</span>
            <input type="text" className="designer-input w-full !pl-10" placeholder="X轴标签" value={axisConfig.xLabel || ''} onChange={(e) => updateAxisConfig(compId, { xLabel: e.target.value })} /></div>
          <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">Y标签</span>
            <input type="text" className="designer-input w-full !pl-10" placeholder="Y轴标签" value={axisConfig.yLabel || ''} onChange={(e) => updateAxisConfig(compId, { yLabel: e.target.value })} /></div>
        </div>
      </CollapsibleSection>

      {/* ===== 4. 横向网格线 ===== */}
      <CollapsibleSection title="横向网格线" icon={<Grid3x3 size={11} className="text-gray-500" />} sectionId={`bar-grid-h-${compId}`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] text-gray-500">显示</span>
          <button className={`w-7 h-4 rounded-full transition-colors ${gridConfig.showHorizontal !== false ? 'bg-blue-500' : 'bg-gray-300'}`} onClick={() => updateGrid({ showHorizontal: !gridConfig.showHorizontal })}>
            <div className={`w-3 h-3 rounded-full bg-white transition-transform ${gridConfig.showHorizontal !== false ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
          </button>
        </div>
        {gridConfig.showHorizontal !== false && (
          <>
            <div className="grid grid-cols-2 gap-1.5">
              <div className="flex items-center gap-1"><span className="text-[11px] text-gray-400 whitespace-nowrap">颜色</span>
                <ColorPicker
                  value={gridConfig.horizontalColor || '#e5e7eb'}
                  onChange={(color, opacity) => updateGrid({ horizontalColor: color, horizontalOpacity: opacity ?? 1 })}
                  className="flex-1"
                />
              </div>
              <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">粗细</span>
                <input type="number" className="designer-input w-full !pl-10" value={gridConfig.horizontalLineWidth || 1} onChange={(e) => updateGrid({ horizontalLineWidth: Number(e.target.value) })} min={0} max={5} /></div>
            </div>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">线型</span>
              <select className="designer-select w-full !pl-10" value={gridConfig.horizontalLineStyle || 'solid'} onChange={(e) => updateGrid({ horizontalLineStyle: e.target.value as any })}>
                <option value="solid">实线</option>
                <option value="dashed">虚线</option>
                <option value="dotted">点线</option>
              </select>
            </div>
          </>
        )}
      </CollapsibleSection>

      {/* ===== 5. 纵向网格线 ===== */}
      <CollapsibleSection title="纵向网格线" icon={<Grid3x3 size={11} className="text-gray-500" />} sectionId={`bar-grid-v-${compId}`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] text-gray-500">显示</span>
          <button className={`w-7 h-4 rounded-full transition-colors ${gridConfig.showVertical !== false ? 'bg-blue-500' : 'bg-gray-300'}`} onClick={() => updateGrid({ showVertical: !gridConfig.showVertical })}>
            <div className={`w-3 h-3 rounded-full bg-white transition-transform ${gridConfig.showVertical !== false ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
          </button>
        </div>
        {gridConfig.showVertical !== false && (
          <>
            <div className="grid grid-cols-2 gap-1.5">
              <div className="flex items-center gap-1"><span className="text-[11px] text-gray-400 whitespace-nowrap">颜色</span>
                <ColorPicker
                  value={gridConfig.verticalColor || '#e5e7eb'}
                  onChange={(color, opacity) => updateGrid({ verticalColor: color, verticalOpacity: opacity ?? 1 })}
                  className="flex-1"
                />
              </div>
              <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">粗细</span>
                <input type="number" className="designer-input w-full !pl-10" value={gridConfig.verticalLineWidth || 1} onChange={(e) => updateGrid({ verticalLineWidth: Number(e.target.value) })} min={0} max={5} /></div>
            </div>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">线型</span>
              <select className="designer-select w-full !pl-10" value={gridConfig.verticalLineStyle || 'solid'} onChange={(e) => updateGrid({ verticalLineStyle: e.target.value as any })}>
                <option value="solid">实线</option>
                <option value="dashed">虚线</option>
                <option value="dotted">点线</option>
              </select>
            </div>
          </>
        )}
      </CollapsibleSection>

      {/* ===== 5. 系列样式 ===== */}
      <CollapsibleSection title="系列样式" icon={<BarChart3 size={11} className="text-gray-500" />} sectionId={`bar-series-${compId}`} defaultExpanded={true}>
        <div className="grid grid-cols-2 gap-1.5">
          <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">默认柱宽</span>
            <input type="number" className="designer-input w-full !pl-12" min="8" max="60" value={config.barWidth} onChange={(e) => updateCfg({ barWidth: Number(e.target.value) })} /></div>
          <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">柱间距</span>
            <input type="number" className="designer-input w-full !pl-12" min="0" max="20" value={config.barGap} onChange={(e) => updateCfg({ barGap: Number(e.target.value) })} /></div>
        </div>
        <div className="panel-section-title text-[11px] mt-2 mb-1">各系列独立样式</div>
        <div className="text-[11px] text-gray-400 mb-1">点击展开设置颜色、柱宽、边框、图案填充等</div>
        <div className="space-y-1">
          {config.dataKeys.map((key, index) => {
            const ss = barStyles[index] || {};
            const isOpen = expandedSeries === index;
            const hasCustom = Object.keys(ss).length > 0;
            const sColor = ss.color || config.colors[index % config.colors.length];
            return (
              <div key={key} className="">
                <button className="w-full px-2 py-1.5 flex items-center justify-between hover:bg-gray-50" onClick={() => setExpandedSeries(isOpen ? null : index)}>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: sColor }} />
                    <span className="text-[11px] text-gray-700">{key}</span>
                    {hasCustom && <span className="text-[11px] text-blue-500">●</span>}
                  </div>
                  <span className="text-[11px] text-gray-400">{isOpen ? '▼' : '▶'}</span>
                </button>
                {isOpen && (
                  <div className="px-2 pb-2 space-y-1.5 ">
                    <div className="flex items-center gap-1 mt-2">
                      <span className="text-[11px] text-gray-400 whitespace-nowrap">颜色</span>
                      <ColorPicker
                        value={sColor}
                        onChange={(color, opacity) => updateSeries(index, { color, opacity: opacity ?? 1 })}
                        className="flex-1"
                      />
                      {ss.color && <button className="text-[11px] text-gray-500 hover:text-blue-500" onClick={() => updateSeries(index, { color: undefined })}>重置</button>}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">柱宽</span>
                        <input type="number" className="designer-input w-full !pl-10" min="4" max="60" value={ss.barWidth ?? config.barWidth} onChange={(e) => updateSeries(index, { barWidth: Number(e.target.value) })} /></div>
                      <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">圆角</span>
                        <input type="number" className="designer-input w-full !pl-10" min="0" max="20" value={ss.borderRadius ?? 0} onChange={(e) => updateSeries(index, { borderRadius: Number(e.target.value) })} /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">边框</span>
                        <input type="number" className="designer-input w-full !pl-10" min="0" max="10" value={ss.borderWidth ?? 0} onChange={(e) => updateSeries(index, { borderWidth: Number(e.target.value) })} /></div>
                      <div className="flex items-center gap-1"><span className="text-[11px] text-gray-400 whitespace-nowrap">边框色</span>
                        <ColorPicker
                          value={ss.borderColor || '#000000'}
                          onChange={(borderColor) => updateSeries(index, { borderColor })}
                          className="flex-1"
                        /></div>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[11px] text-gray-400 whitespace-nowrap">透明度</span>
                      <input type="range" className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer" min="0" max="1" step="0.1" value={ss.opacity ?? 1} onChange={(e) => updateSeries(index, { opacity: Number(e.target.value) })} />
                      <span className="text-[11px] text-gray-500 w-8 text-right">{Math.round((ss.opacity ?? 1) * 100)}%</span>
                    </div>
                    <div className="pt-1 ">
                      <label className="text-[11px] text-gray-500 mb-1 block">图案填充</label>
                      <div className="grid grid-cols-5 gap-0.5">
                        {PATTERNS.map((p) => (
                          <button key={p.value} className={`py-0.5 px-0.5 text-[11px] rounded border transition-colors ${(ss.fillPattern || 'none') === p.value ? 'bg-blue-50 border-blue-500 text-blue-600' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'}`} onClick={() => updateSeries(index, { fillPattern: p.value as any })}>{p.label}</button>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[11px] text-gray-400 whitespace-nowrap">背景色</span>
                      <ColorPicker
                        value={ss.patternBackgroundColor || sColor}
                        onChange={(patternBackgroundColor, opacity) => updateSeries(index, { patternBackgroundColor, patternBackgroundOpacity: opacity ?? 1 })}
                        className="flex-1"
                      />
                    </div>
                    {(ss.fillPattern || 'none') !== 'none' && (
                      <>
                        <div className="flex items-center gap-1"><span className="text-[11px] text-gray-400 whitespace-nowrap">前景色</span>
                          <ColorPicker
                            value={ss.patternForegroundColor || '#ffffff'}
                            onChange={(patternForegroundColor) => updateSeries(index, { patternForegroundColor })}
                            className="flex-1"
                          /></div>
                        <div className="flex items-center gap-1"><span className="text-[11px] text-gray-400 whitespace-nowrap">图案大小</span>
                          <input type="range" className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer" min="4" max="20" step="1" value={ss.patternSize || 8} onChange={(e) => updateSeries(index, { patternSize: Number(e.target.value) })} />
                          <span className="text-[11px] text-gray-500 w-6 text-right">{ss.patternSize || 8}</span></div>
                        <div className="flex items-center gap-1"><span className="text-[11px] text-gray-400 whitespace-nowrap">线条粗细</span>
                          <input type="range" className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer" min="0.5" max="5" step="0.5" value={ss.patternStrokeWidth ?? 1} onChange={(e) => updateSeries(index, { patternStrokeWidth: Number(e.target.value) })} />
                          <span className="text-[11px] text-gray-500 w-8 text-right">{ss.patternStrokeWidth ?? 1}px</span></div>
                        <div className="flex items-center gap-1"><span className="text-[11px] text-gray-400 whitespace-nowrap">图案透明</span>
                          <input type="range" className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer" min="0" max="1" step="0.1" value={ss.patternOpacity ?? 1} onChange={(e) => updateSeries(index, { patternOpacity: Number(e.target.value) })} />
                          <span className="text-[11px] text-gray-500 w-8 text-right">{Math.round((ss.patternOpacity ?? 1) * 100)}%</span></div>
                      </>
                    )}
                    {hasCustom && (
                      <button className="w-full py-1 text-[11px] text-red-500 hover:bg-red-50 rounded " onClick={() => { const ns = [...barStyles]; ns[index] = {}; updateCfg({ barStyles: ns }); }}>重置此系列样式</button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CollapsibleSection>

      {/* ===== 6. 标签配置 ===== */}
      <CollapsibleSection title="标签配置" icon={<Tag size={11} className="text-gray-500" />} sectionId={`bar-label-${compId}`}>
        <div className="flex items-center justify-between">
          <label className="text-[11px] text-gray-500">显示标签</label>
          <button className={`w-9 h-5 rounded-full transition-colors ${labelConfig.show ? 'bg-blue-500' : 'bg-gray-300'}`} onClick={() => updateLabel({ show: !labelConfig.show })}>
            <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${labelConfig.show ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
          </button>
        </div>
        {labelConfig.show && (
          <>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">位置</span>
              <select className="designer-select w-full !pl-10" value={labelConfig.position} onChange={(e) => updateLabel({ position: e.target.value as LabelPosition })}>
                {LABEL_POSITIONS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">字号</span>
                <input type="number" className="designer-input w-full !pl-10" value={labelConfig.fontSize || 12} onChange={(e) => updateLabel({ fontSize: Number(e.target.value) || 12 })} min={8} max={24} /></div>
              <div className="flex items-center gap-1.5">
                <ColorPicker
                  value={labelConfig.color || '#666666'}
                  onChange={(color) => updateLabel({ color })}
                  className="flex-1"
                />
              </div>
            </div>
          </>
        )}
      </CollapsibleSection>

      {/* ===== 7. 图例配置 ===== */}
      <CollapsibleSection title="图例配置" icon={<List size={11} className="text-gray-500" />} sectionId={`bar-legend-${compId}`}>
        <div className="flex items-center justify-between">
          <label className="text-[11px] text-gray-500">显示图例</label>
          <button className={`w-9 h-5 rounded-full transition-colors ${legendConfig.show ? 'bg-blue-500' : 'bg-gray-300'}`} onClick={() => updateLegend({ show: !legendConfig.show })}>
            <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${legendConfig.show ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
          </button>
        </div>
        {legendConfig.show && (
          <>
            <div>
              <label className="text-[11px] text-gray-500 mb-1 block">定位</label>
              <div className="space-y-1">
                {(['top', 'bottom', 'left', 'right'] as const).map((side) => (
                  <div key={side} className="flex items-center gap-1">
                    <span className="text-[11px] text-gray-400 w-6">{side === 'top' ? '上' : side === 'bottom' ? '下' : side === 'left' ? '左' : '右'}</span>
                    <div className="flex gap-0.5">
                      {LEGEND_POSITIONS[side].map((pos) => (
                        <button key={pos.value} title={pos.title}
                          className={`w-6 h-6 text-[11px] rounded border transition-colors ${
                            legendConfig.position === pos.value
                              ? 'bg-blue-50 border-blue-500 text-blue-600'
                              : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                          }`}
                          onClick={() => updateLegend({ position: pos.value as LegendPosition })}>
                          {pos.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">字号</span>
                <input type="number" className="designer-input w-full !pl-10" value={legendConfig.fontSize} onChange={(e) => updateLegend({ fontSize: Number(e.target.value) || 12 })} min={8} max={24} /></div>
              <div className="flex items-center gap-1.5">
                <ColorPicker
                  value={legendConfig.color}
                  onChange={(color) => updateLegend({ color })}
                  className="flex-1"
                />
              </div>
            </div>
            <div className="panel-section-title text-[11px] mt-2 mb-0.5">图例背景</div>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-1.5">
                <ColorPicker
                  value={legendConfig.backgroundColor || '#ffffff'}
                  onChange={(color) => updateLegend({ backgroundColor: color })}
                  className="flex-1"
                />
              </div>
              <div className="flex items-center gap-1">
                <span className="text-[11px] text-gray-400 whitespace-nowrap">透明</span>
                <input type="number" className="designer-input flex-1" value={Math.round((legendConfig.backgroundOpacity || 1) * 100)} onChange={(e) => updateLegend({ backgroundOpacity: Number(e.target.value) / 100 })} min={0} max={100} />
                <span className="text-[11px] text-gray-500 w-8 text-right">{Math.round((legendConfig.backgroundOpacity || 1) * 100)}%</span>
              </div>
            </div>
            <div className="panel-section-title text-[11px] mt-2 mb-0.5">图例边框</div>
            <div className="grid grid-cols-2 gap-2">
              <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">边宽</span>
                <input type="number" className="designer-input w-full !pl-10" value={legendConfig.borderWidth || 1} onChange={(e) => updateLegend({ borderWidth: Number(e.target.value) })} min={0} max={5} /></div>
              <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">圆角</span>
                <input type="number" className="designer-input w-full !pl-10" value={legendConfig.borderRadius || 4} onChange={(e) => updateLegend({ borderRadius: Number(e.target.value) })} min={0} max={20} /></div>
            </div>
            <div className="flex items-center gap-1.5">
              <ColorPicker
                value={legendConfig.borderColor || '#e5e7eb'}
                onChange={(color) => updateLegend({ borderColor: color })}
                className="flex-1"
              />
            </div>
            <div className="panel-section-title text-[11px] mt-2 mb-0.5">图例内边距</div>
            <div className="grid grid-cols-2 gap-2">
              <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">上</span>
                <input type="number" className="designer-input w-full !pl-7" value={typeof legendConfig.padding === 'object' ? legendConfig.padding?.top ?? 8 : 8} onChange={(e) => updateLegend({ padding: { ...(typeof legendConfig.padding === 'object' ? legendConfig.padding : { top: 8, right: 8, bottom: 8, left: 8 }), top: Number(e.target.value) } })} min={0} /></div>
              <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">下</span>
                <input type="number" className="designer-input w-full !pl-7" value={typeof legendConfig.padding === 'object' ? legendConfig.padding?.bottom ?? 8 : 8} onChange={(e) => updateLegend({ padding: { ...(typeof legendConfig.padding === 'object' ? legendConfig.padding : { top: 8, right: 8, bottom: 8, left: 8 }), bottom: Number(e.target.value) } })} min={0} /></div>
              <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">左</span>
                <input type="number" className="designer-input w-full !pl-7" value={typeof legendConfig.padding === 'object' ? legendConfig.padding?.left ?? 8 : 8} onChange={(e) => updateLegend({ padding: { ...(typeof legendConfig.padding === 'object' ? legendConfig.padding : { top: 8, right: 8, bottom: 8, left: 8 }), left: Number(e.target.value) } })} min={0} /></div>
              <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">右</span>
                <input type="number" className="designer-input w-full !pl-7" value={typeof legendConfig.padding === 'object' ? legendConfig.padding?.right ?? 8 : 8} onChange={(e) => updateLegend({ padding: { ...(typeof legendConfig.padding === 'object' ? legendConfig.padding : { top: 8, right: 8, bottom: 8, left: 8 }), right: Number(e.target.value) } })} min={0} /></div>
            </div>
            <div className="panel-section-title text-[11px] mt-2 mb-0.5">图例文字</div>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">字体</span>
              <select className="designer-select w-full !pl-10" value={legendConfig.fontFamily || 'inherit'} onChange={(e) => updateLegend({ fontFamily: e.target.value })}>
                <option value="inherit">默认</option>
                <option value="'Microsoft YaHei'">微软雅黑</option>
                <option value="'SimSun'">宋体</option>
                <option value="'SimHei'">黑体</option>
                <option value="'KaiTi'">楷体</option>
                <option value="Arial">Arial</option>
                <option value="'Times New Roman'">Times New Roman</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none">粗细</span>
                <select className="designer-select w-full !pl-10" value={legendConfig.fontWeight || 400} onChange={(e) => updateLegend({ fontWeight: Number(e.target.value) })}>
                  <option value={300}>细体</option>
                  <option value={400}>正常</option>
                  <option value={500}>中等</option>
                  <option value={600}>半粗</option>
                  <option value={700}>粗体</option>
                </select></div>
              <div className="flex items-center gap-1">
                <span className="text-[11px] text-gray-400 whitespace-nowrap">透明</span>
                <input type="number" className="designer-input flex-1" value={Math.round((legendConfig.textOpacity || 1) * 100)} onChange={(e) => updateLegend({ textOpacity: Number(e.target.value) / 100 })} min={0} max={100} />
                <span className="text-[11px] text-gray-500 w-8 text-right">{Math.round((legendConfig.textOpacity || 1) * 100)}%</span>
              </div>
            </div>
          </>
        )}
      </CollapsibleSection>
    </>
  );
}
