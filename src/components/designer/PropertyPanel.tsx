'use client';

import { useDesignerStore } from '@/store/designer-store';
import { useState, useEffect } from 'react';
import type {
  BarChartConfig,
  BarSeriesStyle,
  LineChartConfig,
  RadarChartConfig,
  AreaChartConfig,
  GridConfig,
  TableConfig,
  TextConfig,
  SearchConfig,
  SelectConfig,
  DateConfig,
  ButtonConfig,
  TabsConfig,
  ImageConfig,
  GaugeChartConfig,
  DonutChartConfig,
  PieChartConfig,
  RoseChartConfig,
  NumberCardConfig,
  ProgressConfig,
  ContainerConfig,
  DividerConfig,
} from '@/types/designer';
import { useRef } from 'react';
import { ColorPicker } from '@/components/ui/color-picker';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import {
  Palette,
  Type,
  Axis3D,
  Database,
  Settings2,
  Monitor,
  BarChart3,
  LineChart,
  AreaChart,
  Radar,
  Disc,
  Trash2,
  Copy,
  Grid3x3,
  Image,
  Square,
  Upload,
  Link2,
  Unlink,
  Search,
  ChevronDown,
  Calendar,
  Move,
} from 'lucide-react';
import { DataSourcePanel } from './DataSourcePanel';

import { FilterConfigPanel, DateRangeConfigPanel, FilterDataSourcePanel, DateRangeDataSourcePanel } from './FilterConfigPanel';
import { RankingConfigPanel } from './RankingConfigPanel';
import { LegendConfigPanel } from './LegendConfigPanel';
import { LabelConfigPanel } from './LabelConfigPanel';

type TabId = 'style' | 'data' | 'page';

// 获取图表的数据键（用于图例配置）
function getChartDataKeys(component: any): string[] {
  const config = component.config;
  switch (component.type) {
    case 'bar-chart':
    case 'line-chart':
    case 'area-chart':
    case 'stacked-bar-chart':
      return config.dataKeys || [];
    case 'radar-chart':
      return config.dataKeys || [];
    case 'pie-chart':
    case 'donut-chart':
    case 'rose-chart':
      return config.dataKey ? [config.dataKey] : [];
    default:
      return [];
  }
}

export function PropertyPanel() {
  const editingId = useDesignerStore((s) => s.editingId);
  const selectedId = useDesignerStore((s) => s.selectedId);
  const selectedComp = useDesignerStore((s) =>
    s.components.find((c) => c.id === s.editingId)
  );
  const showPageSettings = useDesignerStore((s) => s.showPageSettings);

  // 双击编辑组件时显示组件配置面板
  if (selectedComp) {
    return <ComponentPropertyPanel />;
  }
  // 点击尺码按钮时显示画布配置面板
  if (showPageSettings) {
    return <PagePropertyPanel />;
  }
  // 默认显示页面设置面板
  return <PagePropertyPanel />;
}

/* ===== Page Property Panel ===== */
function PagePropertyPanel() {
  const { pageConfig, updatePageConfig } = useDesignerStore();
  const bgFileInputRef = useRef<HTMLInputElement>(null);

  const handleBgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      updatePageConfig({ backgroundImage: dataUrl });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      className="w-full h-full flex flex-col overflow-hidden border-l"
      style={{ background: '#ffffff', borderColor: '#e5e7eb' }}
    >
      <div className="panel-section">
        <div className="flex items-center gap-2 mb-3">
          <Monitor size={14} className="text-blue-500" />
          <span className="text-xs font-semibold text-gray-700">页面设置</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto designer-scrollbar">
        {/* Page Size */}
        <div className="panel-section">
          <div className="panel-section-title">页面尺寸</div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="designer-label">宽度 (px)</label>
              <input
                type="number"
                className="designer-input"
                value={pageConfig.width}
                onChange={(e) => updatePageConfig({ width: Number(e.target.value) || 1920 })}
              />
            </div>
            <div>
              <label className="designer-label">高度 (px)</label>
              <input
                type="number"
                className="designer-input"
                value={pageConfig.height}
                onChange={(e) => updatePageConfig({ height: Number(e.target.value) || 1080 })}
              />
            </div>
          </div>
          <div className="flex gap-1.5 mt-2">
            {[
              { label: '1920x1080', w: 1920, h: 1080 },
              { label: '1280x720', w: 1280, h: 720 },
              { label: '3840x2160', w: 3840, h: 2160 },
            ].map((preset) => (
              <button
                key={preset.label}
                className="designer-btn designer-btn-ghost !h-7 !px-2 !text-xs flex-1"
                onClick={() => updatePageConfig({ width: preset.w, height: preset.h })}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Background */}
        <div className="panel-section">
          <div className="panel-section-title flex items-center gap-1.5">
            <Image size={11} />
            背景
          </div>
          <div className="space-y-3">
            <div>
              <label className="designer-label">背景类型</label>
              <select
                className="designer-select"
                value={pageConfig.backgroundType}
                onChange={(e) =>
                  updatePageConfig({ backgroundType: e.target.value as 'color' | 'image' })
                }
              >
                <option value="color">纯色</option>
                <option value="image">图片</option>
              </select>
            </div>

            {pageConfig.backgroundType === 'color' && (
              <div>
                <label className="designer-label">背景颜色</label>
                <ColorPicker
                  value={pageConfig.backgroundColor}
                  opacity={pageConfig.backgroundOpacity || 1}
                  onChange={(color, opacity) => updatePageConfig({ backgroundColor: color, backgroundOpacity: opacity })}
                  label="背景"
                />
              </div>
            )}

            {pageConfig.backgroundType === 'image' && (
              <>
                <div>
                  <label className="designer-label">图片 URL</label>
                  <input
                    type="text"
                    className="designer-input"
                    placeholder="输入图片地址..."
                    value={pageConfig.backgroundImage}
                    onChange={(e) => updatePageConfig({ backgroundImage: e.target.value })}
                  />
                </div>
                <div>
                  <label className="designer-label">本地上传</label>
                  <input
                    ref={bgFileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleBgImageUpload}
                  />
                  <button
                    type="button"
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors"
                    style={{ background: '#f3f4f6', color: '#6b7280', border: '1px solid #d1d5db' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#e5e7eb';
                      e.currentTarget.style.color = '#374151';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#f3f4f6';
                      e.currentTarget.style.color = '#6b7280';
                    }}
                    onClick={() => bgFileInputRef.current?.click()}
                  >
                    <Upload size={12} />
                    选择图片文件
                  </button>
                  {pageConfig.backgroundImage && pageConfig.backgroundImage.startsWith('data:image') && (
                    <p className="text-[10px] mt-1" style={{ color: '#9ca3af' }}>已加载本地图片</p>
                  )}
                </div>
                <div>
                  <label className="designer-label">显示模式</label>
                  <select
                    className="designer-select"
                    value={pageConfig.backgroundMode}
                    onChange={(e) =>
                      updatePageConfig({ backgroundMode: e.target.value as 'tile' | 'stretch' | 'contain' })
                    }
                  >
                    <option value="stretch">拉伸铺满</option>
                    <option value="contain">按比例适配</option>
                    <option value="tile">平铺</option>
                  </select>
                </div>
                <div>
                  <label className="designer-label">图片透明度 ({Math.round(pageConfig.backgroundOpacity * 100)}%)</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                    style={{ background: '#e5e7eb', accentColor: '#3b82f6' }}
                    value={pageConfig.backgroundOpacity}
                    onChange={(e) => updatePageConfig({ backgroundOpacity: Number(e.target.value) })}
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Grid */}
        <div className="panel-section">
          <div className="panel-section-title flex items-center gap-1.5">
            <Grid3x3 size={11} />
            网格线
          </div>
          <div className="space-y-3">
            {/* Grid toggle */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">显示网格</span>
              <button
                className={`w-9 h-5 rounded-full transition-colors ${
                  pageConfig.showGrid ? 'bg-blue-500' : 'bg-gray-300'
                }`}
                onClick={() => updatePageConfig({ showGrid: !pageConfig.showGrid })}
              >
                <div
                  className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                    pageConfig.showGrid ? 'translate-x-4.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            {pageConfig.showGrid && (
              <>
                {/* Grid size */}
                <div>
                  <label className="designer-label">网格大小 ({pageConfig.gridSize}px)</label>
                  <input
                    type="range"
                    min="8"
                    max="80"
                    step="1"
                    className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                    style={{ background: '#e5e7eb', accentColor: '#3b82f6' }}
                    value={pageConfig.gridSize}
                    onChange={(e) => updatePageConfig({ gridSize: Number(e.target.value) })}
                  />
                </div>

                {/* Grid color */}
                <div>
                  <label className="designer-label">网格颜色</label>
                  <ColorPicker
                    value={pageConfig.gridColor}
                    opacity={pageConfig.gridOpacity}
                    onChange={(color, opacity) => updatePageConfig({ gridColor: color, gridOpacity: opacity })}
                    label="网格"
                  />
                </div>

                {/* Grid line style */}
                <div>
                  <label className="designer-label">线条样式</label>
                  <div className="flex gap-1">
                    <button
                      className={`designer-btn flex-1 !h-7 ${
                        pageConfig.gridLineStyle === 'solid' ? 'designer-btn-primary' : 'designer-btn-ghost'
                      }`}
                      onClick={() => updatePageConfig({ gridLineStyle: 'solid' })}
                    >
                      <svg width="20" height="2" viewBox="0 0 20 2">
                        <line x1="0" y1="1" x2="20" y2="1" stroke="currentColor" strokeWidth="2" />
                      </svg>
                      <span>实线</span>
                    </button>
                    <button
                      className={`designer-btn flex-1 !h-7 ${
                        pageConfig.gridLineStyle === 'dashed' ? 'designer-btn-primary' : 'designer-btn-ghost'
                      }`}
                      onClick={() => updatePageConfig({ gridLineStyle: 'dashed' })}
                    >
                      <svg width="20" height="2" viewBox="0 0 20 2">
                        <line x1="0" y1="1" x2="20" y2="1" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />
                      </svg>
                      <span>虚线</span>
                    </button>
                  </div>
                </div>

                {/* Grid line width */}
                <div>
                  <label className="designer-label">线条粗细 ({pageConfig.gridLineWidth}px)</label>
                  <input
                    type="range"
                    min="0.5"
                    max="3"
                    step="0.5"
                    className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                    style={{ background: '#e5e7eb', accentColor: '#3b82f6' }}
                    value={pageConfig.gridLineWidth}
                    onChange={(e) => updatePageConfig({ gridLineWidth: Number(e.target.value) })}
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* 组件间距配置 */}
        <div className="panel-section">
          <div className="panel-section-title flex items-center gap-1.5">
            <Move size={11} />
            组件间距
          </div>
          <div className="space-y-3">
            <div>
              <label className="designer-label">磁吸间距 ({pageConfig.componentSpacing}px)</label>
              <input
                type="range"
                min="0"
                max="50"
                step="1"
                className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                style={{ background: '#e5e7eb', accentColor: '#3b82f6' }}
                value={pageConfig.componentSpacing || 8}
                onChange={(e) => updatePageConfig({ componentSpacing: Number(e.target.value) })}
              />
              <p className="text-[10px] mt-1" style={{ color: '#9ca3af' }}>
                拖拽组件时，距离其他组件边缘小于此值时自动吸附对齐
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===== Component Property Panel ===== */
function ComponentPropertyPanel() {
  const [activeTab, setActiveTab] = useState<TabId>('style');
  const selectedComp = useDesignerStore((s) =>
    s.components.find((c) => c.id === s.editingId)
  );
  const updateComponentConfig = useDesignerStore((s) => s.updateComponentConfig);
  const duplicateComponent = useDesignerStore((s) => s.duplicateComponent);
  const removeComponent = useDesignerStore((s) => s.removeComponent);

  if (!selectedComp) {
    return null;
  }

  const hasDataSource = ['bar-chart', 'line-chart', 'radar-chart', 'area-chart', 'gauge-chart', 'donut-chart', 'pie-chart', 'stacked-bar-chart', 'rose-chart', 'table', 'number-card', 'progress', 'scroll-list', 'metric-group', 'ranking'].includes(selectedComp.type);
  const hasFilterConfig = ['filter', 'date-range'].includes(selectedComp.type);
  
  // 筛选器、日期范围和排行榜组件需要数据源 tab
  const showDataTab = hasDataSource || hasFilterConfig || selectedComp.type === 'ranking';

  return (
    <div
      className="w-full h-full flex flex-col overflow-hidden border-l"
      style={{ background: '#ffffff', borderColor: '#e5e7eb' }}
    >
      {/* Header */}
      <div className="panel-section !pb-2">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <BarChart3 size={14} className="text-blue-500" />
            <span className="text-xs font-semibold text-gray-700">{selectedComp.name}</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              className="p-1 rounded hover:bg-gray-100 transition-colors"
              title="复制"
              onClick={() => duplicateComponent(selectedComp.id)}
            >
              <Copy size={12} className="text-gray-500" />
            </button>
            <button
              className="p-1 rounded hover:bg-gray-100 transition-colors"
              title="删除"
              onClick={() => removeComponent(selectedComp.id)}
            >
              <Trash2 size={12} className="text-red-500" />
            </button>
          </div>
        </div>
        {/* Tabs */}
        <div className="flex border-b" style={{ borderColor: '#e5e7eb' }}>
          <button
            className={`tab-btn ${activeTab === 'style' ? 'active' : ''}`}
            onClick={() => setActiveTab('style')}
          >
            <span className="flex items-center gap-1.5">
              <Settings2 size={12} />
              样式
            </span>
          </button>
          {(hasDataSource || hasFilterConfig) && (
            <button
              className={`tab-btn ${activeTab === 'data' ? 'active' : ''}`}
              onClick={() => setActiveTab('data')}
            >
              <span className="flex items-center gap-1.5">
                <Database size={12} />
                数据源
              </span>
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto designer-scrollbar">
        {activeTab === 'style' ? (
          <>
            <StyleTab component={selectedComp} />
            {/* 对于 filter/date-range 组件，在样式 tab 也显示筛选配置 */}
            {hasFilterConfig && selectedComp.type === 'filter' && <FilterConfigPanel component={selectedComp} updateConfig={updateComponentConfig} />}
            {hasFilterConfig && selectedComp.type === 'date-range' && <DateRangeConfigPanel component={selectedComp} updateConfig={updateComponentConfig} />}
            {selectedComp.type === 'ranking' && <RankingConfigPanel component={selectedComp} updateConfig={updateComponentConfig} showDataSource={false} />}
          </>
        ) : (
          <>
            {/* 筛选器组件在数据源 tab 显示数据源配置和关联组件 */}
            {hasFilterConfig && selectedComp.type === 'filter' && <FilterDataSourcePanel component={selectedComp} updateConfig={updateComponentConfig} />}
            {hasFilterConfig && selectedComp.type === 'date-range' && <DateRangeDataSourcePanel component={selectedComp} updateConfig={updateComponentConfig} />}
            {/* 排行榜组件在数据源 tab 显示数据源配置 */}
            {selectedComp.type === 'ranking' && <RankingConfigPanel component={selectedComp} updateConfig={updateComponentConfig} showDataSource={true} />}
            {/* 数字翻牌器显示自己的数据源配置 */}
            {selectedComp.type === 'number-card' && <NumberCardDataSourceConfig component={selectedComp} />}
            {/* 图表组件显示数据源面板 */}
            {hasDataSource && selectedComp.type !== 'ranking' && selectedComp.type !== 'number-card' && (
              <DataSourcePanel
                componentId={selectedComp.id}
                config={selectedComp.config}
                componentType={selectedComp.type}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* ===== Style Tab ===== */
function StyleTab({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const { updateChartStyle, updateAxisConfig, updateComponentConfig, updateComponentPosition, updateComponentSize } =
    useDesignerStore();

  return (
    <>
      {/* Position & Size */}
      <div className="panel-section mb-4">
        <div className="panel-section-title">位置与尺寸</div>
        <div className="grid grid-cols-2 gap-2">
          <div className="relative">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">X</span>
            <input
              type="number"
              className="designer-input w-full !pl-7"
              value={component.position.x}
              onChange={(e) => updateComponentPosition(component.id, { ...component.position, x: Number(e.target.value) })}
            />
          </div>
          <div className="relative">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">Y</span>
            <input
              type="number"
              className="designer-input w-full !pl-7"
              value={component.position.y}
              onChange={(e) => updateComponentPosition(component.id, { ...component.position, y: Number(e.target.value) })}
            />
          </div>
          {(component.type === 'filter' || component.type === 'date-range' || component.type === 'date') ? (
            <>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">宽</span>
                <input
                  type="text"
                  className="designer-input w-full !pl-7 bg-gray-50 text-gray-500"
                  value="自动"
                  disabled
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">高</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-7"
                  value={component.size.height}
                  onChange={(e) => updateComponentSize(component.id, { ...component.size, height: Number(e.target.value) })}
                />
              </div>
            </>
          ) : (
            <>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">宽</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-7"
                  value={component.size.width}
                  onChange={(e) => updateComponentSize(component.id, { ...component.size, width: Number(e.target.value) })}
                />
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">高</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-7"
                  value={component.size.height}
                  onChange={(e) => updateComponentSize(component.id, { ...component.size, height: Number(e.target.value) })}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Text Style Config for text component */}
      {component.type === 'text' && <TextStyleConfig component={component} />}

      {/* Appearance Settings - Combined */}
      <div className="panel-section">
        <div className="text-[11px] font-medium text-gray-700 mb-2">背景与边框</div>
        <div className="space-y-2">
          {/* 背景颜色 */}
          <ColorPicker
            value={component.chartStyle.backgroundColor}
            opacity={component.chartStyle.backgroundOpacity}
            onChange={(color, opacity) => updateChartStyle(component.id, { backgroundColor: color, backgroundOpacity: opacity })}
            label="背景"
            backgroundImage={component.chartStyle.backgroundImage}
            backgroundImageOpacity={component.chartStyle.backgroundImageOpacity}
            onBackgroundImageChange={(image, opacity) => updateChartStyle(component.id, { backgroundImage: image, backgroundImageOpacity: opacity })}
          />

          {/* 圆角 */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[9px] text-gray-500">圆角</label>
              {(() => {
                const isUnified = typeof component.chartStyle.borderRadius === 'number';
                return (
                  <button
                    className="text-[10px] text-blue-500 hover:text-blue-600"
                    onClick={() => {
                      if (isUnified) {
                        const val = component.chartStyle.borderRadius as number;
                        updateChartStyle(component.id, {
                          borderRadius: { topLeft: val, topRight: val, bottomLeft: val, bottomRight: val }
                        });
                      } else {
                        const obj = component.chartStyle.borderRadius as any;
                        updateChartStyle(component.id, { borderRadius: obj.topLeft || 0 });
                      }
                    }}
                  >
                    {isUnified ? '单独设置' : '统一设置'}
                  </button>
                );
              })()}
            </div>
            {typeof component.chartStyle.borderRadius === 'number' ? (
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">圆角</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-10"
                  min="0"
                  max="50"
                  value={component.chartStyle.borderRadius}
                  onChange={(e) => updateChartStyle(component.id, { borderRadius: Number(e.target.value) })}
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {(() => {
                  const obj = component.chartStyle.borderRadius as any;
                  const tl = obj.topLeft || 0;
                  const tr = obj.topRight || 0;
                  const bl = obj.bottomLeft || 0;
                  const br = obj.bottomRight || 0;
                  const setCorner = (key: string, v: number) => {
                    updateChartStyle(component.id, {
                      borderRadius: { ...obj, [key]: v }
                    });
                  };
                  return (
                    <>
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">左上</span>
                        <input type="number" className="designer-input w-full !pl-10" min="0" max="50" value={tl} onChange={(e) => setCorner('topLeft', Number(e.target.value))} />
                      </div>
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">右上</span>
                        <input type="number" className="designer-input w-full !pl-10" min="0" max="50" value={tr} onChange={(e) => setCorner('topRight', Number(e.target.value))} />
                      </div>
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">左下</span>
                        <input type="number" className="designer-input w-full !pl-10" min="0" max="50" value={bl} onChange={(e) => setCorner('bottomLeft', Number(e.target.value))} />
                      </div>
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">右下</span>
                        <input type="number" className="designer-input w-full !pl-10" min="0" max="50" value={br} onChange={(e) => setCorner('bottomRight', Number(e.target.value))} />
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>

          {/* 内边距 */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[9px] text-gray-500">内边距</label>
              {(() => {
                const isUnified = typeof component.chartStyle.padding === 'number';
                return (
                  <button
                    className="text-[10px] text-blue-500 hover:text-blue-600"
                    onClick={() => {
                      if (isUnified) {
                        const val = component.chartStyle.padding as number;
                        updateChartStyle(component.id, {
                          padding: { top: val, right: val, bottom: val, left: val }
                        });
                      } else {
                        const obj = component.chartStyle.padding as any;
                        updateChartStyle(component.id, { padding: obj.top || 0 });
                      }
                    }}
                  >
                    {isUnified ? '单独设置' : '统一设置'}
                  </button>
                );
              })()}
            </div>
            {typeof component.chartStyle.padding === 'number' ? (
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">边距</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-10"
                  min="0"
                  max="100"
                  value={component.chartStyle.padding}
                  onChange={(e) => updateChartStyle(component.id, { padding: Number(e.target.value) })}
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {(() => {
                  const pd = component.chartStyle.padding as any;
                  const t = pd.top || 0;
                  const r = pd.right || 0;
                  const b = pd.bottom || 0;
                  const l = pd.left || 0;
                  const setOne = (key: 'top' | 'right' | 'bottom' | 'left', v: number) => {
                    updateChartStyle(component.id, { padding: { ...pd, [key]: v } });
                  };
                  return (
                    <>
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">上</span>
                        <input type="number" className="designer-input w-full !pl-10" min="0" max="100" value={t} onChange={(e) => setOne('top', Number(e.target.value))} />
                      </div>
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">下</span>
                        <input type="number" className="designer-input w-full !pl-10" min="0" max="100" value={b} onChange={(e) => setOne('bottom', Number(e.target.value))} />
                      </div>
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">左</span>
                        <input type="number" className="designer-input w-full !pl-10" min="0" max="100" value={l} onChange={(e) => setOne('left', Number(e.target.value))} />
                      </div>
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">右</span>
                        <input type="number" className="designer-input w-full !pl-10" min="0" max="100" value={r} onChange={(e) => setOne('right', Number(e.target.value))} />
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>

          {/* 边框 */}
          <div className="space-y-1.5">
            <ColorPicker
              value={component.chartStyle.borderColor}
              opacity={component.chartStyle.borderOpacity}
              onChange={(color, opacity) => updateChartStyle(component.id, { borderColor: color, borderOpacity: opacity })}
              label="边框色"
            />
            <div className="relative flex items-center">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">粗细</span>
              <input
                type="number"
                className="designer-input w-full !pl-10 !pr-20"
                min="0"
                max="8"
                value={component.chartStyle.borderWidth}
                onChange={(e) => updateChartStyle(component.id, { borderWidth: Number(e.target.value) })}
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                {(['solid', 'dashed', 'dotted'] as const).map((style) => (
                  <button
                    key={style}
                    className={`w-6 h-5 flex items-center justify-center rounded text-[9px] ${
                      component.chartStyle.borderStyle === style ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                    onClick={() => updateChartStyle(component.id, { borderStyle: style })}
                  >
                    <svg width="12" height="2" viewBox="0 0 12 2">
                      <line
                        x1="0" y1="1" x2="12" y2="1"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeDasharray={style === 'dashed' ? '3 2' : style === 'dotted' ? '1 2' : undefined}
                      />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Axis Config (for charts) */}
      {['bar-chart', 'line-chart', 'area-chart', 'stacked-bar-chart'].includes(component.type) && (
        <div className="panel-section">
          <div className="panel-section-title flex items-center gap-1">
            <Axis3D size={9} />
            坐标轴
          </div>
          <div className="space-y-2">
            {/* X轴配置区域 */}
            <div className="space-y-1.5">
              <div className="text-[10px] text-gray-600 font-medium">X轴</div>
              <div className="grid grid-cols-2 gap-1.5">
                {/* X轴开关 */}
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">显示</span>
                  <div className="flex items-center justify-end pr-2 h-[26px] rounded-lg" style={{ background: '#F3F4F6', border: '1px solid #E5E7EB' }}>
                    <button
                      className={`w-7 h-4 rounded-full transition-colors ${
                        component.axisConfig.showXAxis ? 'bg-blue-500' : 'bg-gray-300'
                      }`}
                      onClick={() => updateAxisConfig(component.id, { showXAxis: !component.axisConfig.showXAxis })}
                    >
                      <div
                        className={`w-3 h-3 rounded-full bg-white transition-transform ${
                          component.axisConfig.showXAxis ? 'translate-x-3.5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                </div>
                {/* X字号 */}
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">字号</span>
                  <input
                    type="number"
                    className="designer-input w-full !pl-12"
                    value={component.axisConfig.xFontSize}
                    onChange={(e) => updateAxisConfig(component.id, { xFontSize: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {/* X颜色 */}
                <ColorPicker
                  value={component.axisConfig.xFontColor || '#6b7280'}
                  opacity={component.axisConfig.xFontOpacity ?? 1}
                  onChange={(color, opacity) => updateAxisConfig(component.id, { xFontColor: color, xFontOpacity: opacity })}
                  label="颜色"
                  showOpacity={true}
                />
                {/* X字体 */}
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">字体</span>
                  <select
                    className="designer-input w-full !pl-12 text-[10px]"
                    value={component.axisConfig.xFontFamily || 'Arial'}
                    onChange={(e) => updateAxisConfig(component.id, { xFontFamily: e.target.value })}
                  >
                    <option value="Arial">Arial</option>
                    <option value="Microsoft YaHei">微软雅黑</option>
                    <option value="SimSun">宋体</option>
                    <option value="SimHei">黑体</option>
                    <option value="KaiTi">楷体</option>
                    <option value="Times New Roman">Times New Roman</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {/* X字重 */}
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">字重</span>
                  <select
                    className="designer-input w-full !pl-12 text-[10px]"
                    value={component.axisConfig.xFontWeight || 'normal'}
                    onChange={(e) => updateAxisConfig(component.id, { xFontWeight: e.target.value })}
                  >
                    <option value="normal">正常</option>
                    <option value="bold">粗体</option>
                    <option value="100">100</option>
                    <option value="200">200</option>
                    <option value="300">300</option>
                    <option value="400">400</option>
                    <option value="500">500</option>
                    <option value="600">600</option>
                    <option value="700">700</option>
                    <option value="800">800</option>
                    <option value="900">900</option>
                  </select>
                </div>
                {/* X角度 */}
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">角度</span>
                  <input
                    type="number"
                    className="designer-input w-full !pl-12"
                    min="-90"
                    max="90"
                    step="15"
                    value={component.axisConfig.xAngle || 0}
                    onChange={(e) => updateAxisConfig(component.id, { xAngle: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {/* X轴颜色 */}
                <ColorPicker
                  value={component.axisConfig.xAxisColor || '#e5e7eb'}
                  opacity={component.axisConfig.xAxisOpacity ?? 1}
                  onChange={(color, opacity) => updateAxisConfig(component.id, { xAxisColor: color, xAxisOpacity: opacity })}
                  label="轴线"
                  showOpacity={true}
                />
                {/* X刻度显示 */}
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">刻度</span>
                  <div className="flex items-center justify-end pr-2 h-[26px] rounded-lg" style={{ background: '#F3F4F6', border: '1px solid #E5E7EB' }}>
                    <button
                      className={`w-7 h-4 rounded-full transition-colors ${
                        component.axisConfig.showXTick !== false ? 'bg-blue-500' : 'bg-gray-300'
                      }`}
                      onClick={() => updateAxisConfig(component.id, { showXTick: !(component.axisConfig.showXTick !== false) })}
                    >
                      <div
                        className={`w-3 h-3 rounded-full bg-white transition-transform ${
                          component.axisConfig.showXTick !== false ? 'translate-x-3.5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {/* X刻度颜色 */}
                <ColorPicker
                  value={component.axisConfig.xTickColor || '#e5e7eb'}
                  opacity={component.axisConfig.xTickOpacity ?? 1}
                  onChange={(color, opacity) => updateAxisConfig(component.id, { xTickColor: color, xTickOpacity: opacity })}
                  label="刻度色"
                  showOpacity={true}
                />
                {/* 占位保持布局 */}
                <div></div>
              </div>
            </div>

            {/* Y轴配置区域 */}
            <div className="space-y-1.5">
              <div className="text-[10px] text-gray-600 font-medium">Y轴</div>
              <div className="grid grid-cols-2 gap-1.5">
                {/* Y轴开关 */}
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">显示</span>
                  <div className="flex items-center justify-end pr-2 h-[26px] rounded-lg" style={{ background: '#F3F4F6', border: '1px solid #E5E7EB' }}>
                    <button
                      className={`w-7 h-4 rounded-full transition-colors ${
                        component.axisConfig.showYAxis ? 'bg-blue-500' : 'bg-gray-300'
                      }`}
                      onClick={() => updateAxisConfig(component.id, { showYAxis: !component.axisConfig.showYAxis })}
                    >
                      <div
                        className={`w-3 h-3 rounded-full bg-white transition-transform ${
                          component.axisConfig.showYAxis ? 'translate-x-3.5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                </div>
                {/* Y字号 */}
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">字号</span>
                  <input
                    type="number"
                    className="designer-input w-full !pl-12"
                    value={component.axisConfig.yFontSize}
                    onChange={(e) => updateAxisConfig(component.id, { yFontSize: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {/* Y颜色 */}
                <ColorPicker
                  value={component.axisConfig.yFontColor || '#6b7280'}
                  opacity={component.axisConfig.yFontOpacity ?? 1}
                  onChange={(color, opacity) => updateAxisConfig(component.id, { yFontColor: color, yFontOpacity: opacity })}
                  label="颜色"
                  showOpacity={true}
                />
                {/* Y字体 */}
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">字体</span>
                  <select
                    className="designer-input w-full !pl-12 text-[10px]"
                    value={component.axisConfig.yFontFamily || 'Arial'}
                    onChange={(e) => updateAxisConfig(component.id, { yFontFamily: e.target.value })}
                  >
                    <option value="Arial">Arial</option>
                    <option value="Microsoft YaHei">微软雅黑</option>
                    <option value="SimSun">宋体</option>
                    <option value="SimHei">黑体</option>
                    <option value="KaiTi">楷体</option>
                    <option value="Times New Roman">Times New Roman</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {/* Y字重 */}
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">字重</span>
                  <select
                    className="designer-input w-full !pl-12 text-[10px]"
                    value={component.axisConfig.yFontWeight || 'normal'}
                    onChange={(e) => updateAxisConfig(component.id, { yFontWeight: e.target.value })}
                  >
                    <option value="normal">正常</option>
                    <option value="bold">粗体</option>
                    <option value="100">100</option>
                    <option value="200">200</option>
                    <option value="300">300</option>
                    <option value="400">400</option>
                    <option value="500">500</option>
                    <option value="600">600</option>
                    <option value="700">700</option>
                    <option value="800">800</option>
                    <option value="900">900</option>
                  </select>
                </div>
                {/* Y角度 */}
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">角度</span>
                  <input
                    type="number"
                    className="designer-input w-full !pl-12"
                    min="-90"
                    max="90"
                    step="15"
                    value={component.axisConfig.yAngle || 0}
                    onChange={(e) => updateAxisConfig(component.id, { yAngle: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {/* Y轴颜色 */}
                <ColorPicker
                  value={component.axisConfig.yAxisColor || '#e5e7eb'}
                  opacity={component.axisConfig.yAxisOpacity ?? 1}
                  onChange={(color, opacity) => updateAxisConfig(component.id, { yAxisColor: color, yAxisOpacity: opacity })}
                  label="轴线"
                  showOpacity={true}
                />
                {/* Y刻度显示 */}
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">刻度</span>
                  <div className="flex items-center justify-end pr-2 h-[26px] rounded-lg" style={{ background: '#F3F4F6', border: '1px solid #E5E7EB' }}>
                    <button
                      className={`w-7 h-4 rounded-full transition-colors ${
                        component.axisConfig.showYTick !== false ? 'bg-blue-500' : 'bg-gray-300'
                      }`}
                      onClick={() => updateAxisConfig(component.id, { showYTick: !(component.axisConfig.showYTick !== false) })}
                    >
                      <div
                        className={`w-3 h-3 rounded-full bg-white transition-transform ${
                          component.axisConfig.showYTick !== false ? 'translate-x-3.5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {/* Y刻度颜色 */}
                <ColorPicker
                  value={component.axisConfig.yTickColor || '#e5e7eb'}
                  opacity={component.axisConfig.yTickOpacity ?? 1}
                  onChange={(color, opacity) => updateAxisConfig(component.id, { yTickColor: color, yTickOpacity: opacity })}
                  label="刻度色"
                  showOpacity={true}
                />
                {/* 占位保持布局 */}
                <div></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grid Config (for charts) */}
      {['bar-chart', 'line-chart', 'area-chart', 'radar-chart', 'stacked-bar-chart'].includes(component.type) && (
        <ChartGridConfig component={component} />
      )}

      {/* Chart-specific style configs */}
      {component.type === 'bar-chart' && <BarChartStyleConfig component={component} />}
      {component.type === 'line-chart' && <LineChartStyleConfig component={component} />}
      {component.type === 'radar-chart' && <RadarChartStyleConfig component={component} />}
      {component.type === 'area-chart' && <AreaChartStyleConfig component={component} />}
      {component.type === 'donut-chart' && <DonutChartStyleConfig component={component} />}
      {component.type === 'pie-chart' && <PieChartStyleConfig component={component} />}
      {component.type === 'rose-chart' && <RoseChartStyleConfig component={component} />}

      {/* Label config for chart components (only when data source is configured) */}
      {['bar-chart', 'line-chart', 'area-chart', 'stacked-bar-chart'].includes(component.type) && (
        <LabelConfigPanel
          componentId={component.id}
          labelConfig={(component.config as any).labelConfig}
        />
      )}

      {/* Legend config for chart components */}
      {['bar-chart', 'line-chart', 'radar-chart', 'area-chart', 'donut-chart', 'pie-chart', 'rose-chart', 'stacked-bar-chart'].includes(component.type) && (
        <LegendConfigPanel
          componentId={component.id}
          dataKeys={getChartDataKeys(component)}
        />
      )}

      {/* UI component configs */}
      {component.type === 'button' && <ButtonStyleConfig component={component} />}
      {component.type === 'search' && <SearchStyleConfig component={component} />}
      {component.type === 'select' && <SelectStyleConfig component={component} />}
      {component.type === 'date' && <DateStyleConfig component={component} />}
      {component.type === 'tabs' && <TabsStyleConfig component={component} />}
      {component.type === 'container' && <ContainerStyleConfig component={component} />}
      {component.type === 'divider' && <DividerStyleConfig component={component} />}
      {component.type === 'image' && <ImageStyleConfig component={component} />}
      {component.type === 'table' && <TableStyleConfig component={component} />}
      {component.type === 'number-card' && <NumberCardStyleConfig component={component} />}
      
    </>
  );
}

/* ===== Chart Grid Config ===== */
function ChartGridConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  // 始终从 store 读取最新状态，避免闭包陈旧值
  const freshComponent = useDesignerStore((s) =>
    s.components.find((c) => c.id === component.id)
  );
  const config = (freshComponent ?? component).config as BarChartConfig | LineChartConfig | AreaChartConfig | RadarChartConfig;
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);

  const grid = config.gridConfig || {
    show: true,
    color: '#d0d0d0',
    lineWidth: 1,
    lineStyle: 'dashed' as const,
    opacity: 0.5,
    showHorizontal: true,
    showVertical: true
  };

  // 从 store 实时读取最新 config，彻底避免闭包陈旧值问题
  const updateGrid = (partial: Partial<GridConfig>) => {
    const latest = useDesignerStore.getState().components.find((c) => c.id === component.id);
    if (!latest) return;
    const latestCfg = latest.config as BarChartConfig | LineChartConfig | AreaChartConfig | RadarChartConfig;
    const currentGrid: GridConfig = latestCfg.gridConfig || {
      show: true,
      color: '#d0d0d0',
      lineWidth: 1,
      lineStyle: 'dashed' as const,
      opacity: 0.5,
      showHorizontal: true,
      showVertical: true
    };
    updateConfig(component.id, { ...latestCfg, gridConfig: { ...currentGrid, ...partial } } as typeof latestCfg);
  };

  const lineStyleLabels: Record<GridConfig['lineStyle'], string> = { solid: '实线', dashed: '虚线', dotted: '点线' };

  return (
    <div className="panel-section">
      <div className="text-[11px] font-medium text-gray-700 mb-2">网格线配置</div>
      <div className="space-y-1.5">
        {/* 显示开关 */}
        <div className="grid grid-cols-2 gap-1.5">
          <div className="relative">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">横向</span>
            <div className="flex items-center justify-end pr-2 h-[26px] rounded-lg" style={{ background: '#F3F4F6', border: '1px solid #E5E7EB' }}>
              <button
                className={`w-7 h-4 rounded-full transition-colors ${
                  grid.showHorizontal ? 'bg-blue-500' : 'bg-gray-300'
                }`}
                onClick={() => updateGrid({ showHorizontal: !grid.showHorizontal })}
              >
                <div
                  className={`w-3 h-3 rounded-full bg-white transition-transform ${
                    grid.showHorizontal ? 'translate-x-3.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>
          <div className="relative">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">纵向</span>
            <div className="flex items-center justify-end pr-2 h-[26px] rounded-lg" style={{ background: '#F3F4F6', border: '1px solid #E5E7EB' }}>
              <button
                className={`w-7 h-4 rounded-full transition-colors ${
                  grid.showVertical ? 'bg-blue-500' : 'bg-gray-300'
                }`}
                onClick={() => updateGrid({ showVertical: !grid.showVertical })}
              >
                <div
                  className={`w-3 h-3 rounded-full bg-white transition-transform ${
                    grid.showVertical ? 'translate-x-3.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
        {/* 统一颜色配置 */}
        <ColorPicker
          value={grid.color}
          opacity={grid.opacity ?? 1}
          onChange={(color, opacity) => updateGrid({ color, opacity: opacity ?? 1 })}
          label="颜色"
        />

        {/* 粗细和样式配置 */}
        <div className="flex items-center gap-1 px-2 py-1.5 rounded-lg" style={{ background: '#F3F4F6', border: '1px solid #E5E7EB' }}>
          <span className="text-[10px] text-gray-500">粗细</span>
          <input
            type="number"
            className="w-12 text-[10px] text-gray-700 bg-transparent outline-none border-none text-center"
            min="0.5"
            max="5"
            step="0.5"
            value={grid.lineWidth ?? 1}
            onChange={(e) => updateGrid({ lineWidth: parseFloat(e.target.value) })}
          />
          <div className="w-px h-3.5 bg-gray-300" />
          <span className="text-[10px] text-gray-500">样式</span>
          <div className="flex gap-0.5 flex-1">
            {(Object.keys(lineStyleLabels) as GridConfig['lineStyle'][]).map((style) => (
              <button
                key={style}
                onClick={() => updateGrid({ lineStyle: style })}
                className={`flex-1 h-5 rounded text-[9px] ${
                  grid.lineStyle === style ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                }`}
              >
                {lineStyleLabels[style]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===== Bar Chart Style Config ===== */
function BarChartStyleConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const config = component.config as BarChartConfig;
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);
  const barStyle = config.barStyle || { borderWidth: 0, borderColor: '#000000', opacity: 1, borderRadius: 0 };
  const barStyles = config.barStyles || [];

  const updateBarStyle = (updates: Partial<typeof barStyle>) => {
    updateConfig(component.id, { ...config, barStyle: { ...barStyle, ...updates } } as BarChartConfig);
  };

  const updateBarStyles = (index: number, updates: Partial<BarSeriesStyle>) => {
    const newBarStyles = [...barStyles];
    newBarStyles[index] = { ...newBarStyles[index], ...updates };
    updateConfig(component.id, { ...config, barStyles: newBarStyles } as BarChartConfig);
  };

  const [expandedSeries, setExpandedSeries] = useState<number | null>(null);

  const toggleSeries = (index: number) => {
    setExpandedSeries(expandedSeries === index ? null : index);
  };

  return (
    <div className="panel-section">
      <div className="panel-section-title flex items-center gap-1">
        <BarChart3 size={9} />
        柱状图参数
      </div>
      <div className="space-y-1.5">
        <div className="grid grid-cols-2 gap-1.5">
          <div className="relative">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">柱宽</span>
            <input
              type="number"
              className="designer-input w-full !pl-10"
              min="8"
              max="60"
              value={config.barWidth}
              onChange={(e) => updateConfig(component.id, { ...config, barWidth: Number(e.target.value) } as BarChartConfig)}
            />
          </div>
          <div className="relative">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">间距</span>
            <input
              type="number"
              className="designer-input w-full !pl-10"
              min="0"
              max="20"
              value={config.barGap}
              onChange={(e) => updateConfig(component.id, { ...config, barGap: Number(e.target.value) } as BarChartConfig)}
            />
          </div>
        </div>


        {/* 标题栏配置 */}
        <div className="pt-2 border-t border-gray-100">
          <div className="panel-section-title text-[10px] mb-1">标题栏</div>
          <div className="space-y-1.5">
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">标题文本</span>
              <input
                type="text"
                className="designer-input w-full !pl-12"
                placeholder="输入标题..."
                value={config.titleBar?.text || ''}
                onChange={(e) => updateConfig(component.id, { 
                  ...config, 
                  titleBar: { ...config.titleBar, text: e.target.value } 
                } as BarChartConfig)}
              />
            </div>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">对齐</span>
              <div className="flex gap-0.5 pl-12">
                {(['left', 'center', 'right'] as const).map((align) => (
                  <button
                    key={align}
                    className={`flex-1 py-1 text-[9px] rounded border ${
                      (config.titleBar?.align || 'center') === align
                        ? 'bg-blue-50 border-blue-500 text-blue-600'
                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                    onClick={() => updateConfig(component.id, { 
                      ...config, 
                      titleBar: { ...config.titleBar, align } 
                    } as BarChartConfig)}
                  >
                    {align === 'left' ? '左' : align === 'center' ? '中' : '右'}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">字号</span>
                <input
                  type="number"
                  className="designer-input w-full !pl-12"
                  min="10"
                  max="32"
                  value={config.titleBar?.fontSize || 14}
                  onChange={(e) => updateConfig(component.id, { 
                    ...config, 
                    titleBar: { ...config.titleBar, fontSize: Number(e.target.value) } 
                  } as BarChartConfig)}
                />
              </div>
              <ColorPicker
                value={config.titleBar?.color || '#333333'}
                opacity={config.titleBar?.opacity ?? 1}
                onChange={(color, opacity) => updateConfig(component.id, { 
                  ...config, 
                  titleBar: { ...config.titleBar, color, opacity: opacity ?? 1 } 
                } as BarChartConfig)}
                label="颜色"
                showOpacity={true}
              />
            </div>
            <div className="pt-1 border-t border-gray-100">
              <div className="text-[8px] text-gray-400 mb-1">内边距</div>
              <div className="grid grid-cols-4 gap-1">
                {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
                  <div key={side} className="flex items-center gap-0.5">
                    <span className="text-[8px] text-gray-400">{side === 'top' ? '上' : side === 'right' ? '右' : side === 'bottom' ? '下' : '左'}</span>
                    <input
                      type="number"
                      className="designer-input w-full"
                      min="0"
                      max="20"
                      value={config.titleBar?.padding?.[side] ?? 8}
                      onChange={(e) => {
                        const padding = config.titleBar?.padding || { top: 8, right: 8, bottom: 8, left: 8 };
                        updateConfig(component.id, { 
                          ...config, 
                          titleBar: { ...config.titleBar, padding: { ...padding, [side]: Number(e.target.value) } } 
                        } as BarChartConfig);
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className="pt-1 border-t border-gray-100">
              <div className="text-[8px] text-gray-400 mb-1">边框</div>
              <div className="grid grid-cols-2 gap-1.5">
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">宽度</span>
                  <input
                    type="number"
                    className="designer-input w-full !pl-12"
                    min="0"
                    max="5"
                    value={config.titleBar?.borderWidth ?? 0}
                    onChange={(e) => updateConfig(component.id, { 
                      ...config, 
                      titleBar: { ...config.titleBar, borderWidth: Number(e.target.value) } 
                    } as BarChartConfig)}
                  />
                </div>
                <ColorPicker
                  value={config.titleBar?.borderColor || '#e5e7eb'}
                  opacity={config.titleBar?.borderOpacity ?? 1}
                  onChange={(color, opacity) => updateConfig(component.id, { 
                    ...config, 
                    titleBar: { ...config.titleBar, borderColor: color, borderOpacity: opacity ?? 1 } 
                  } as BarChartConfig)}
                  label="边框色"
                  showOpacity={true}
                />
              </div>
            </div>
            <div className="pt-1 border-t border-gray-100">
              <ColorPicker
                value={config.titleBar?.backgroundColor || '#f9fafb'}
                opacity={config.titleBar?.backgroundOpacity ?? 1}
                onChange={(color, opacity) => updateConfig(component.id, { 
                  ...config, 
                  titleBar: { ...config.titleBar, backgroundColor: color, backgroundOpacity: opacity ?? 1 } 
                } as BarChartConfig)}
                label="背景色"
                showOpacity={true}
              />
            </div>
          </div>
        </div>

        {/* 独立系列样式配置 */}
        {config.dataKeys.length > 0 && (
          <>
            <div className="panel-section-title text-[10px] mt-3 mb-1">独立系列样式</div>
            <div className="text-[8px] text-gray-400 mb-2">为每个数据系列单独设置样式（覆盖全局设置）</div>
            <div className="space-y-1">
              {config.dataKeys.map((key, index) => {
                const seriesStyle = barStyles[index] || {};
                const isExpanded = expandedSeries === index;
                const hasCustomStyle = Object.keys(seriesStyle).length > 0;
                
                return (
                  <div key={key} className="border border-gray-200 rounded">
                    <button
                      className="w-full px-2 py-1.5 flex items-center justify-between hover:bg-gray-50"
                      onClick={() => toggleSeries(index)}
                    >
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded"
                          style={{ backgroundColor: config.colors[index % config.colors.length] }}
                        />
                        <span className="text-[10px] text-gray-700">{key}</span>
                        {hasCustomStyle && <span className="text-[8px] text-blue-500">●</span>}
                      </div>
                      <span className="text-[10px] text-gray-400">{isExpanded ? '▼' : '▶'}</span>
                    </button>
                    
                    {isExpanded && (
                      <div className="px-2 pb-2 space-y-1.5 border-t border-gray-100">
                        {/* 填充模式选择 */}
                        <div className="mt-2">
                          <label className="text-[9px] text-gray-500 mb-1 block">填充模式</label>
                          <div className="grid grid-cols-2 gap-1">
                            <button
                              className={`py-1 px-2 text-[9px] rounded border transition-colors ${
                                !seriesStyle.fillPattern || seriesStyle.fillPattern === 'none'
                                  ? 'bg-blue-50 border-blue-500 text-blue-600'
                                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                              }`}
                              onClick={() => updateBarStyles(index, { fillPattern: 'none' })}
                            >
                              纯色填充
                            </button>
                            <button
                              className={`py-1 px-2 text-[9px] rounded border transition-colors ${
                                seriesStyle.fillPattern && seriesStyle.fillPattern !== 'none'
                                  ? 'bg-blue-50 border-blue-500 text-blue-600'
                                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                              }`}
                              onClick={() => updateBarStyles(index, { fillPattern: 'diagonal-stripes' })}
                            >
                              图案填充
                            </button>
                          </div>
                        </div>

                        {/* 纯色填充配置 */}
                        {(!seriesStyle.fillPattern || seriesStyle.fillPattern === 'none') && (
                          <>
                            <div className="flex items-center gap-1">
                              <span className="text-[9px] text-gray-400 whitespace-nowrap">颜色</span>
                              <ColorPicker
                                value={seriesStyle.color || config.colors[index % config.colors.length]}
                                onChange={(color) => updateBarStyles(index, { color })}
                                label="颜色"
                                showOpacity={false}
                              />
                              {seriesStyle.color && (
                                <button
                                  className="text-[8px] text-gray-500 hover:text-blue-500"
                                  onClick={() => updateBarStyles(index, { color: undefined })}
                                >
                                  重置
                                </button>
                              )}
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="text-[9px] text-gray-400 whitespace-nowrap">透明度</span>
                              <input
                                type="range"
                                className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                min="0"
                                max="1"
                                step="0.1"
                                value={seriesStyle.opacity ?? 1}
                                onChange={(e) => updateBarStyles(index, { opacity: Number(e.target.value) })}
                              />
                              <span className="text-[9px] text-gray-500 w-8 text-right">{Math.round((seriesStyle.opacity ?? 1) * 100)}%</span>
                            </div>
                          </>
                        )}
                        
                        {/* 边框和圆角 */}
                        <div className="flex items-center gap-1 px-2 py-1.5 rounded-lg" style={{ background: '#F3F4F6', border: '1px solid #E5E7EB' }}>
                          <span className="text-[10px] text-gray-500">边框</span>
                          <input
                            type="number"
                            className="w-12 text-[10px] text-gray-700 bg-transparent outline-none border-none text-center"
                            min="0"
                            max="10"
                            value={seriesStyle.borderWidth ?? 0}
                            onChange={(e) => updateBarStyles(index, { borderWidth: Number(e.target.value) })}
                          />
                          <div className="w-px h-3.5 bg-gray-300" />
                          <span className="text-[10px] text-gray-500">圆角</span>
                          <input
                            type="number"
                            className="w-12 text-[10px] text-gray-700 bg-transparent outline-none border-none text-center"
                            min="0"
                            max="20"
                            value={seriesStyle.borderRadius ?? 0}
                            onChange={(e) => updateBarStyles(index, { borderRadius: Number(e.target.value) })}
                          />
                        </div>
                        
                        {/* 边框色 */}
                        <div className="flex items-center gap-1">
                          <span className="text-[9px] text-gray-400 whitespace-nowrap">边框色</span>
                          <ColorPicker
                            value={seriesStyle.borderColor || '#000000'}
                            onChange={(color) => updateBarStyles(index, { borderColor: color })}
                            label="边框"
                            showOpacity={false}
                          />
                        </div>
                        
                        {/* 图案填充配置 */}
                        {seriesStyle.fillPattern && seriesStyle.fillPattern !== 'none' && (
                          <>
                            <div className="pt-1 border-t border-gray-100">
                              <label className="text-[9px] text-gray-500 mb-1 block">图案类型</label>
                              <div className="grid grid-cols-3 gap-0.5">
                                {[
                                  { value: 'diagonal-stripes', label: '斜纹' },
                                  { value: 'cross-stripes', label: '十字' },
                                  { value: 'dots', label: '点状' },
                                  { value: 'grid', label: '网格' },
                                  { value: 'zigzag', label: '锯齿' },
                                  { value: 'waves', label: '波浪' },
                                  { value: 'blocks', label: '块状' },
                                  { value: 'horizontal-stripes', label: '横纹' },
                                ].map((pattern) => (
                                  <button
                                    key={pattern.value}
                                    className={`py-0.5 px-0.5 text-[8px] rounded border transition-colors ${
                                      seriesStyle.fillPattern === pattern.value
                                        ? 'bg-blue-50 border-blue-500 text-blue-600'
                                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                                    }`}
                                    onClick={() => updateBarStyles(index, { fillPattern: pattern.value as any })}
                                  >
                                    {pattern.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="text-[9px] text-gray-400 whitespace-nowrap">前景色</span>
                              <ColorPicker
                                value={seriesStyle.patternForegroundColor || '#ffffff'}
                                onChange={(color) => updateBarStyles(index, { patternForegroundColor: color })}
                                label="前景"
                                showOpacity={false}
                              />
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="text-[9px] text-gray-400 whitespace-nowrap">背景色</span>
                              <ColorPicker
                                value={seriesStyle.patternBackgroundColor || config.colors[index % config.colors.length]}
                                onChange={(color) => updateBarStyles(index, { patternBackgroundColor: color })}
                                label="背景"
                                showOpacity={false}
                              />
                              <span className="text-[9px] text-gray-400 whitespace-nowrap ml-1">透明</span>
                              <input
                                type="range"
                                className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                min="0"
                                max="1"
                                step="0.05"
                                value={seriesStyle.patternBackgroundOpacity ?? 1}
                                onChange={(e) => updateBarStyles(index, { patternBackgroundOpacity: Number(e.target.value) })}
                              />
                              <span className="text-[9px] text-gray-500 w-8 text-right">{Math.round((seriesStyle.patternBackgroundOpacity ?? 1) * 100)}%</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="text-[9px] text-gray-400 whitespace-nowrap">图案大小</span>
                              <input
                                type="range"
                                className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                min="4"
                                max="20"
                                step="1"
                                value={seriesStyle.patternSize || 8}
                                onChange={(e) => updateBarStyles(index, { patternSize: Number(e.target.value) })}
                              />
                              <span className="text-[9px] text-gray-500 w-6 text-right">{seriesStyle.patternSize || 8}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="text-[9px] text-gray-400 whitespace-nowrap">线条粗细</span>
                              <input
                                type="range"
                                className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                min="0.5"
                                max="5"
                                step="0.5"
                                value={seriesStyle.patternStrokeWidth ?? 1}
                                onChange={(e) => updateBarStyles(index, { patternStrokeWidth: Number(e.target.value) })}
                              />
                              <span className="text-[9px] text-gray-500 w-8 text-right">{seriesStyle.patternStrokeWidth ?? 1}px</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="text-[9px] text-gray-400 whitespace-nowrap">图案透明</span>
                              <input
                                type="range"
                                className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                min="0"
                                max="1"
                                step="0.1"
                                value={seriesStyle.patternOpacity ?? 1}
                                onChange={(e) => updateBarStyles(index, { patternOpacity: Number(e.target.value) })}
                              />
                              <span className="text-[9px] text-gray-500 w-8 text-right">{Math.round((seriesStyle.patternOpacity ?? 1) * 100)}%</span>
                            </div>
                          </>
                        )}
                        
                        {/* 重置按钮 */}
                        {hasCustomStyle && (
                          <button
                            className="w-full py-1 text-[9px] text-red-500 hover:bg-red-50 rounded border border-red-200"
                            onClick={() => {
                              const newBarStyles = [...barStyles];
                              newBarStyles[index] = {};
                              updateConfig(component.id, { ...config, barStyles: newBarStyles } as BarChartConfig);
                            }}
                          >
                            重置此系列样式
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ===== Line Chart Style Config ===== */
function LineChartStyleConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const config = component.config as LineChartConfig;
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);

  return (
    <div className="panel-section">
      <div className="panel-section-title flex items-center gap-1">
        <LineChart size={9} />
        折线图参数
      </div>
      <div className="space-y-1.5">
        <div className="grid grid-cols-2 gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-gray-500">平滑</span>
            <button
              className={`w-7 h-4 rounded-full transition-colors ${config.smooth ? 'bg-blue-500' : 'bg-gray-300'}`}
              onClick={() => updateConfig(component.id, { ...config, smooth: !config.smooth } as LineChartConfig)}
            >
              <div className={`w-3 h-3 rounded-full bg-white transition-transform ${config.smooth ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
            </button>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-gray-500">数据点</span>
            <button
              className={`w-7 h-4 rounded-full transition-colors ${config.showDot ? 'bg-blue-500' : 'bg-gray-300'}`}
              onClick={() => updateConfig(component.id, { ...config, showDot: !config.showDot } as LineChartConfig)}
            >
              <div className={`w-3 h-3 rounded-full bg-white transition-transform ${config.showDot ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>
        <div className="relative">
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">图例</span>
          <select
            className="designer-input w-full !pl-10"
            value={config.legendPosition}
            onChange={(e) => updateConfig(component.id, { ...config, legendPosition: e.target.value as LineChartConfig['legendPosition'] } as LineChartConfig)}
          >
            <option value="top">顶部</option>
            <option value="bottom">底部</option>
            <option value="left">左侧</option>
            <option value="right">右侧</option>
          </select>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[9px] text-gray-400 whitespace-nowrap">颜色</span>
          <div className="flex gap-0.5">
            {config.colors.map((color, i) => (
              <ColorPicker
                key={i}
                value={color}
                onChange={(newColor) => {
                  const newColors = [...config.colors];
                  newColors[i] = newColor;
                  updateConfig(component.id, { ...config, colors: newColors } as LineChartConfig);
                }}
                label={`颜色${i + 1}`}
                showOpacity={false}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===== Radar Chart Style Config ===== */
function RadarChartStyleConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const config = component.config as RadarChartConfig;
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);

  return (
    <div className="panel-section">
      <div className="panel-section-title flex items-center gap-1">
        <Radar size={9} />
        雷达图参数
      </div>
      <div className="space-y-1.5">
        <div className="relative">
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">图例</span>
          <select
            className="designer-input w-full !pl-10"
            value={config.legendPosition}
            onChange={(e) => updateConfig(component.id, { ...config, legendPosition: e.target.value as RadarChartConfig['legendPosition'] } as RadarChartConfig)}
          >
            <option value="top">顶部</option>
            <option value="bottom">底部</option>
            <option value="left">左侧</option>
            <option value="right">右侧</option>
          </select>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[9px] text-gray-400 whitespace-nowrap">颜色</span>
          <div className="flex gap-0.5">
            {config.colors.map((color, i) => (
              <ColorPicker
                key={i}
                value={color}
                onChange={(newColor) => {
                  const newColors = [...config.colors];
                  newColors[i] = newColor;
                  updateConfig(component.id, { ...config, colors: newColors } as RadarChartConfig);
                }}
                label={`颜色${i + 1}`}
                showOpacity={false}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===== Area Chart Style Config ===== */
function AreaChartStyleConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const config = component.config as AreaChartConfig;
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);

  return (
    <div className="panel-section">
      <div className="panel-section-title flex items-center gap-1">
        <AreaChart size={9} />
        面积图参数
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-gray-500">平滑</span>
          <button
            className={`w-7 h-4 rounded-full transition-colors ${config.smooth ? 'bg-blue-500' : 'bg-gray-300'}`}
            onClick={() => updateConfig(component.id, { ...config, smooth: !config.smooth } as AreaChartConfig)}
          >
            <div className={`w-3 h-3 rounded-full bg-white transition-transform ${config.smooth ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
          </button>
        </div>
        <div className="relative">
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">图例</span>
          <select
            className="designer-input w-full !pl-10"
            value={config.legendPosition}
            onChange={(e) => updateConfig(component.id, { ...config, legendPosition: e.target.value as AreaChartConfig['legendPosition'] } as AreaChartConfig)}
          >
            <option value="top">顶部</option>
            <option value="bottom">底部</option>
            <option value="left">左侧</option>
            <option value="right">右侧</option>
          </select>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[9px] text-gray-400 whitespace-nowrap">颜色</span>
          <div className="flex gap-0.5">
            {config.colors.map((color, i) => (
              <ColorPicker
                key={i}
                value={color}
                onChange={(newColor) => {
                  const newColors = [...config.colors];
                  newColors[i] = newColor;
                  updateConfig(component.id, { ...config, colors: newColors } as AreaChartConfig);
                }}
                label={`颜色${i + 1}`}
                showOpacity={false}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===== Donut Chart Style Config ===== */
function DonutChartStyleConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const config = component.config as DonutChartConfig;
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);

  // 预设颜色方案
  const colorSchemes = [
    { name: '默认', colors: ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'] },
    { name: '暖色', colors: ['#ef4444', '#f97316', '#f59e0b', '#eab308', '#f43f5e', '#ec4899', '#d946ef', '#a855f7'] },
    { name: '冷色', colors: ['#3b82f6', '#06b6d4', '#14b8a6', '#10b981', '#6366f1', '#8b5cf6', '#0ea5e9', '#22d3ee'] },
    { name: '商务', colors: ['#1e3a5f', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#1e40af', '#1d4ed8', '#2563eb'] },
    { name: '自然', colors: ['#16a34a', '#22c55e', '#4ade80', '#86efac', '#15803d', '#166534', '#14532d', '#052e16'] },
    { name: '柔和', colors: ['#fca5a5', '#fdba74', '#fcd34d', '#86efac', '#93c5fd', '#c4b5fd', '#f9a8d4', '#fda4af'] },
    { name: '高对比', colors: ['#000000', '#333333', '#666666', '#999999', '#cccccc', '#ffffff', '#444444', '#888888'] },
    { name: '渐变蓝', colors: ['#1e3a8a', '#1e40af', '#1d4ed8', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'] },
  ];

  const applyColorScheme = (schemeIndex: number) => {
    const scheme = colorSchemes[schemeIndex];
    const newData = config.data.map((item, i) => ({
      ...item,
      color: scheme.colors[i % scheme.colors.length]
    }));
    updateConfig(component.id, { ...config, data: newData, colorScheme: scheme.name } as DonutChartConfig);
  };

  const updatePatternConfig = (updates: Partial<DonutChartConfig>) => {
    updateConfig(component.id, { ...config, ...updates } as DonutChartConfig);
  };

  return (
    <div className="panel-section">
      <div className="panel-section-title flex items-center gap-1">
        <Disc size={9} />
        环形图参数
      </div>
      <div className="space-y-1.5">
        <div className="grid grid-cols-2 gap-1.5">
          <div className="relative">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">外半径</span>
            <input
              type="number"
              className="designer-input w-full !pl-10"
              min="40"
              max="200"
              value={config.outerRadius || 80}
              onChange={(e) => updateConfig(component.id, { ...config, outerRadius: Number(e.target.value) } as DonutChartConfig)}
            />
          </div>
          <div className="relative">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">内半径</span>
            <input
              type="number"
              className="designer-input w-full !pl-10"
              min="0"
              max="100"
              value={config.innerRadius || 60}
              onChange={(e) => updateConfig(component.id, { ...config, innerRadius: Number(e.target.value) } as DonutChartConfig)}
            />
          </div>
        </div>

        {/* 数据标签配置 */}
        <div className="pt-2 border-t border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-gray-500">数据标签</span>
            <button
              className={`w-7 h-4 rounded-full transition-colors ${config.showDataLabel ? 'bg-blue-500' : 'bg-gray-300'}`}
              onClick={() => updateConfig(component.id, { ...config, showDataLabel: !config.showDataLabel } as DonutChartConfig)}
            >
              <div className={`w-3 h-3 rounded-full bg-white transition-transform ${config.showDataLabel ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
            </button>
          </div>
          
          {config.showDataLabel && (
            <div className="space-y-2">
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">位置</span>
                <select
                  className="designer-input w-full !pl-10"
                  value={config.labelPosition || 'outside'}
                  onChange={(e) => updateConfig(component.id, { ...config, labelPosition: e.target.value as 'inside' | 'outside' } as DonutChartConfig)}
                >
                  <option value="inside">居内</option>
                  <option value="outside">居外</option>
                </select>
              </div>

              <div className="pt-2 border-t border-gray-100">
                <label className="designer-label text-[10px] mb-1">标签样式</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <span className="text-[9px] text-gray-500">字号</span>
                    <input
                      type="number"
                      className="designer-input w-full"
                      min="8"
                      max="20"
                      value={config.labelFontSize || 11}
                      onChange={(e) => updateConfig(component.id, { ...config, labelFontSize: Number(e.target.value) } as DonutChartConfig)}
                    />
                  </div>
                  <div>
                    <span className="text-[9px] text-gray-500">颜色</span>
                    <ColorPicker
                      value={config.labelColor || '#666666'}
                      onChange={(color) => updateConfig(component.id, { ...config, labelColor: color } as DonutChartConfig)}
                      showOpacity={false}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5 mt-1.5">
                  <div className="relative">
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[9px] text-gray-400 pointer-events-none">字重</span>
                    <select
                      className="designer-input w-full !pl-9 text-[11px]"
                      value={config.labelFontWeight || 400}
                      onChange={(e) => updateConfig(component.id, { ...config, labelFontWeight: Number(e.target.value) } as DonutChartConfig)}
                    >
                      <option value={100}>极细</option>
                      <option value={200}>特细</option>
                      <option value={300}>细体</option>
                      <option value={400}>常规</option>
                      <option value={500}>中等</option>
                      <option value={600}>半粗</option>
                      <option value={700}>粗体</option>
                      <option value={800}>特粗</option>
                      <option value={900}>极粗</option>
                    </select>
                  </div>
                  <div>
                    <span className="text-[9px] text-gray-500">透明度</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="range"
                        className="flex-1 h-1 accent-blue-500"
                        min="0"
                        max="1"
                        step="0.05"
                        value={config.labelOpacity ?? 1}
                        onChange={(e) => updateConfig(component.id, { ...config, labelOpacity: Number(e.target.value) } as DonutChartConfig)}
                      />
                      <span className="text-[10px] text-gray-500 w-7 text-right tabular-nums">{Math.round((config.labelOpacity ?? 1) * 100)}%</span>
                    </div>
                  </div>
                </div>
                <div className="relative mt-1.5">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[9px] text-gray-400 pointer-events-none">字体</span>
                  <select
                    className="designer-input w-full !pl-9 text-[11px]"
                    value={config.labelFontFamily || 'inherit'}
                    onChange={(e) => updateConfig(component.id, { ...config, labelFontFamily: e.target.value } as DonutChartConfig)}
                  >
                    <option value="inherit">系统默认</option>
                    <option value="Inter, sans-serif">Inter</option>
                    <option value="'PingFang SC', sans-serif">苹方</option>
                    <option value="'Microsoft YaHei', sans-serif">微软雅黑</option>
                    <option value="'Helvetica Neue', sans-serif">Helvetica</option>
                    <option value="'Courier New', monospace">等宽</option>
                    <option value="Georgia, serif">衬线体</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100">
                <label className="designer-label text-[10px] mb-1">数值样式</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <span className="text-[9px] text-gray-500">字号</span>
                    <input
                      type="number"
                      className="designer-input w-full"
                      min="8"
                      max="20"
                      value={config.valueFontSize || 12}
                      onChange={(e) => updateConfig(component.id, { ...config, valueFontSize: Number(e.target.value) } as DonutChartConfig)}
                    />
                  </div>
                  <div>
                    <span className="text-[9px] text-gray-500">颜色</span>
                    <ColorPicker
                      value={config.valueColor || '#333333'}
                      onChange={(color) => updateConfig(component.id, { ...config, valueColor: color } as DonutChartConfig)}
                      showOpacity={false}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5 mt-1.5">
                  <div className="relative">
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[9px] text-gray-400 pointer-events-none">字重</span>
                    <select
                      className="designer-input w-full !pl-9 text-[11px]"
                      value={config.valueFontWeight || 600}
                      onChange={(e) => updateConfig(component.id, { ...config, valueFontWeight: Number(e.target.value) } as DonutChartConfig)}
                    >
                      <option value={100}>极细</option>
                      <option value={200}>特细</option>
                      <option value={300}>细体</option>
                      <option value={400}>常规</option>
                      <option value={500}>中等</option>
                      <option value={600}>半粗</option>
                      <option value={700}>粗体</option>
                      <option value={800}>特粗</option>
                      <option value={900}>极粗</option>
                    </select>
                  </div>
                  <div>
                    <span className="text-[9px] text-gray-500">透明度</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="range"
                        className="flex-1 h-1 accent-blue-500"
                        min="0"
                        max="1"
                        step="0.05"
                        value={config.valueOpacity ?? 1}
                        onChange={(e) => updateConfig(component.id, { ...config, valueOpacity: Number(e.target.value) } as DonutChartConfig)}
                      />
                      <span className="text-[10px] text-gray-500 w-7 text-right tabular-nums">{Math.round((config.valueOpacity ?? 1) * 100)}%</span>
                    </div>
                  </div>
                </div>
                <div className="relative mt-1.5">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[9px] text-gray-400 pointer-events-none">字体</span>
                  <select
                    className="designer-input w-full !pl-9 text-[11px]"
                    value={config.valueFontFamily || 'inherit'}
                    onChange={(e) => updateConfig(component.id, { ...config, valueFontFamily: e.target.value } as DonutChartConfig)}
                  >
                    <option value="inherit">系统默认</option>
                    <option value="Inter, sans-serif">Inter</option>
                    <option value="'PingFang SC', sans-serif">苹方</option>
                    <option value="'Microsoft YaHei', sans-serif">微软雅黑</option>
                    <option value="'Helvetica Neue', sans-serif">Helvetica</option>
                    <option value="'Courier New', monospace">等宽</option>
                    <option value="Georgia, serif">衬线体</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-1.5 mt-1.5">
                  <div className="relative">
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">格式</span>
                    <select
                      className="designer-input w-full !pl-10"
                      value={config.valueFormat || 'normal'}
                      onChange={(e) => updateConfig(component.id, { ...config, valueFormat: e.target.value as 'normal' | 'thousand' | 'tenThousand' } as DonutChartConfig)}
                    >
                      <option value="normal">常规</option>
                      <option value="thousand">千</option>
                      <option value="tenThousand">万</option>
                    </select>
                  </div>
                  <div className="relative">
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">小数</span>
                    <input
                      type="number"
                      className="designer-input w-full !pl-10"
                      min="0"
                      max="4"
                      value={config.valueDecimal ?? 0}
                      onChange={(e) => updateConfig(component.id, { ...config, valueDecimal: Number(e.target.value) } as DonutChartConfig)}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 中心内容 */}
        <div className="pt-2 border-t border-gray-200">
          <label className="designer-label mb-1.5">中心内容</label>

          {/* 中心数值 */}
          <div className="flex items-center gap-1.5 mb-1.5">
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                className="w-3 h-3 accent-blue-500"
                checked={config.showCenterValue !== false}
                onChange={(e) => updateConfig(component.id, { ...config, showCenterValue: e.target.checked } as DonutChartConfig)}
              />
              <span className="designer-label text-[10px]">显示数值</span>
            </label>
          </div>
          {(config.showCenterValue !== false) && (
            <div className="mb-2 pl-1 border-l-2 border-blue-100 ml-0.5 space-y-1.5">
              <div>
                <span className="text-[9px] text-gray-500">数值文本（留空显示合计）</span>
                <input
                  className="designer-input w-full text-[11px] mt-0.5"
                  value={config.centerValue || ''}
                  onChange={(e) => updateConfig(component.id, { ...config, centerValue: e.target.value } as DonutChartConfig)}
                  placeholder="自动显示合计"
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <div>
                  <span className="text-[9px] text-gray-500">字号</span>
                  <input
                    type="number"
                    className="designer-input w-full"
                    min="10"
                    max="48"
                    value={config.centerValueFontSize || 24}
                    onChange={(e) => updateConfig(component.id, { ...config, centerValueFontSize: Number(e.target.value) } as DonutChartConfig)}
                  />
                </div>
                <div>
                  <span className="text-[9px] text-gray-500">颜色</span>
                  <div className="flex items-center gap-1 mt-0.5">
                    <input
                      type="color"
                      className="w-6 h-6 rounded border border-gray-200 cursor-pointer"
                      value={config.centerValueColor || '#e2e8f0'}
                      onChange={(e) => updateConfig(component.id, { ...config, centerValueColor: e.target.value } as DonutChartConfig)}
                    />
                    <input
                      className="designer-input flex-1 text-[11px]"
                      value={config.centerValueColor || '#e2e8f0'}
                      onChange={(e) => updateConfig(component.id, { ...config, centerValueColor: e.target.value } as DonutChartConfig)}
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[9px] text-gray-400 pointer-events-none">字重</span>
                  <select
                    className="designer-input w-full !pl-9 text-[11px]"
                    value={config.centerValueFontWeight || 700}
                    onChange={(e) => updateConfig(component.id, { ...config, centerValueFontWeight: Number(e.target.value) } as DonutChartConfig)}
                  >
                    <option value={100}>极细</option>
                    <option value={200}>特细</option>
                    <option value={300}>细体</option>
                    <option value={400}>常规</option>
                    <option value={500}>中等</option>
                    <option value={600}>半粗</option>
                    <option value={700}>粗体</option>
                    <option value={800}>特粗</option>
                    <option value={900}>极粗</option>
                  </select>
                </div>
                <div>
                  <span className="text-[9px] text-gray-500">透明度</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="range"
                      className="flex-1 h-1 accent-blue-500"
                      min="0"
                      max="1"
                      step="0.05"
                      value={config.centerValueOpacity ?? 1}
                      onChange={(e) => updateConfig(component.id, { ...config, centerValueOpacity: Number(e.target.value) } as DonutChartConfig)}
                    />
                    <span className="text-[10px] text-gray-500 w-7 text-right tabular-nums">{Math.round((config.centerValueOpacity ?? 1) * 100)}%</span>
                  </div>
                </div>
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[9px] text-gray-400 pointer-events-none">字体</span>
                <select
                  className="designer-input w-full !pl-9 text-[11px]"
                  value={config.centerValueFontFamily || 'inherit'}
                  onChange={(e) => updateConfig(component.id, { ...config, centerValueFontFamily: e.target.value } as DonutChartConfig)}
                >
                  <option value="inherit">系统默认</option>
                  <option value="Inter, sans-serif">Inter</option>
                  <option value="'PingFang SC', sans-serif">苹方</option>
                  <option value="'Microsoft YaHei', sans-serif">微软雅黑</option>
                  <option value="'Helvetica Neue', sans-serif">Helvetica</option>
                  <option value="'Courier New', monospace">等宽</option>
                  <option value="Georgia, serif">衬线体</option>
                </select>
              </div>
            </div>
          )}

          {/* 中心文本 */}
          <div className="flex items-center gap-1.5 mb-1.5">
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                className="w-3 h-3 accent-blue-500"
                checked={config.showCenterText !== false}
                onChange={(e) => updateConfig(component.id, { ...config, showCenterText: e.target.checked } as DonutChartConfig)}
              />
              <span className="designer-label text-[10px]">显示文本</span>
            </label>
          </div>
          {(config.showCenterText !== false) && (
            <div className="pl-1 border-l-2 border-blue-100 ml-0.5 space-y-1.5">
              <div>
                <span className="text-[9px] text-gray-500">文本内容</span>
                <input
                  className="designer-input w-full text-[11px] mt-0.5"
                  value={config.centerText || ''}
                  onChange={(e) => updateConfig(component.id, { ...config, centerText: e.target.value } as DonutChartConfig)}
                  placeholder="如：总计"
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <div>
                  <span className="text-[9px] text-gray-500">字号</span>
                  <input
                    type="number"
                    className="designer-input w-full"
                    min="8"
                    max="32"
                    value={config.centerTextFontSize || 14}
                    onChange={(e) => updateConfig(component.id, { ...config, centerTextFontSize: Number(e.target.value) } as DonutChartConfig)}
                  />
                </div>
                <div>
                  <span className="text-[9px] text-gray-500">颜色</span>
                  <div className="flex items-center gap-1 mt-0.5">
                    <input
                      type="color"
                      className="w-6 h-6 rounded border border-gray-200 cursor-pointer"
                      value={config.centerTextColor || '#94a3b8'}
                      onChange={(e) => updateConfig(component.id, { ...config, centerTextColor: e.target.value } as DonutChartConfig)}
                    />
                    <input
                      className="designer-input flex-1 text-[11px]"
                      value={config.centerTextColor || '#94a3b8'}
                      onChange={(e) => updateConfig(component.id, { ...config, centerTextColor: e.target.value } as DonutChartConfig)}
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[9px] text-gray-400 pointer-events-none">字重</span>
                  <select
                    className="designer-input w-full !pl-9 text-[11px]"
                    value={config.centerTextFontWeight || 400}
                    onChange={(e) => updateConfig(component.id, { ...config, centerTextFontWeight: Number(e.target.value) } as DonutChartConfig)}
                  >
                    <option value={100}>极细</option>
                    <option value={200}>特细</option>
                    <option value={300}>细体</option>
                    <option value={400}>常规</option>
                    <option value={500}>中等</option>
                    <option value={600}>半粗</option>
                    <option value={700}>粗体</option>
                    <option value={800}>特粗</option>
                    <option value={900}>极粗</option>
                  </select>
                </div>
                <div>
                  <span className="text-[9px] text-gray-500">透明度</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="range"
                      className="flex-1 h-1 accent-blue-500"
                      min="0"
                      max="1"
                      step="0.05"
                      value={config.centerTextOpacity ?? 1}
                      onChange={(e) => updateConfig(component.id, { ...config, centerTextOpacity: Number(e.target.value) } as DonutChartConfig)}
                    />
                    <span className="text-[10px] text-gray-500 w-7 text-right tabular-nums">{Math.round((config.centerTextOpacity ?? 1) * 100)}%</span>
                  </div>
                </div>
              </div>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[9px] text-gray-400 pointer-events-none">字体</span>
                <select
                  className="designer-input w-full !pl-9 text-[11px]"
                  value={config.centerTextFontFamily || 'inherit'}
                  onChange={(e) => updateConfig(component.id, { ...config, centerTextFontFamily: e.target.value } as DonutChartConfig)}
                >
                  <option value="inherit">系统默认</option>
                  <option value="Inter, sans-serif">Inter</option>
                  <option value="'PingFang SC', sans-serif">苹方</option>
                  <option value="'Microsoft YaHei', sans-serif">微软雅黑</option>
                  <option value="'Helvetica Neue', sans-serif">Helvetica</option>
                  <option value="'Courier New', monospace">等宽</option>
                  <option value="Georgia, serif">衬线体</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* 颜色方案 */}
        <div className="pt-2 border-t border-gray-200">
          <label className="designer-label mb-1.5">颜色方案</label>
          <div className="grid grid-cols-2 gap-1.5">
            {colorSchemes.map((scheme, i) => (
              <button
                key={i}
                className={`flex items-center gap-1.5 p-1.5 rounded border transition-colors ${
                  config.colorScheme === scheme.name
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
                onClick={() => applyColorScheme(i)}
              >
                <div className="flex gap-0.5">
                  {scheme.colors.slice(0, 4).map((color, j) => (
                    <div
                      key={j}
                      className="w-2.5 h-2.5 rounded-sm"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <span className="text-[9px] text-gray-600">{scheme.name}</span>
              </button>
            ))}
          </div>
          {/* 透明度调整 */}
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1">
              <label className="designer-label text-[10px]">透明度</label>
              <span className="text-[9px] text-gray-500">{Math.round((config.fillOpacity ?? 1) * 100)}%</span>
            </div>
            <input
              type="range"
              className="w-full h-1 rounded cursor-pointer"
              style={{ accentColor: '#3b82f6' }}
              min="0"
              max="1"
              step="0.05"
              value={config.fillOpacity ?? 1}
              onChange={(e) => updatePatternConfig({ fillOpacity: Number(e.target.value) })}
            />
          </div>
        </div>

        {/* 图案填充 */}
        <div className="pt-2 border-t border-gray-200">
          <label className="designer-label mb-1.5">填充样式</label>
          <div className="flex gap-1 mb-2">
            <button
              className={`flex-1 py-1 text-[10px] rounded border transition-colors ${
                !config.fillPattern || config.fillPattern === 'none'
                  ? 'bg-blue-50 border-blue-500 text-blue-600'
                  : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
              onClick={() => updatePatternConfig({ fillPattern: 'none' })}
            >
              纯色
            </button>
            <button
              className={`flex-1 py-1 text-[10px] rounded border transition-colors ${
                config.fillPattern && config.fillPattern !== 'none'
                  ? 'bg-blue-50 border-blue-500 text-blue-600'
                  : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
              onClick={() => updatePatternConfig({ fillPattern: 'diagonal-stripes' })}
            >
              图案填充
            </button>
          </div>

          {/* 图案填充配置 */}
          {config.fillPattern && config.fillPattern !== 'none' && (
            <div className="space-y-2 pt-2 border-t border-gray-100">
              <div>
                <label className="designer-label text-[10px] mb-1">图案类型</label>
                <div className="grid grid-cols-4 gap-1">
                  {[
                    { value: 'diagonal-stripes', label: '斜纹' },
                    { value: 'cross-stripes', label: '十字' },
                    { value: 'dots', label: '圆点' },
                    { value: 'grid', label: '网格' },
                    { value: 'zigzag', label: '锯齿' },
                    { value: 'waves', label: '波浪' },
                    { value: 'blocks', label: '方块' },
                    { value: 'horizontal-stripes', label: '横纹' },
                  ].map((pattern) => (
                    <button
                      key={pattern.value}
                      className={`py-1 text-[9px] rounded border transition-colors ${
                        config.fillPattern === pattern.value
                          ? 'bg-blue-50 border-blue-500 text-blue-600'
                          : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                      }`}
                      onClick={() => updatePatternConfig({ fillPattern: pattern.value as any })}
                    >
                      {pattern.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="designer-label text-[10px]">线条颜色</label>
                <ColorPicker
                  value={config.patternForegroundColor || '#ffffff'}
                  onChange={(color) => updatePatternConfig({ patternForegroundColor: color })}
                  label="线条"
                  showOpacity={false}
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="designer-label text-[10px]">图案大小</label>
                  <span className="text-[9px] text-gray-500">{config.patternSize || 8}</span>
                </div>
                <input
                  type="range"
                  className="w-full h-1 rounded cursor-pointer"
                  style={{ accentColor: '#3b82f6' }}
                  min="4"
                  max="20"
                  value={config.patternSize || 8}
                  onChange={(e) => updatePatternConfig({ patternSize: Number(e.target.value) })}
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="designer-label text-[10px]">线条粗细</label>
                  <span className="text-[9px] text-gray-500">{config.patternStrokeWidth ?? 1}px</span>
                </div>
                <input
                  type="range"
                  className="w-full h-1 rounded cursor-pointer"
                  style={{ accentColor: '#3b82f6' }}
                  min="0.5"
                  max="4"
                  step="0.5"
                  value={config.patternStrokeWidth ?? 1}
                  onChange={(e) => updatePatternConfig({ patternStrokeWidth: Number(e.target.value) })}
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="designer-label text-[10px]">图案透明度</label>
                  <span className="text-[9px] text-gray-500">{Math.round((config.patternOpacity ?? 1) * 100)}%</span>
                </div>
                <input
                  type="range"
                  className="w-full h-1 rounded cursor-pointer"
                  style={{ accentColor: '#3b82f6' }}
                  min="0"
                  max="1"
                  step="0.05"
                  value={config.patternOpacity ?? 1}
                  onChange={(e) => updatePatternConfig({ patternOpacity: Number(e.target.value) })}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ===== Pie Chart Style Config ===== */
function PieChartStyleConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const config = component.config as PieChartConfig;
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);

  return (
    <div className="panel-section">
      <div className="panel-section-title flex items-center gap-1">
        <Disc size={9} />
        饼图参数
      </div>
      <div className="space-y-1.5">
        <div className="grid grid-cols-2 gap-1.5">
          <div className="relative">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">外半径</span>
            <input
              type="number"
              className="designer-input w-full !pl-10"
              min="40"
              max="120"
              value={config.outerRadius || 80}
              onChange={(e) => updateConfig(component.id, { ...config, outerRadius: Number(e.target.value) } as PieChartConfig)}
            />
          </div>
          <div className="relative">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">内半径</span>
            <input
              type="number"
              className="designer-input w-full !pl-10"
              min="0"
              max="80"
              value={config.innerRadius || 0}
              onChange={(e) => updateConfig(component.id, { ...config, innerRadius: Number(e.target.value) } as PieChartConfig)}
            />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-gray-500">标签</span>
            <button
              className={`w-7 h-4 rounded-full transition-colors ${config.showLabel ? 'bg-blue-500' : 'bg-gray-300'}`}
              onClick={() => updateConfig(component.id, { ...config, showLabel: !config.showLabel } as PieChartConfig)}
            >
              <div className={`w-3 h-3 rounded-full bg-white transition-transform ${config.showLabel ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
            </button>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-gray-500">百分比</span>
            <button
              className={`w-7 h-4 rounded-full transition-colors ${config.showPercentage ? 'bg-blue-500' : 'bg-gray-300'}`}
              onClick={() => updateConfig(component.id, { ...config, showPercentage: !config.showPercentage } as PieChartConfig)}
            >
              <div className={`w-3 h-3 rounded-full bg-white transition-transform ${config.showPercentage ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
            </button>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-gray-500">图例</span>
            <button
              className={`w-7 h-4 rounded-full transition-colors ${config.showLegend ? 'bg-blue-500' : 'bg-gray-300'}`}
              onClick={() => updateConfig(component.id, { ...config, showLegend: !config.showLegend } as PieChartConfig)}
            >
              <div className={`w-3 h-3 rounded-full bg-white transition-transform ${config.showLegend ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>
        {config.showLegend && (
          <div className="relative">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">位置</span>
            <select
              className="designer-input w-full !pl-10"
              value={config.legendPosition}
              onChange={(e) => updateConfig(component.id, { ...config, legendPosition: e.target.value as PieChartConfig['legendPosition'] } as PieChartConfig)}
            >
              <option value="top">顶部</option>
              <option value="bottom">底部</option>
              <option value="left">左侧</option>
              <option value="right">右侧</option>
            </select>
          </div>
        )}
      </div>
    </div>
  );
}

/* ===== Rose Chart Style Config ===== */
function RoseChartStyleConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const config = component.config as RoseChartConfig;
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);

  return (
    <div className="panel-section">
      <div className="panel-section-title flex items-center gap-1">
        <Disc size={9} />
        玫瑰图参数
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center gap-1">
          <span className="text-[9px] text-gray-400 whitespace-nowrap">类型</span>
          <select
            className="designer-input flex-1"
            value={config.roseType}
            onChange={(e) => updateConfig(component.id, { ...config, roseType: e.target.value as RoseChartConfig['roseType'] } as RoseChartConfig)}
          >
            <option value="radius">半径模式</option>
            <option value="area">面积模式</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <div className="relative">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">外半径</span>
            <input
              type="number"
              className="designer-input w-full !pl-10"
              min="40"
              max="120"
              value={config.outerRadius || 80}
              onChange={(e) => updateConfig(component.id, { ...config, outerRadius: Number(e.target.value) } as RoseChartConfig)}
            />
          </div>
          <div className="relative">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">内半径</span>
            <input
              type="number"
              className="designer-input w-full !pl-10"
              min="0"
              max="60"
              value={config.innerRadius || 0}
              onChange={(e) => updateConfig(component.id, { ...config, innerRadius: Number(e.target.value) } as RoseChartConfig)}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-gray-500">标签</span>
            <button
              className={`w-7 h-4 rounded-full transition-colors ${config.showLabel ? 'bg-blue-500' : 'bg-gray-300'}`}
              onClick={() => updateConfig(component.id, { ...config, showLabel: !config.showLabel } as RoseChartConfig)}
            >
              <div className={`w-3 h-3 rounded-full bg-white transition-transform ${config.showLabel ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
            </button>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-gray-500">图例</span>
            <button
              className={`w-7 h-4 rounded-full transition-colors ${config.showLegend ? 'bg-blue-500' : 'bg-gray-300'}`}
              onClick={() => updateConfig(component.id, { ...config, showLegend: !config.showLegend } as RoseChartConfig)}
            >
              <div className={`w-3 h-3 rounded-full bg-white transition-transform ${config.showLegend ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>
        {config.showLegend && (
          <div className="relative">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">位置</span>
            <select
              className="designer-input w-full !pl-10"
              value={config.legendPosition}
              onChange={(e) => updateConfig(component.id, { ...config, legendPosition: e.target.value as RoseChartConfig['legendPosition'] } as RoseChartConfig)}
            >
              <option value="top">顶部</option>
              <option value="bottom">底部</option>
              <option value="left">左侧</option>
              <option value="right">右侧</option>
            </select>
          </div>
        )}
      </div>
    </div>
  );
}

/* ===== Text Style Config ===== */
const FONT_FAMILIES = [
  { label: 'Inter (默认)', value: 'Inter, PingFang SC, Microsoft YaHei, sans-serif' },
  { label: '苹方', value: 'PingFang SC, Microsoft YaHei, sans-serif' },
  { label: '微软雅黑', value: 'Microsoft YaHei, sans-serif' },
  { label: '思源黑体', value: 'Noto Sans SC, sans-serif' },
  { label: '思源宋体', value: 'Noto Serif SC, serif' },
  { label: '等宽字体', value: 'JetBrains Mono, SF Mono, Monaco, monospace' },
  { label: '系统默认', value: 'system-ui, -apple-system, sans-serif' },
];

const FONT_WEIGHTS = [
  { label: '极细 (100)', value: 100 },
  { label: '特细 (200)', value: 200 },
  { label: '细体 (300)', value: 300 },
  { label: '正常 (400)', value: 400 },
  { label: '中等 (500)', value: 500 },
  { label: '半粗 (600)', value: 600 },
  { label: '粗体 (700)', value: 700 },
  { label: '特粗 (800)', value: 800 },
  { label: '极粗 (900)', value: 900 },
];

function TextStyleConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  return (
    <div className="panel-section">
      <div className="panel-section-title flex items-center gap-1">
        <Type size={9} />
        文本内容
      </div>
      <div className="text-xs text-gray-500 py-2">
        💡 点击画布上文本组件的编辑按钮，打开富文本编辑器
      </div>
    </div>
  );
}

/* ===== Button Style Config ===== */
function ButtonStyleConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const config = component.config as ButtonConfig;
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);

  return (
    <div className="panel-section">
      <div className="panel-section-title flex items-center gap-1">
        <Square size={9} />
        按钮样式
      </div>
      <div className="space-y-1.5">
        <div className="relative">
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">文本</span>
          <input
            type="text"
            className="designer-input w-full !pl-10"
            value={config.text}
            onChange={(e) => updateConfig(component.id, { ...config, text: e.target.value } as ButtonConfig)}
          />
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <div className="relative">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">样式</span>
            <select
              className="designer-input w-full !pl-10"
              value={config.variant}
              onChange={(e) => updateConfig(component.id, { ...config, variant: e.target.value as ButtonConfig['variant'] } as ButtonConfig)}
            >
              <option value="default">填充</option>
              <option value="outline">描边</option>
              <option value="ghost">幽灵</option>
            </select>
          </div>
          <div className="relative">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">尺寸</span>
            <select
              className="designer-input w-full !pl-10"
              value={config.size}
              onChange={(e) => updateConfig(component.id, { ...config, size: e.target.value as ButtonConfig['size'] } as ButtonConfig)}
            >
              <option value="sm">小</option>
              <option value="md">中</option>
              <option value="lg">大</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===== Search Style Config ===== */
function SearchStyleConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const config = component.config as SearchConfig;
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);

  return (
    <div className="panel-section">
      <div className="panel-section-title flex items-center gap-1">
        <Search size={9} />
        搜索框配置
      </div>
      <div className="flex items-center gap-1">
        <span className="text-[9px] text-gray-400 whitespace-nowrap">占位</span>
        <input
          type="text"
          className="designer-input flex-1"
          value={config.placeholder}
          onChange={(e) => updateConfig(component.id, { ...config, placeholder: e.target.value } as SearchConfig)}
        />
      </div>
    </div>
  );
}

/* ===== Select Style Config ===== */
function SelectStyleConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const config = component.config as SelectConfig;
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);

  return (
    <div className="panel-section">
      <div className="panel-section-title flex items-center gap-1">
        <ChevronDown size={9} />
        下拉框配置
      </div>
      <div className="space-y-1.5">
        <div className="relative">
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">占位</span>
          <input
            type="text"
            className="designer-input w-full !pl-10"
            value={config.placeholder}
            onChange={(e) => updateConfig(component.id, { ...config, placeholder: e.target.value } as SelectConfig)}
          />
        </div>
        <div>
          <label className="designer-label">选项（每行一个）</label>
          <textarea
            className="designer-input !h-16 py-1 resize-none"
            value={config.options.join('\n')}
            onChange={(e) => updateConfig(component.id, { ...config, options: e.target.value.split('\n').filter(Boolean) } as SelectConfig)}
          />
        </div>
      </div>
    </div>
  );
}

/* ===== Date Style Config ===== */
function DateStyleConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const config = component.config as DateConfig;
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);

  return (
    <div className="space-y-4">
      <div className="panel-section">
        <div className="panel-section-title flex items-center gap-1">
          <Calendar size={9} />
          日期配置
        </div>
        <div className="space-y-1.5">
          <div className="grid grid-cols-2 gap-1.5">
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">格式</span>
              <input
                type="text"
                className="designer-input w-full !pl-10"
                value={config.format}
                onChange={(e) => updateConfig(component.id, { ...config, format: e.target.value } as DateConfig)}
              />
            </div>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">占位</span>
              <input
                type="text"
                className="designer-input w-full !pl-10"
                value={config.placeholder}
                onChange={(e) => updateConfig(component.id, { ...config, placeholder: e.target.value } as DateConfig)}
              />
            </div>
          </div>
        </div>
      </div>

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
                onChange={(e) => updateConfig(component.id, { ...config, inputWidth: e.target.value ? parseInt(e.target.value) : undefined } as DateConfig)}
              />
            </div>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">高度</span>
              <input
                type="number"
                className="designer-input w-full !pl-10"
                placeholder="自动"
                value={config.inputHeight ?? ''}
                onChange={(e) => updateConfig(component.id, { ...config, inputHeight: e.target.value ? parseInt(e.target.value) : undefined } as DateConfig)}
              />
            </div>
          </div>
          <div className="text-xs text-gray-400 bg-gray-50 p-1.5 rounded">
            💡 设置输入框固定宽高后，拖拽组件大小不会改变输入框尺寸
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===== Tabs Style Config ===== */
function TabsStyleConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const config = component.config as TabsConfig;
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);
  const components = useDesignerStore((s) => s.components);
  const [activeTab, setActiveTab] = useState(config.activeTab);

  const handleAddTab = () => {
    const newTabs = [...config.tabs, { name: `标签${config.tabs.length + 1}`, children: [] }];
    updateConfig(component.id, { ...config, tabs: newTabs } as TabsConfig);
  };

  const handleRemoveTab = (index: number) => {
    if (config.tabs.length <= 1) return;
    const newTabs = config.tabs.filter((_, i) => i !== index);
    const newActiveTab = Math.min(activeTab, newTabs.length - 1);
    updateConfig(component.id, { ...config, tabs: newTabs, activeTab: newActiveTab } as TabsConfig);
    setActiveTab(newActiveTab);
  };

  const handleRenameTab = (index: number, name: string) => {
    const newTabs = [...config.tabs];
    newTabs[index] = { ...newTabs[index], name };
    updateConfig(component.id, { ...config, tabs: newTabs } as TabsConfig);
  };

  const handleTitleChange = (title: string) => {
    updateConfig(component.id, { ...config, title } as TabsConfig);
  };

  const handleTitlePositionChange = (position: 'top' | 'bottom' | 'left' | 'right') => {
    updateConfig(component.id, { ...config, titlePosition: position } as TabsConfig);
  };

  const handleTitleMarginChange = (key: 'top' | 'right' | 'bottom' | 'left', value: number) => {
    const newMargin = { ...(config.titleMargin || { top: 4, right: 8, bottom: 4, left: 8 }), [key]: value };
    updateConfig(component.id, { ...config, titleMargin: newMargin } as TabsConfig);
  };

  const currentTab = config.tabs[activeTab];
  const childComponents = currentTab
    ? components.filter((c) => c.parentId === component.id && c.parentTab === activeTab)
    : [];

  return (
    <div className="panel-section">
      <div className="panel-section-title">标签页配置</div>
      <div className="space-y-3">
        {/* Title settings */}
        <div>
          <label className="designer-label">标题</label>
          <input
            type="text"
            className="designer-input"
            placeholder="输入标签页标题（可留空）"
            value={config.title || ''}
            onChange={(e) => handleTitleChange(e.target.value)}
          />
        </div>

        {/* Title position */}
        <div>
          <label className="designer-label">标题位置</label>
          <select
            className="designer-input"
            value={config.titlePosition || 'top'}
            onChange={(e) => handleTitlePositionChange(e.target.value as 'top' | 'bottom' | 'left' | 'right')}
          >
            <option value="top">顶部</option>
            <option value="bottom">底部</option>
            <option value="left">左侧</option>
            <option value="right">右侧</option>
          </select>
        </div>

        {/* Title margin */}
        <div>
          <label className="designer-label">标题边距</label>
          <div className="grid grid-cols-2 gap-2">
            {(['top', 'right', 'bottom', 'left'] as const).map((key) => (
              <div key={key} className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">
                  {key === 'top' ? '上' : key === 'right' ? '右' : key === 'bottom' ? '下' : '左'}
                </span>
                <input
                  type="number"
                  className="designer-input w-full !pl-10"
                  value={(config.titleMargin || { top: 4, right: 8, bottom: 4, left: 8 })[key]}
                  onChange={(e) => handleTitleMarginChange(key, parseInt(e.target.value) || 0)}
                  min={0}
                  max={50}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Tab list */}
        <div>
          <label className="designer-label">标签列表</label>
          <div className="space-y-2">
            {config.tabs.map((tab, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="text"
                  className="designer-input flex-1"
                  value={tab.name}
                  onChange={(e) => handleRenameTab(i, e.target.value)}
                />
                <button
                  className="px-2 py-1 rounded text-xs"
                  style={{ background: '#fef2f2', color: '#ef4444' }}
                  onClick={() => handleRemoveTab(i)}
                  disabled={config.tabs.length <= 1}
                >
                  删除
                </button>
              </div>
            ))}
          </div>
          <button
            className="w-full mt-2 px-3 py-2 rounded text-xs font-medium"
            style={{ background: '#f3f4f6', color: '#374151', border: '1px solid #e5e7eb' }}
            onClick={handleAddTab}
          >
            + 添加标签
          </button>
        </div>

        {/* Tab content preview */}
        <div>
          <label className="designer-label">标签内容预览</label>
          <div className="flex gap-1 mb-2 flex-wrap">
            {config.tabs.map((tab, i) => (
              <button
                key={i}
                className="px-2 py-1 rounded text-xs"
                style={{
                  background: activeTab === i ? '#3b82f6' : '#f3f4f6',
                  color: activeTab === i ? '#ffffff' : '#374151',
                }}
                onClick={() => setActiveTab(i)}
              >
                {tab.name}
              </button>
            ))}
          </div>
          <div className="p-2 rounded text-xs" style={{ background: '#f9fafb', border: '1px solid #e5e7eb' }}>
            {childComponents.length === 0 ? (
              <span className="text-gray-400">此标签暂无子组件</span>
            ) : (
              <div className="space-y-1">
                {childComponents.map((child) => (
                  <div key={child.id} className="text-gray-600">
                    • {child.name}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===== Container Style Config ===== */
function ContainerStyleConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const config = component.config as ContainerConfig;
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);
  const components = useDesignerStore((s) => s.components);
  
  const childComponents = components.filter((c) => c.parentId === component.id);

  const handleTitleChange = (title: string) => {
    updateConfig(component.id, { ...config, title } as ContainerConfig);
  };

  const handleShowTitleChange = (showTitle: boolean) => {
    updateConfig(component.id, { ...config, showTitle } as ContainerConfig);
  };

  const handleTitleHeightChange = (titleHeight: number) => {
    updateConfig(component.id, { ...config, titleHeight } as ContainerConfig);
  };

  return (
    <div className="panel-section">
      <div className="panel-section-title">容器配置</div>
      <div className="space-y-3">
        {/* Show title */}
        <div className="flex items-center justify-between">
          <label className="designer-label mb-0">显示标题</label>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={config.showTitle ?? true}
              onChange={(e) => handleShowTitleChange(e.target.checked)}
            />
            <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-500"></div>
          </label>
        </div>

        {/* Title */}
        {config.showTitle && (
          <>
            <div>
              <label className="designer-label">标题文本</label>
              <input
                type="text"
                className="designer-input"
                placeholder="输入容器标题"
                value={config.title || '容器'}
                onChange={(e) => handleTitleChange(e.target.value)}
              />
            </div>

            {/* Title height */}
            <div>
              <label className="designer-label">标题高度</label>
              <input
                type="number"
                className="designer-input"
                value={config.titleHeight || 32}
                onChange={(e) => handleTitleHeightChange(parseInt(e.target.value) || 32)}
                min={20}
                max={80}
              />
            </div>
          </>
        )}

        {/* Padding */}
        <div>
          <label className="designer-label">内边距</label>
          <input
            type="number"
            className="designer-input"
            value={config.padding || 0}
            onChange={(e) => updateConfig(component.id, { ...config, padding: parseInt(e.target.value) || 0 } as ContainerConfig)}
            min={0}
            max={100}
          />
        </div>

        {/* Container content preview */}
        <div>
          <label className="designer-label">容器内容</label>
          <div className="p-2 rounded text-xs" style={{ background: '#f9fafb', border: '1px solid #e5e7eb' }}>
            {childComponents.length === 0 ? (
              <span className="text-gray-400">容器暂无子组件，可将其他组件拖入容器内</span>
            ) : (
              <div className="space-y-1">
                {childComponents.map((child) => (
                  <div key={child.id} className="text-gray-600">
                    • {child.name}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===== Divider Style Config ===== */
function DividerStyleConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const config = component.config as DividerConfig;
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);

  return (
    <div className="panel-section">
      <div className="panel-section-title">分割线配置</div>
      <div className="space-y-3">
        {/* 线条颜色 */}
        <div>
          <label className="designer-label">线条颜色</label>
          <ColorPicker
            value={config.color}
            onChange={(value) => updateConfig(component.id, { ...config, color: value } as DividerConfig)}
          />
        </div>

        {/* 线条粗细 */}
        <div>
          <label className="designer-label">线条粗细</label>
          <input
            type="number"
            className="designer-input"
            value={config.thickness}
            onChange={(e) => updateConfig(component.id, { ...config, thickness: parseInt(e.target.value) || 1 } as DividerConfig)}
            min={1}
            max={20}
          />
        </div>

        {/* 线条样式 */}
        <div>
          <label className="designer-label">线条样式</label>
          <select
            className="designer-input"
            value={config.lineStyle}
            onChange={(e) => updateConfig(component.id, { ...config, lineStyle: e.target.value as DividerConfig['lineStyle'] } as DividerConfig)}
          >
            <option value="solid">实线</option>
            <option value="dashed">虚线</option>
            <option value="dotted">点线</option>
          </select>
        </div>

        {/* 透明度 */}
        <div>
          <label className="designer-label">透明度</label>
          <input
            type="range"
            className="designer-input"
            value={config.opacity ?? 1}
            onChange={(e) => updateConfig(component.id, { ...config, opacity: parseFloat(e.target.value) } as DividerConfig)}
            min={0}
            max={1}
            step={0.1}
          />
          <span className="text-xs text-gray-500 ml-2">{(config.opacity ?? 1) * 100}%</span>
        </div>
      </div>
    </div>
  );
}

/* ===== Image Style Config ===== */
function ImageStyleConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const config = component.config as ImageConfig;
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    
    console.log('[ImageUpload] Starting upload for component:', component.id);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      
      const data = await res.json();
      console.log('[ImageUpload] Upload response:', data);
      
      if (data.success) {
        // 获取最新的配置，避免闭包问题
        const latestComponent = useDesignerStore.getState().components.find(c => c.id === component.id);
        const latestConfig = latestComponent?.config as ImageConfig || config;
        const newConfig = { ...latestConfig, src: data.url } as ImageConfig;
        console.log('[ImageUpload] Updating config:', newConfig);
        updateConfig(component.id, newConfig);
        
        // 验证更新是否成功
        setTimeout(() => {
          const updated = useDesignerStore.getState().components.find(c => c.id === component.id);
          console.log('[ImageUpload] Config after update:', updated?.config);
        }, 100);
      } else {
        alert('图片上传失败: ' + (data.error || '未知错误'));
      }
    } catch (err) {
      console.error('[ImageUpload] Error:', err);
      alert('图片上传失败');
    }
  };

  return (
    <div className="panel-section">
      <div className="panel-section-title flex items-center gap-1.5">
        <Image size={11} />
        图片配置
      </div>
      <div className="space-y-3">
        {/* Image URL input */}
        <div className="relative">
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">图片</span>
          <input
            type="text"
            className="designer-input w-full !pl-10"
            placeholder="输入图片URL或上传本地图片"
            value={config.src && !config.src.startsWith('data:image') ? config.src : ''}
            onChange={(e) => updateConfig(component.id, { ...config, src: e.target.value } as ImageConfig)}
          />
        </div>

        {/* Image upload */}
        <div>
          <label className="designer-label">或上传本地图片</label>
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            className="hidden"
            onChange={handleImageUpload}
          />
          <button
            className="w-full px-3 py-2 rounded text-xs font-medium transition-colors"
            style={{ background: '#f3f4f6', color: '#374151', border: '1px solid #e5e7eb' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#e5e7eb'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#f3f4f6'; }}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={12} className="inline mr-1.5" />
            {config.src ? '更换图片' : '选择图片文件'}
          </button>
          {config.src && config.src.startsWith('data:image') && (
            <p className="text-[10px] mt-1" style={{ color: '#9ca3af' }}>已加载本地图片</p>
          )}
        </div>

        {/* Image preview */}
        {config.src && (
          <div>
            <label className="designer-label">预览</label>
            <div className="rounded overflow-hidden" style={{ border: '1px solid #e5e7eb', height: '120px' }}>
              <img src={config.src} alt={config.alt} className="w-full h-full object-contain" />
            </div>
          </div>
        )}

        {/* Alt text */}
        <div className="relative">
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">替代</span>
          <input
            type="text"
            className="designer-input w-full !pl-10"
            value={config.alt}
            onChange={(e) => updateConfig(component.id, { ...config, alt: e.target.value } as ImageConfig)}
          />
        </div>

        {/* Link URL */}
        <div className="relative">
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none">链接</span>
          <input
            type="text"
            className="designer-input w-full !pl-10"
            value={config.link}
            onChange={(e) => updateConfig(component.id, { ...config, link: e.target.value } as ImageConfig)}
          />
        </div>

        {/* Object fit */}
        <div>
          <label className="designer-label">填充模式</label>
          <select
            className="designer-select"
            value={config.objectFit}
            onChange={(e) => updateConfig(component.id, { ...config, objectFit: e.target.value as ImageConfig['objectFit'] } as ImageConfig)}
          >
            <option value="contain">适应 (contain)</option>
            <option value="cover">填充 (cover)</option>
            <option value="fill">拉伸 (fill)</option>
          </select>
        </div>

        {/* Shadow */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="designer-label">阴影</label>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={config.showShadow || false}
                onChange={(e) => updateConfig(component.id, { ...config, showShadow: e.target.checked } as ImageConfig)}
              />
              <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-500"></div>
            </label>
          </div>

          {config.showShadow && (
            <>
              <div>
                <label className="designer-label">阴影颜色</label>
                <ColorPicker
                  value={config.shadowColor && config.shadowColor.startsWith('#') ? config.shadowColor : '#000000'}
                  opacity={config.shadowOpacity ?? 0.3}
                  onChange={(color, opacity) => updateConfig(component.id, { ...config, shadowColor: color, shadowOpacity: opacity } as ImageConfig)}
                />
              </div>

              <div>
                <label className="designer-label">模糊半径</label>
                <input
                  type="number"
                  className="designer-input"
                  value={config.shadowBlur || 10}
                  onChange={(e) => updateConfig(component.id, { ...config, shadowBlur: parseInt(e.target.value) || 0 } as ImageConfig)}
                  min={0}
                  max={100}
                />
              </div>

              <div>
                <label className="designer-label">阴影距离</label>
                <input
                  type="number"
                  className="designer-input"
                  value={config.shadowDistance || 5}
                  onChange={(e) => updateConfig(component.id, { ...config, shadowDistance: parseInt(e.target.value) || 0 } as ImageConfig)}
                  min={0}
                  max={100}
                />
              </div>

              <div>
                <label className="designer-label">阴影角度</label>
                <input
                  type="number"
                  className="designer-input"
                  value={config.shadowAngle || 45}
                  onChange={(e) => updateConfig(component.id, { ...config, shadowAngle: parseInt(e.target.value) || 0 } as ImageConfig)}
                  min={0}
                  max={360}
                />
              </div>

              <div>
                <label className="designer-label">阴影扩展</label>
                <input
                  type="number"
                  className="designer-input"
                  value={config.shadowSpread || 0}
                  onChange={(e) => updateConfig(component.id, { ...config, shadowSpread: parseInt(e.target.value) || 0 } as ImageConfig)}
                  min={0}
                  max={50}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ===== Table Style Config ===== */
function TableStyleConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const config = component.config as TableConfig;
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);
  const [tableColumns, setTableColumns] = useState<string[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  // 获取数据表的列字段
  useEffect(() => {
    const fetchTableColumns = async () => {
      const tableId = config.dataSource?.tableConfig?.tableId;
      if (tableId) {
        try {
          const res = await fetch(`/api/data-tables/${tableId}/data`);
          const data = await res.json();
          if (data.success && data.data.length > 0) {
            // 从第一行数据获取所有字段名
            const columns = Object.keys(data.data[0]);
            setTableColumns(columns);
          }
        } catch (err) {
          console.error('Failed to fetch table columns:', err);
        }
      }
    };
    fetchTableColumns();
  }, [config.dataSource?.tableConfig?.tableId]);

  const addColumn = (field: string) => {
    // 检查是否已存在
    if (config.columns.some(col => col.key === field)) {
      return;
    }
    const newColumns = [...config.columns, { key: field, title: field, width: 100 }];
    updateConfig(component.id, { ...config, columns: newColumns } as TableConfig);
  };

  const removeColumn = (field: string) => {
    const newColumns = config.columns.filter(col => col.key !== field);
    updateConfig(component.id, { ...config, columns: newColumns } as TableConfig);
  };

  const updateColumn = (field: string, updates: Partial<{ key: string; title: string; width: number }>) => {
    const newColumns = config.columns.map(col => 
      col.key === field ? { ...col, ...updates } : col
    );
    updateConfig(component.id, { ...config, columns: newColumns } as TableConfig);
  };

  // 拖拽排序
  const handleDragStart = (index: number) => {
    setDragIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === index) return;

    const newColumns = [...config.columns];
    const draggedItem = newColumns[dragIndex];
    newColumns.splice(dragIndex, 1);
    newColumns.splice(index, 0, draggedItem);
    
    updateConfig(component.id, { ...config, columns: newColumns } as TableConfig);
    setDragIndex(index);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
  };

  return (
    <div className="panel-section">
      <div className="panel-section-title">表格配置</div>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">显示表头</span>
          <button
            className={`w-9 h-5 rounded-full transition-colors ${config.showHeader ? 'bg-blue-500' : 'bg-gray-300'}`}
            onClick={() => updateConfig(component.id, { ...config, showHeader: !config.showHeader } as TableConfig)}
          >
            <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${config.showHeader ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
          </button>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">显示序号</span>
          <button
            className={`w-9 h-5 rounded-full transition-colors ${config.showIndex ? 'bg-blue-500' : 'bg-gray-300'}`}
            onClick={() => updateConfig(component.id, { ...config, showIndex: !config.showIndex } as TableConfig)}
          >
            <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${config.showIndex ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
          </button>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">斑马纹</span>
          <button
            className={`w-9 h-5 rounded-full transition-colors ${config.striped ? 'bg-blue-500' : 'bg-gray-300'}`}
            onClick={() => updateConfig(component.id, { ...config, striped: !config.striped } as TableConfig)}
          >
            <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${config.striped ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
          </button>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">边框</span>
          <button
            className={`w-9 h-5 rounded-full transition-colors ${config.bordered ? 'bg-blue-500' : 'bg-gray-300'}`}
            onClick={() => updateConfig(component.id, { ...config, bordered: !config.bordered } as TableConfig)}
          >
            <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${config.bordered ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
          </button>
        </div>

        {/* 字段选择 */}
        {tableColumns.length > 0 && (
          <div>
            <label className="designer-label">显示字段（可拖拽排序）</label>
            <div className="space-y-2 mt-2">
              {config.columns.map((col, index) => (
                <div 
                  key={col.key} 
                  className={`flex items-center gap-2 p-2 border rounded cursor-move transition-colors ${
                    dragIndex === index ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                  }`}
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragEnd={handleDragEnd}
                >
                  <span className="text-gray-400 text-xs">⋮⋮</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] text-gray-400 truncate">{col.key}</div>
                    <input
                      type="text"
                      className="designer-input w-full text-xs"
                      value={col.title}
                      onChange={(e) => updateColumn(col.key, { title: e.target.value })}
                      placeholder="列标题"
                    />
                  </div>
                  <input
                    type="number"
                    className="designer-input w-16 text-xs"
                    value={col.width || 100}
                    onChange={(e) => updateColumn(col.key, { width: Number(e.target.value) })}
                    placeholder="宽度"
                    min="50"
                  />
                  <button
                    onClick={() => removeColumn(col.key)}
                    className="text-red-500 hover:text-red-700 text-xs px-2"
                  >
                    删除
                  </button>
                </div>
              ))}
              
              {/* 添加字段 */}
              <div className="pt-2 border-t border-gray-200">
                <select
                  className="designer-select text-xs"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) {
                      addColumn(e.target.value);
                    }
                  }}
                >
                  <option value="">+ 添加字段</option>
                  {tableColumns
                    .filter(col => !config.columns.some(c => c.key === col))
                    .map(col => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// 筛选联动配置 - 显示在图表组件的样式标签页

function NumberCardStyleConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const config = component.config as NumberCardConfig;
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);
  
  // 初始化默认样式配置
  const titleStyle = config.titleStyle || {
    padding: 0,
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'inherit',
    opacity: 1,
    fontWeight: 400,
    align: 'center',
  };
  
  const valueStyle = config.valueStyle || {
    padding: 0,
    fontSize: config.fontSize || 32,
    color: config.color || '#1f2937',
    colorOpacity: 1,
    fontFamily: 'inherit',
    opacity: 1,
    fontWeight: 700,
    align: 'center',
  };
  
  const layout = config.layout || { swapPosition: false };
  const backgroundType = config.backgroundType || 'color';

  const updateTitleStyle = (updates: Partial<typeof titleStyle>) => {
    updateConfig(component.id, { 
      ...config, 
      titleStyle: { ...titleStyle, ...updates }
    } as NumberCardConfig);
  };

  const updateValueStyle = (updates: Partial<typeof valueStyle>) => {
    updateConfig(component.id, { 
      ...config, 
      valueStyle: { ...valueStyle, ...updates }
    } as NumberCardConfig);
  };

  return (
    <div className="panel-section">
      <div className="panel-section-title flex items-center gap-1.5">
        <Database size={11} />
        数字翻牌器配置
      </div>
      <div className="space-y-3">
        {/* 基础配置 */}
        <div>
          <label className="designer-label">标题</label>
          <input
            type="text"
            className="designer-input"
            value={config.title}
            onChange={(e) => updateConfig(component.id, { ...config, title: e.target.value } as NumberCardConfig)}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="designer-label">前缀</label>
            <input
              type="text"
              className="designer-input"
              value={config.prefix}
              onChange={(e) => updateConfig(component.id, { ...config, prefix: e.target.value } as NumberCardConfig)}
              placeholder="如 ¥"
            />
          </div>
          <div>
            <label className="designer-label">后缀</label>
            <input
              type="text"
              className="designer-input"
              value={config.suffix}
              onChange={(e) => updateConfig(component.id, { ...config, suffix: e.target.value } as NumberCardConfig)}
              placeholder="如 元"
            />
          </div>
        </div>

        <div>
          <label className="designer-label">小数位数</label>
          <input
            type="number"
            className="designer-input"
            value={config.decimals}
            onChange={(e) => updateConfig(component.id, { ...config, decimals: Number(e.target.value) } as NumberCardConfig)}
            min="0"
            max="10"
          />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">启用动画</span>
          <button
            className={`w-9 h-5 rounded-full transition-colors ${config.animation ? 'bg-blue-500' : 'bg-gray-300'}`}
            onClick={() => updateConfig(component.id, { ...config, animation: !config.animation } as NumberCardConfig)}
          >
            <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${config.animation ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
          </button>
        </div>

        {config.animation && (
          <div>
            <label className="designer-label">动画时长 (毫秒)</label>
            <input
              type="number"
              className="designer-input"
              value={config.animationDuration}
              onChange={(e) => updateConfig(component.id, { ...config, animationDuration: Number(e.target.value) } as NumberCardConfig)}
              min="500"
              max="5000"
              step="100"
            />
          </div>
        )}

        {/* 背景配置 */}
        <div className="pt-2 border-t border-gray-200">
          <label className="designer-label mb-2">背景设置</label>
          <div className="flex gap-2 mb-2">
            <button
              className={`flex-1 py-1.5 text-xs rounded border transition-colors ${
                backgroundType === 'color' 
                  ? 'bg-blue-50 border-blue-500 text-blue-600' 
                  : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
              onClick={() => updateConfig(component.id, { ...config, backgroundType: 'color' } as NumberCardConfig)}
            >
              纯色背景
            </button>
            <button
              className={`flex-1 py-1.5 text-xs rounded border transition-colors ${
                backgroundType === 'image' 
                  ? 'bg-blue-50 border-blue-500 text-blue-600' 
                  : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
              onClick={() => updateConfig(component.id, { ...config, backgroundType: 'image' } as NumberCardConfig)}
            >
              图片背景
            </button>
          </div>

          {backgroundType === 'color' ? (
            <div>
              <label className="designer-label">背景颜色</label>
              <ColorPicker
                value={config.backgroundColor || '#ffffff'}
                opacity={config.backgroundOpacity ?? 1}
                onChange={(color, opacity) => updateConfig(component.id, { 
                  ...config, 
                  backgroundColor: color,
                  backgroundOpacity: opacity ?? 1 
                } as NumberCardConfig)}
                label="背景"
                showOpacity={true}
              />
            </div>
          ) : (
            <div>
              <label className="designer-label">背景图片URL</label>
              <input
                type="text"
                className="designer-input"
                value={config.backgroundImage || ''}
                onChange={(e) => updateConfig(component.id, { ...config, backgroundImage: e.target.value } as NumberCardConfig)}
                placeholder="https://example.com/image.jpg"
              />
              <label className="designer-label mt-2">图片透明度</label>
              <input
                type="range"
                className="w-full"
                min="0"
                max="1"
                step="0.01"
                value={config.backgroundImageOpacity ?? 1}
                onChange={(e) => updateConfig(component.id, { ...config, backgroundImageOpacity: Number(e.target.value) } as NumberCardConfig)}
              />
              <span className="text-xs text-gray-500">{Math.round((config.backgroundImageOpacity ?? 1) * 100)}%</span>
            </div>
          )}
        </div>

        {/* 布局配置 */}
        <div className="pt-2 border-t border-gray-200">
          <label className="designer-label mb-2">布局设置</label>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600">交换标签和数值位置</span>
              <button
                className={`w-9 h-5 rounded-full transition-colors ${layout.swapPosition ? 'bg-blue-500' : 'bg-gray-300'}`}
                onClick={() => updateConfig(component.id, { 
                  ...config, 
                  layout: { ...layout, swapPosition: !layout.swapPosition }
                } as NumberCardConfig)}
              >
                <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${layout.swapPosition ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
              </button>
            </div>

            <div>
              <label className="designer-label text-xs mb-1">垂直对齐</label>
              <div className="flex gap-1">
                {([
                  { value: 'top', label: '↑', title: '顶部对齐' },
                  { value: 'center', label: '↕', title: '垂直居中' },
                  { value: 'bottom', label: '↓', title: '底部对齐' },
                ] as const).map(item => (
                  <button
                    key={item.value}
                    className={`flex-1 py-1.5 text-xs rounded border transition-colors ${
                      (layout.verticalAlign || 'center') === item.value
                        ? 'bg-blue-50 border-blue-500 text-blue-600'
                        : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                    }`}
                    onClick={() => updateConfig(component.id, {
                      ...config,
                      layout: { ...layout, verticalAlign: item.value }
                    } as NumberCardConfig)}
                    title={item.title}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 标签样式配置 */}
        <div className="pt-2 border-t border-gray-200">
          <label className="designer-label mb-2">标签样式</label>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600">显示标签</span>
              <button
                className={`w-9 h-5 rounded-full transition-colors ${config.showTitle !== false ? 'bg-blue-500' : 'bg-gray-300'}`}
                onClick={() => updateConfig(component.id, { ...config, showTitle: !config.showTitle } as NumberCardConfig)}
              >
                <div className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${config.showTitle !== false ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
              </button>
            </div>

            {config.showTitle !== false && (
              <>
                <div>
                  <label className="designer-label text-xs">内边距 (px)</label>
                  <input
                    type="number"
                    className="designer-input"
                    value={titleStyle.padding}
                    onChange={(e) => updateTitleStyle({ padding: Number(e.target.value) })}
                    min="0"
                    max="50"
                  />
                </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="designer-label text-xs">字体大小</label>
                <input
                  type="number"
                  className="designer-input"
                  value={titleStyle.fontSize}
                  onChange={(e) => updateTitleStyle({ fontSize: Number(e.target.value) })}
                  min="10"
                  max="60"
                />
              </div>
              <div>
                <label className="designer-label text-xs">透明度</label>
                <input
                  type="number"
                  className="designer-input"
                  value={titleStyle.opacity}
                  onChange={(e) => updateTitleStyle({ opacity: Number(e.target.value) })}
                  min="0"
                  max="1"
                  step="0.1"
                />
              </div>
            </div>

            <div>
              <label className="designer-label text-xs">颜色</label>
              <ColorPicker
                value={titleStyle.color || '#6b7280'}
                onChange={(color) => updateTitleStyle({ color })}
                label="颜色"
                showOpacity={false}
              />
            </div>

            <div>
              <label className="designer-label text-xs">字体</label>
              <select
                className="designer-select"
                value={titleStyle.fontFamily}
                onChange={(e) => updateTitleStyle({ fontFamily: e.target.value })}
              >
                <option value="inherit">默认字体</option>
                <option value="Arial, sans-serif">Arial</option>
                <option value="'Helvetica Neue', sans-serif">Helvetica Neue</option>
                <option value="Georgia, serif">Georgia</option>
                <option value="'Times New Roman', serif">Times New Roman</option>
                <option value="'Courier New', monospace">Courier New</option>
              </select>
            </div>

            <div>
              <label className="designer-label text-xs">字重</label>
              <select
                className="designer-select"
                value={titleStyle.fontWeight}
                onChange={(e) => updateTitleStyle({ fontWeight: Number(e.target.value) })}
              >
                <option value={300}>细体 (300)</option>
                <option value={400}>正常 (400)</option>
                <option value={500}>中等 (500)</option>
                <option value={600}>半粗 (600)</option>
                <option value={700}>粗体 (700)</option>
              </select>
            </div>

            <div>
              <label className="designer-label text-xs">对齐方式</label>
              <div className="flex gap-1">
                {(['left', 'center', 'right'] as const).map(align => (
                  <button
                    key={align}
                    className={`flex-1 py-1.5 text-xs rounded border transition-colors ${
                      titleStyle.align === align 
                        ? 'bg-blue-50 border-blue-500 text-blue-600' 
                        : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                    }`}
                    onClick={() => updateTitleStyle({ align })}
                  >
                    {align === 'left' ? '左对齐' : align === 'center' ? '居中' : '右对齐'}
                  </button>
                ))}
              </div>
            </div>
          </>
            )}
          </div>
        </div>

        {/* 数值样式配置 */}
        <div className="pt-2 border-t border-gray-200">
          <label className="designer-label mb-2">数值样式</label>
          
          <div className="space-y-2">
            <div>
              <label className="designer-label text-xs">内边距 (px)</label>
              <input
                type="number"
                className="designer-input"
                value={valueStyle.padding}
                onChange={(e) => updateValueStyle({ padding: Number(e.target.value) })}
                min="0"
                max="50"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="designer-label text-xs">字体大小</label>
                <input
                  type="number"
                  className="designer-input"
                  value={valueStyle.fontSize}
                  onChange={(e) => updateValueStyle({ fontSize: Number(e.target.value) })}
                  min="12"
                  max="120"
                />
              </div>
              <div>
                <label className="designer-label text-xs">透明度</label>
                <input
                  type="number"
                  className="designer-input"
                  value={valueStyle.opacity}
                  onChange={(e) => updateValueStyle({ opacity: Number(e.target.value) })}
                  min="0"
                  max="1"
                  step="0.1"
                />
              </div>
            </div>

            <div>
              <label className="designer-label text-xs">颜色</label>
              <ColorPicker
                value={valueStyle.color || '#1f2937'}
                opacity={valueStyle.colorOpacity ?? 1}
                onChange={(color, opacity) => updateValueStyle({ 
                  color,
                  colorOpacity: opacity ?? 1 
                })}
                label="颜色"
                showOpacity={true}
              />
            </div>

            <div>
              <label className="designer-label text-xs">字体</label>
              <select
                className="designer-select"
                value={valueStyle.fontFamily}
                onChange={(e) => updateValueStyle({ fontFamily: e.target.value })}
              >
                <option value="inherit">默认字体</option>
                <option value="Arial, sans-serif">Arial</option>
                <option value="'Helvetica Neue', sans-serif">Helvetica Neue</option>
                <option value="Georgia, serif">Georgia</option>
                <option value="'Times New Roman', serif">Times New Roman</option>
                <option value="'Courier New', monospace">Courier New</option>
              </select>
            </div>

            <div>
              <label className="designer-label text-xs">字重</label>
              <select
                className="designer-select"
                value={valueStyle.fontWeight}
                onChange={(e) => updateValueStyle({ fontWeight: Number(e.target.value) })}
              >
                <option value={300}>细体 (300)</option>
                <option value={400}>正常 (400)</option>
                <option value={500}>中等 (500)</option>
                <option value={600}>半粗 (600)</option>
                <option value={700}>粗体 (700)</option>
              </select>
            </div>

            <div>
              <label className="designer-label text-xs">对齐方式</label>
              <div className="flex gap-1">
                {(['left', 'center', 'right'] as const).map(align => (
                  <button
                    key={align}
                    className={`flex-1 py-1.5 text-xs rounded border transition-colors ${
                      valueStyle.align === align 
                        ? 'bg-blue-50 border-blue-500 text-blue-600' 
                        : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                    }`}
                    onClick={() => updateValueStyle({ align })}
                  >
                    {align === 'left' ? '左对齐' : align === 'center' ? '居中' : '右对齐'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===== Data Tab ===== */
function NumberCardDataSourceConfig({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const config = component.config as NumberCardConfig;
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);
  
  // 获取数据表列表
  const [tables, setTables] = useState<Array<{ id: string; name: string; columns: string[] }>>([]);
  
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

  const handleAggregateFieldChange = (field: string) => {
    const newAggregateConfig = {
      ...config.aggregateConfig,
      field,
      method: config.aggregateConfig?.method || 'sum',
    };
    updateConfig(component.id, { ...config, aggregateConfig: newAggregateConfig } as NumberCardConfig);
  };

  const handleAggregateMethodChange = (method: 'sum' | 'avg' | 'count' | 'max' | 'min') => {
    const newAggregateConfig = {
      ...config.aggregateConfig,
      field: config.aggregateConfig?.field || '',
      method,
    };
    updateConfig(component.id, { ...config, aggregateConfig: newAggregateConfig } as NumberCardConfig);
  };

  // 获取当前数据表的字段列表
  const selectedTableId = config.dataSource?.tableConfig?.tableId;
  const selectedTable = tables.find(t => t.id === selectedTableId);
  const availableColumns = selectedTable?.columns || [];

  return (
    <>
      <div className="panel-section">
        <div className="panel-section-title flex items-center gap-1.5">
          <Database size={11} />
          数据源配置
        </div>
        <div className="space-y-3">
          {/* 数据源类型 */}
          <div>
            <label className="designer-label">数据来源</label>
            <select
              className="designer-select"
              value={config.dataSource?.type || 'static'}
              onChange={(e) => {
                const newType = e.target.value as 'static' | 'table' | 'api';
                updateConfig(component.id, { 
                  ...config, 
                  dataSource: { type: newType } 
                } as NumberCardConfig);
              }}
            >
              <option value="static">静态数值</option>
              <option value="table">数据表聚合</option>
            </select>
          </div>

          {/* 静态数值配置 */}
          {(!config.dataSource || config.dataSource.type === 'static') && (
            <div>
              <label className="designer-label">静态数值</label>
              <input
                type="number"
                className="designer-input"
                value={config.value}
                onChange={(e) => updateConfig(component.id, { ...config, value: Number(e.target.value) } as NumberCardConfig)}
              />
            </div>
          )}

          {/* 数据表聚合配置 */}
          {config.dataSource?.type === 'table' && (
            <>
              <div>
                <label className="designer-label">选择数据表</label>
                <select
                  className="designer-select"
                  value={config.dataSource.tableConfig?.tableId || ''}
                  onChange={(e) => {
                    const tableId = e.target.value;
                    updateConfig(component.id, { 
                      ...config, 
                      dataSource: { 
                        type: 'table',
                        tableConfig: { tableId, xAxisField: '', yAxisFields: [] }
                      } 
                    } as NumberCardConfig);
                  }}
                >
                  <option value="">请选择数据表</option>
                  {tables.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.columns.length}列)</option>
                  ))}
                </select>
              </div>

              {selectedTable && (
                <>
                  <div>
                    <label className="designer-label">聚合字段</label>
                    <select
                      className="designer-select"
                      value={config.aggregateConfig?.field || ''}
                      onChange={(e) => handleAggregateFieldChange(e.target.value)}
                    >
                      <option value="">请选择字段</option>
                      {availableColumns.map(col => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="designer-label">聚合方式</label>
                    <select
                      className="designer-select"
                      value={config.aggregateConfig?.method || 'sum'}
                      onChange={(e) => handleAggregateMethodChange(e.target.value as any)}
                    >
                      <option value="sum">求和 (SUM)</option>
                      <option value="avg">平均值 (AVG)</option>
                      <option value="count">计数 (COUNT)</option>
                      <option value="max">最大值 (MAX)</option>
                      <option value="min">最小值 (MIN)</option>
                    </select>
                  </div>

                  <div className="text-xs text-gray-500 bg-blue-50 p-2 rounded">
                    💡 数字翻牌器将根据选择的聚合方式，自动计算数据表中指定字段的汇总值
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}

function DataTab({ component }: { component: NonNullable<ReturnType<typeof useDesignerStore.getState>['components'][number]> }) {
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);

  // number-card 数据源配置
  if (component.type === 'number-card') {
    return <NumberCardDataSourceConfig component={component} />;
  }

  if (component.type === 'bar-chart') {
    const config = component.config as BarChartConfig;
    return (
      <>
        <div className="panel-section">
          <div className="panel-section-title flex items-center gap-1.5">
            <Database size={11} />
            静态数据配置
          </div>
          <div className="space-y-3">
            <div>
              <label className="designer-label">横轴</label>
              <input
                type="text"
                className="designer-input"
                value={config.xAxisKey}
                onChange={(e) => updateConfig(component.id, { ...config, xAxisKey: e.target.value } as BarChartConfig)}
              />
            </div>
            <div>
              <label className="designer-label">纵轴</label>
              <div className="space-y-2">
                {config.dataKeys.map((key, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      type="text"
                      className="designer-input flex-1"
                      value={key}
                      onChange={(e) => {
                        const newDataKeys = [...config.dataKeys];
                        newDataKeys[index] = e.target.value;
                        updateConfig(component.id, { ...config, dataKeys: newDataKeys } as BarChartConfig);
                      }}
                    />
                    <button
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                      onClick={() => {
                        const newDataKeys = config.dataKeys.filter((_, i) => i !== index);
                        updateConfig(component.id, { ...config, dataKeys: newDataKeys } as BarChartConfig);
                      }}
                      title="删除字段"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                <button
                  className="w-full py-1.5 text-xs text-blue-600 hover:bg-blue-50 rounded border border-dashed border-blue-300 transition-colors"
                  onClick={() => {
                    const newDataKeys = [...config.dataKeys, `field${config.dataKeys.length + 1}`];
                    updateConfig(component.id, { ...config, dataKeys: newDataKeys } as BarChartConfig);
                  }}
                >
                  + 添加纵轴字段
                </button>
              </div>
            </div>
            <div>
              <label className="designer-label">数据 (JSON)</label>
              <textarea
                className="designer-input !h-40 py-1.5 resize-none font-mono !text-xs"
                value={JSON.stringify(config.data, null, 2)}
                onChange={(e) => {
                  try {
                    const parsed = JSON.parse(e.target.value);
                    if (Array.isArray(parsed)) {
                      updateConfig(component.id, { ...config, data: parsed } as BarChartConfig);
                    }
                  } catch {
                    // Invalid JSON, ignore
                  }
                }}
              />
            </div>
          </div>
        </div>
      </>
    );
  }

  if (component.type === 'line-chart') {
    const config = component.config as LineChartConfig;
    return (
      <>
        <div className="panel-section">
          <div className="panel-section-title flex items-center gap-1.5">
            <Database size={11} />
            静态数据配置
          </div>
          <div className="space-y-3">
            <div>
              <label className="designer-label">X 轴字段</label>
              <input
                type="text"
                className="designer-input"
                value={config.xAxisKey}
                onChange={(e) => updateConfig(component.id, { ...config, xAxisKey: e.target.value } as LineChartConfig)}
              />
            </div>
            <div>
              <label className="designer-label">数据系列（逗号分隔）</label>
              <input
                type="text"
                className="designer-input"
                value={config.dataKeys.join(', ')}
                onChange={(e) =>
                  updateConfig(component.id, {
                    ...config,
                    dataKeys: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  } as LineChartConfig)
                }
              />
            </div>
            <div>
              <label className="designer-label">数据 (JSON)</label>
              <textarea
                className="designer-input !h-40 py-1.5 resize-none font-mono !text-xs"
                value={JSON.stringify(config.data, null, 2)}
                onChange={(e) => {
                  try {
                    const parsed = JSON.parse(e.target.value);
                    if (Array.isArray(parsed)) {
                      updateConfig(component.id, { ...config, data: parsed } as LineChartConfig);
                    }
                  } catch {
                    // Invalid JSON
                  }
                }}
              />
            </div>
          </div>
        </div>
      </>
    );
  }

  if (component.type === 'radar-chart') {
    const config = component.config as RadarChartConfig;
    return (
      <>
        <div className="panel-section">
          <div className="panel-section-title flex items-center gap-1.5">
            <Database size={11} />
            静态数据配置
          </div>
          <div className="space-y-3">
            <div>
              <label className="designer-label">维度字段</label>
              <input
                type="text"
                className="designer-input"
                value={config.subjectKey}
                onChange={(e) => updateConfig(component.id, { ...config, subjectKey: e.target.value } as RadarChartConfig)}
              />
            </div>
            <div>
              <label className="designer-label">数据系列（逗号分隔）</label>
              <input
                type="text"
                className="designer-input"
                value={config.dataKeys.join(', ')}
                onChange={(e) =>
                  updateConfig(component.id, {
                    ...config,
                    dataKeys: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  } as RadarChartConfig)
                }
              />
            </div>
            <div>
              <label className="designer-label">数据 (JSON)</label>
              <textarea
                className="designer-input !h-40 py-1.5 resize-none font-mono !text-xs"
                value={JSON.stringify(config.data, null, 2)}
                onChange={(e) => {
                  try {
                    const parsed = JSON.parse(e.target.value);
                    if (Array.isArray(parsed)) {
                      updateConfig(component.id, { ...config, data: parsed } as RadarChartConfig);
                    }
                  } catch {
                    // Invalid JSON
                  }
                }}
              />
            </div>
          </div>
        </div>
      </>
    );
  }

  if (component.type === 'area-chart') {
    const config = component.config as AreaChartConfig;
    return (
      <>
        <div className="panel-section">
          <div className="panel-section-title flex items-center gap-1.5">
            <Database size={11} />
            数据源配置
          </div>
          <div className="space-y-3">
            <div>
              <label className="designer-label">X 轴字段</label>
              <input
                type="text"
                className="designer-input"
                value={config.xAxisKey}
                onChange={(e) => updateConfig(component.id, { ...config, xAxisKey: e.target.value } as AreaChartConfig)}
              />
            </div>
            <div>
              <label className="designer-label">数据系列（逗号分隔）</label>
              <input
                type="text"
                className="designer-input"
                value={config.dataKeys.join(', ')}
                onChange={(e) =>
                  updateConfig(component.id, {
                    ...config,
                    dataKeys: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  } as AreaChartConfig)
                }
              />
            </div>
            <div>
              <label className="designer-label">数据 (JSON)</label>
              <textarea
                className="designer-input !h-40 py-1.5 resize-none font-mono !text-xs"
                value={JSON.stringify(config.data, null, 2)}
                onChange={(e) => {
                  try {
                    const parsed = JSON.parse(e.target.value);
                    if (Array.isArray(parsed)) {
                      updateConfig(component.id, { ...config, data: parsed } as AreaChartConfig);
                    }
                  } catch {
                    // Invalid JSON
                  }
                }}
              />
            </div>
          </div>
        </div>
      </>
    );
  }

  if (component.type === 'filter') {
    return <FilterConfigPanel component={component} updateConfig={updateConfig} />;
  }

  if (component.type === 'date-range') {
    return <DateRangeConfigPanel component={component} updateConfig={updateConfig} />;
  }

  return null;
}
