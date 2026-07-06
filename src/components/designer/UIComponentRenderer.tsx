'use client';

import type {
  DesignerComponent,
  TableConfig,
  TextConfig,
  SearchConfig,
  SelectConfig,
  DateConfig,
  ButtonConfig,
  TabsConfig,
  ContainerConfig,
  ImageConfig,
  NumberCardConfig,
  ProgressConfig,
  ScrollListConfig,
  MetricGroupConfig,
  RankingConfig,
  BorderDecorationConfig,
  DividerConfig,
  IconConfig,
  TitleBarConfig,
  FilterConfig,
  DateRangeConfig,
  CascaderConfig,
  SwitchConfig,
  SliderConfig,
} from '@/types/designer';
import { useDesignerStore } from '@/store/designer-store';
import { useDataSource } from '@/hooks/useDataSource';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Search, CalendarDays } from 'lucide-react';
import { ChartRenderer, applyFilters } from './ChartRenderer';
import { calculateDynamicTimeRange, formatDate, parseCustomTimeExpression } from '@/utils/dynamicTime';

interface UIComponentRendererProps {
  component: DesignerComponent;
}

// 辅助函数：处理 borderRadius 可能是数字或对象的情况
function getBorderRadiusValue(borderRadius: number | { topLeft: number; topRight: number; bottomLeft: number; bottomRight: number } | undefined, fallback: number): string {
  if (borderRadius === undefined) return `${fallback}px`;
  if (typeof borderRadius === 'number') return `${borderRadius}px`;
  return `${borderRadius.topLeft}px ${borderRadius.topRight}px ${borderRadius.bottomRight}px ${borderRadius.bottomLeft}px`;
}

export function UIComponentRenderer({ component }: UIComponentRendererProps) {
  switch (component.type) {
    case 'table':
      return <TableRenderer component={component} />;
    case 'search':
      return <SearchRenderer config={component.config as SearchConfig} />;
    case 'select':
      return <SelectRenderer config={component.config as SelectConfig} />;
    case 'text':
      return <TextRenderer component={component} />;
    case 'date':
      return <DateRenderer config={component.config as DateConfig} />;
    case 'button':
      return <ButtonRenderer config={component.config as ButtonConfig} />;
    case 'tabs':
      return <TabsRenderer component={component} />;
    case 'container':
      return <ContainerRenderer component={component} />;
    case 'image':
      return <ImageRenderer config={component.config as ImageConfig} />;
    case 'number-card':
      return <NumberCardRenderer component={component} />;
    case 'progress':
      return <ProgressRenderer config={component.config as ProgressConfig} />;
    case 'scroll-list':
      return <ScrollListRenderer component={component} />;
    case 'metric-group':
      return <MetricGroupRenderer config={component.config as MetricGroupConfig} />;
    case 'ranking':
      return <RankingRenderer component={component} />;
    case 'border-decoration':
      return <BorderDecorationRenderer config={component.config as BorderDecorationConfig} />;
    case 'divider':
      return <DividerRenderer config={component.config as DividerConfig} />;
    case 'icon':
      return <IconRenderer config={component.config as IconConfig} />;
    case 'title-bar':
      return <TitleBarRenderer config={component.config as TitleBarConfig} />;
    case 'filter':
      return <FilterRenderer component={component} />;
    case 'date-range':
      return <DateRangeRenderer component={component} />;
    case 'cascader':
      return <CascaderRenderer config={component.config as CascaderConfig} />;
    case 'switch':
      return <SwitchRenderer config={component.config as SwitchConfig} />;
    case 'slider':
      return <SliderRenderer config={component.config as SliderConfig} />;
    default:
      return <div className="text-gray-500 text-xs">未知组件</div>;
  }
}

function TableRenderer({ component }: { component: DesignerComponent }) {
  const config = component.config as TableConfig;
  const isPreview = useDesignerStore((s) => s.isPreview);
  const globalFilters = useDesignerStore((s) => s.globalFilters);

  // Get data source config if available
  const dataSource = (config as any).dataSource;
  const { data: fetchedData, loading, error } = useDataSource(dataSource, isPreview);

  // Use fetched data if available, otherwise fall back to config data
  let tableData = fetchedData || config.data;

  // Apply global filters
  if (globalFilters && Object.keys(globalFilters).length > 0) {
    tableData = applyFilters(tableData, globalFilters, component.id);
  }

  // Show loading/error states in preview mode
  if (isPreview && loading) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400 text-sm">
        <div className="animate-spin mr-2">⏳</div>
        加载数据中...
      </div>
    );
  }

  if (isPreview && error) {
    return (
      <div className="flex items-center justify-center h-full text-red-500 text-sm">
        ⚠️ 数据加载失败: {error}
      </div>
    );
  }

  const headerHeight = config.headerHeight || 40;
  const rowHeight = config.rowHeight || 36;

  return (
    <div className="w-full h-full overflow-auto designer-scrollbar">
      <table className="w-full text-xs" style={{ borderCollapse: 'collapse' }}>
        {config.showHeader && (
          <thead>
            <tr>
              {config.showIndex && (
                <th
                  className="text-center font-medium px-3"
                  style={{
                    borderBottom: '1px solid #e5e7eb',
                    color: '#6b7280',
                    width: 50,
                    height: headerHeight,
                    background: '#f9fafb',
                  }}
                >
                  序号
                </th>
              )}
              {config.columns.map((col) => (
                <th
                  key={col.key}
                  className="font-medium px-3"
                  style={{
                    borderBottom: '1px solid #e5e7eb',
                    color: '#6b7280',
                    width: col.width,
                    height: headerHeight,
                    background: '#f9fafb',
                    textAlign: col.align || 'left',
                  }}
                >
                  {col.title}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {tableData.map((row, i) => (
            <tr
              key={i}
              style={{
                background: config.striped && i % 2 === 1 ? '#f9fafb' : 'transparent',
              }}
            >
              {config.showIndex && (
                <td
                  className="text-center px-3"
                  style={{
                    borderBottom: config.bordered ? '1px solid #e5e7eb' : '1px solid #f3f4f6',
                    color: '#6b7280',
                    height: rowHeight,
                  }}
                >
                  {i + 1}
                </td>
              )}
              {config.columns.map((col) => (
                <td
                  key={col.key}
                  className="px-3"
                  style={{
                    borderBottom: config.bordered ? '1px solid #e5e7eb' : '1px solid #f3f4f6',
                    color: '#1f2937',
                    height: rowHeight,
                    textAlign: col.align || 'left',
                  }}
                >
                  {String(row[col.key] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SearchRenderer({ config }: { config: SearchConfig }) {
  return (
    <div className="relative w-full h-full flex items-center">
      <Search size={14} className="absolute left-3 text-gray-400" />
      <input
        type="text"
        placeholder={config.placeholder}
        className="w-full h-full pl-9 pr-3 rounded text-xs"
        style={{
          background: '#ffffff',
          border: '1px solid #d1d5db',
          color: '#1f2937',
          outline: 'none',
        }}
        readOnly
      />
    </div>
  );
}

function SelectRenderer({ config }: { config: SelectConfig }) {
  return (
    <select
      className="w-full h-full px-3 rounded text-xs"
      style={{
        background: '#ffffff',
        border: '1px solid #d1d5db',
        color: '#1f2937',
        outline: 'none',
        appearance: 'none',
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 10px center',
      }}
      defaultValue={config.defaultValue}
    >
      <option value="" disabled>
        {config.placeholder}
      </option>
      {config.options.map((opt, i) => (
        <option key={i} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}

function TextRenderer({ component }: { component: DesignerComponent }) {
  const config = component.config as TextConfig;
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(config.content);
  const [verticalAlign, setVerticalAlign] = useState<'top' | 'middle' | 'bottom'>(config.verticalAlign || 'middle');
  const [isHovered, setIsHovered] = useState(false);
  const updateConfig = useDesignerStore((s) => s.updateComponentConfig);

  // 处理数据字段替换
  const renderContent = (html: string) => {
    return html.replace(/\{\{(\w+)\}\}/g, '<span class="data-field-placeholder">{{$1}}</span>');
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditContent(config.richContent || config.content);
    setIsEditing(true);
  };

  const handleSave = () => {
    updateConfig(component.id, { ...config, richContent: editContent, content: editContent, verticalAlign } as TextConfig);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditContent(config.richContent || config.content);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      handleCancel();
    }
  };

  if (isEditing) {
    return createPortal(
      <>
        {/* 弹窗富文本编辑器 - 使用 Portal 渲染到 body 层级 */}
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]" 
          onClick={(e) => { e.stopPropagation(); handleCancel(); }}
          onMouseDown={(e) => e.stopPropagation()}
          onMouseUp={(e) => e.stopPropagation()}
          onMouseMove={(e) => e.stopPropagation()}
        >
          <div 
            className="bg-white rounded-lg shadow-2xl p-4 w-[600px] max-w-[90vw]" 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-gray-700">编辑文本</h3>
              <button onClick={handleCancel} className="text-gray-400 hover:text-gray-600">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div 
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              onMouseUp={(e) => e.stopPropagation()}
            >
              <RichTextEditor
                value={editContent}
                onChange={setEditContent}
                placeholder="输入文本，选中文本后可设置格式..."
              />
            </div>
            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">垂直对齐：</span>
                <div className="flex gap-1">
                  <button
                    onClick={() => setVerticalAlign('top')}
                    className={`px-2 py-1 text-xs rounded ${verticalAlign === 'top' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                    title="顶部对齐"
                  >
                    顶部
                  </button>
                  <button
                    onClick={() => setVerticalAlign('middle')}
                    className={`px-2 py-1 text-xs rounded ${verticalAlign === 'middle' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                    title="居中对齐"
                  >
                    居中
                  </button>
                  <button
                    onClick={() => setVerticalAlign('bottom')}
                    className={`px-2 py-1 text-xs rounded ${verticalAlign === 'bottom' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                    title="底部对齐"
                  >
                    底部
                  </button>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded"
                >
                  取消
                </button>
                <button
                  onClick={handleSave}
                  className="px-4 py-2 text-sm text-white bg-blue-500 hover:bg-blue-600 rounded"
                >
                  保存
                </button>
              </div>
            </div>
          </div>
        </div>
      </>,
      document.body
    );
  }

  return (
    <div
      className="w-full h-full relative group cursor-text"
      style={{
        fontSize: config.fontSize,
        fontWeight: config.fontWeight,
        color: config.color,
        textAlign: config.align,
        fontFamily: config.fontFamily || 'Inter, PingFang SC, Microsoft YaHei, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: config.verticalAlign === 'top' ? 'flex-start' : config.verticalAlign === 'bottom' ? 'flex-end' : 'center',
        alignItems: config.align === 'center' ? 'center' : config.align === 'right' ? 'flex-end' : 'flex-start',
      }}
      onDoubleClick={handleDoubleClick}
    >
      <div
        className="rich-text-content"
        style={{ whiteSpace: 'pre-wrap', lineHeight: 1.2, width: '100%' }}
        dangerouslySetInnerHTML={{ __html: renderContent(config.content) }}
      />
      {/* 提示文字 */}
      {isHovered && (
        <div className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-blue-500/80 text-white text-[10px] rounded pointer-events-none">
          双击编辑
        </div>
      )}
      <style jsx>{`
        .rich-text-content a {
          color: #3b82f6;
          text-decoration: underline;
          cursor: pointer;
        }
        .rich-text-content .data-field-placeholder {
          background: #fef3c7;
          padding: 1px 4px;
          border-radius: 3px;
          color: #92400e;
          font-size: 0.9em;
        }
      `}</style>
    </div>
  );
}

function DateRenderer({ config }: { config: DateConfig }) {
  const inputStyle: React.CSSProperties = {
    background: '#ffffff',
    border: '1px solid #d1d5db',
    color: '#1f2937',
    outline: 'none',
    padding: '8px 12px 8px 36px',
    lineHeight: '1.5',
    width: config.inputWidth ? `${config.inputWidth}px` : undefined,
    height: config.inputHeight ? `${config.inputHeight}px` : undefined,
    minWidth: config.inputWidth ? `${config.inputWidth}px` : undefined,
    minHeight: config.inputHeight ? `${config.inputHeight}px` : undefined,
    maxWidth: config.inputWidth ? `${config.inputWidth}px` : undefined,
    maxHeight: config.inputHeight ? `${config.inputHeight}px` : undefined,
  };

  return (
    <div className="relative flex items-center">
      <CalendarDays size={14} className="absolute left-3 text-gray-400" />
      <input
        type="text"
        placeholder={config.placeholder}
        className="rounded text-xs"
        style={inputStyle}
        readOnly
      />
    </div>
  );
}

function ButtonRenderer({ config }: { config: ButtonConfig }) {
  const sizeClass = config.size === 'sm' ? 'h-7 px-3 text-xs' : config.size === 'lg' ? 'h-10 px-6 text-sm' : 'h-8 px-4 text-xs';

  const variantStyle =
    config.variant === 'outline'
      ? { background: 'transparent', border: '1px solid #3b82f6', color: '#3b82f6' }
      : config.variant === 'ghost'
        ? { background: 'transparent', border: '1px solid transparent', color: '#3b82f6' }
        : { background: '#3b82f6', border: '1px solid transparent', color: 'white' };

  return (
    <div className="w-full h-full flex items-center">
      <button
        className={`${sizeClass} rounded font-medium transition-colors`}
        style={variantStyle}
      >
        {config.text}
      </button>
    </div>
  );
}

function TabsRenderer({ component }: { component: DesignerComponent }) {
  const config = component.config as TabsConfig;
  const isPreview = useDesignerStore((s) => s.isPreview);
  const setTabActiveTab = useDesignerStore((s) => s.setTabActiveTab);
  const addTab = useDesignerStore((s) => s.addTab);
  const removeTab = useDesignerStore((s) => s.removeTab);
  const renameTab = useDesignerStore((s) => s.renameTab);
  const components = useDesignerStore((s) => s.components);
  const [localActiveTab, setLocalActiveTab] = useState(config.activeTab);
  const [editingTab, setEditingTab] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');

  // Sync local state with store config
  const activeTab = isPreview ? localActiveTab : config.activeTab;

  const handleTabClick = (i: number) => {
    if (isPreview) {
      setLocalActiveTab(i);
    } else {
      setTabActiveTab(component.id, i);
    }
  };

  const handleTabDoubleClick = (e: React.MouseEvent, i: number) => {
    if (isPreview) return;
    e.stopPropagation();
    setEditingTab(i);
    setEditValue(config.tabs[i].name);
  };

  const handleTabNameSubmit = (i: number) => {
    if (editValue.trim()) {
      renameTab(component.id, i, editValue.trim());
    }
    setEditingTab(null);
  };

  const handleTabNameKeyDown = (e: React.KeyboardEvent, i: number) => {
    if (e.key === 'Enter') {
      handleTabNameSubmit(i);
    } else if (e.key === 'Escape') {
      setEditingTab(null);
    }
  };

  const handleAddTab = (e: React.MouseEvent) => {
    e.stopPropagation();
    addTab(component.id);
  };

  const handleRemoveTab = (e: React.MouseEvent, i: number) => {
    e.stopPropagation();
    if (config.tabs.length > 1) {
      removeTab(component.id, i);
    }
  };

  const currentTab = config.tabs[activeTab];
  const childComponents = currentTab
    ? components.filter((c) => c.parentId === component.id && c.parentTab === activeTab && c.visible)
    : [];

  // Title rendering
  const title = config.title;
  const titlePosition = config.titlePosition || 'top';
  const titleMargin = config.titleMargin || { top: 4, right: 8, bottom: 4, left: 8 };

  const titleElement = title ? (
    <div
      className="font-semibold text-gray-800 text-sm px-2 flex-shrink-0"
      style={{
        marginTop: titleMargin.top,
        marginRight: titleMargin.right,
        marginBottom: titleMargin.bottom,
        marginLeft: titleMargin.left,
      }}
    >
      {title}
    </div>
  ) : null;

  // Tab bar with add/delete
  const tabBar = (
    <div className="flex gap-0 border-b flex-shrink-0 items-end" style={{ borderColor: '#e5e7eb' }}>
      {config.tabs.map((tab, i) => (
        <div
          key={i}
          className="relative group/tab flex items-center"
          style={{
            borderBottom: activeTab === i ? '2px solid #3b82f6' : '2px solid transparent',
          }}
        >
          {editingTab === i ? (
            <input
              type="text"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={() => handleTabNameSubmit(i)}
              onKeyDown={(e) => handleTabNameKeyDown(e, i)}
              onClick={(e) => e.stopPropagation()}
              className="px-3 py-1.5 text-xs outline-none bg-white border border-blue-400 rounded-t"
              style={{ minWidth: '60px', maxWidth: '120px' }}
              autoFocus
            />
          ) : (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleTabClick(i);
              }}
              onDoubleClick={(e) => handleTabDoubleClick(e, i)}
              onMouseDown={(e) => e.stopPropagation()}
              className="px-3 py-1.5 text-xs transition-colors cursor-pointer"
              style={{
                color: activeTab === i ? '#3b82f6' : '#6b7280',
                fontWeight: activeTab === i ? 600 : 400,
              }}
              title="双击编辑名称"
            >
              {tab.name}
            </button>
          )}
          {config.tabs.length > 1 && !isPreview && (
            <button
              onClick={(e) => handleRemoveTab(e, i)}
              onMouseDown={(e) => e.stopPropagation()}
              className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-red-400 text-white text-[8px] leading-none flex items-center justify-center opacity-0 group-hover/tab:opacity-100 transition-opacity hover:bg-red-500"
              title="删除标签页"
            >
              ×
            </button>
          )}
        </div>
      ))}
      {!isPreview && (
        <button
          onClick={handleAddTab}
          onMouseDown={(e) => e.stopPropagation()}
          className="px-2 py-1 text-xs text-gray-400 hover:text-blue-500 transition-colors ml-1"
          title="添加标签页"
        >
          +
        </button>
      )}
    </div>
  );

  // Content area
  const contentArea = (
    <div className="flex-1 relative overflow-hidden" data-tab-content={component.id} data-tab-index={activeTab}>
      {childComponents.length === 0 ? (
        <div className="flex items-center justify-center h-full">
          <span className="text-xs text-gray-400">
            {isPreview ? '暂无内容' : '拖拽组件到此处'}
          </span>
        </div>
      ) : isPreview ? (
        // In preview mode, render children directly
        childComponents.map((child) => {
          const isChart = ['bar-chart', 'line-chart', 'radar-chart', 'area-chart', 'gauge-chart', 'donut-chart', 'pie-chart', 'stacked-bar-chart', 'rose-chart'].includes(child.type);
          return (
            <div
              key={child.id}
              style={{
                position: 'absolute',
                left: child.position.x,
                top: child.position.y,
                width: child.size.width,
                height: child.size.height,
              }}
            >
              {isChart ? <ChartRenderer component={child} /> : <UIComponentRenderer component={child} />}
            </div>
          );
        })
      ) : null /* In edit mode, children are rendered as overlays on the Canvas */}
    </div>
  );

  // Layout based on title position
  if (titlePosition === 'bottom') {
    return (
      <div className="w-full h-full flex flex-col">
        {tabBar}
        {contentArea}
        {titleElement}
      </div>
    );
  } else if (titlePosition === 'left') {
    return (
      <div className="w-full h-full flex flex-row">
        {titleElement}
        <div className="flex-1 flex flex-col min-w-0">
          {tabBar}
          {contentArea}
        </div>
      </div>
    );
  } else if (titlePosition === 'right') {
    return (
      <div className="w-full h-full flex flex-row-reverse">
        {titleElement}
        <div className="flex-1 flex flex-col min-w-0">
          {tabBar}
          {contentArea}
        </div>
      </div>
    );
  } else {
    // Default: top
    return (
      <div className="w-full h-full flex flex-col">
        {titleElement}
        {tabBar}
        {contentArea}
      </div>
    );
  }
}

function ContainerRenderer({ component }: { component: DesignerComponent }) {
  const config = component.config as ContainerConfig;
  const isPreview = useDesignerStore((s) => s.isPreview);
  const components = useDesignerStore((s) => s.components);

  const childComponents = components.filter(
    (c) => c.parentId === component.id && c.visible
  );

  const titleHeight = config.showTitle ? config.titleHeight : 0;

  return (
    <div
      className="w-full h-full flex flex-col"
      style={{
        background: config.background,
        borderColor: config.borderColor,
        borderWidth: config.borderWidth,
        borderRadius: getBorderRadiusValue(component.chartStyle?.borderRadius, config.borderRadius),
        borderStyle: config.borderWidth > 0 ? 'solid' : 'none',
      }}
    >
      {config.showTitle && (
        <div
          className="flex-shrink-0 flex items-center px-3"
          style={{
            height: config.titleHeight,
            background: config.titleBackground,
            justifyContent: config.titleAlign === 'center' ? 'center' : config.titleAlign === 'right' ? 'flex-end' : 'flex-start',
            borderRadius: getBorderRadiusValue(component.chartStyle?.borderRadius, config.borderRadius).replace(/(\d+)px (\d+)px (\d+)px (\d+)px/, '$1px $2px 0 0'),
          }}
        >
          <span
            className="font-semibold"
            style={{
              fontSize: config.titleFontSize,
              color: config.titleColor,
            }}
          >
            {config.title}
          </span>
        </div>
      )}
      <div
        className="flex-1 relative overflow-hidden"
        style={{ padding: config.padding }}
        data-container-content={component.id}
      >
        {childComponents.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <span className="text-xs text-gray-400">
              {isPreview ? '暂无内容' : '拖拽组件到此处'}
            </span>
          </div>
        ) : isPreview ? (
          childComponents.map((child) => {
            const isChart = ['bar-chart', 'line-chart', 'radar-chart', 'area-chart', 'gauge-chart', 'donut-chart', 'pie-chart', 'stacked-bar-chart', 'rose-chart'].includes(child.type);
            return (
              <div
                key={child.id}
                style={{
                  position: 'absolute',
                  left: child.position.x,
                  top: child.position.y,
                  width: child.size.width,
                  height: child.size.height,
                }}
              >
                {isChart ? <ChartRenderer component={child} /> : <UIComponentRenderer component={child} />}
              </div>
            );
          })
        ) : null}
      </div>
    </div>
  );
}

function ImageRenderer({ config }: { config: ImageConfig }) {
  // 计算阴影样式 - 使用 drop-shadow 沿着图片轮廓生成阴影
  const getShadowStyle = () => {
    if (!config.showShadow) return {};
    
    const angle = (config.shadowAngle || 45) * (Math.PI / 180);
    const offsetX = Math.cos(angle) * (config.shadowDistance || 5);
    const offsetY = Math.sin(angle) * (config.shadowDistance || 5);
    const blur = config.shadowBlur || 10;
    const color = config.shadowColor || '#000000';
    const opacity = config.shadowOpacity ?? 0.3;
    
    // 将 HEX 颜色转换为带透明度的 rgba
    const hex = color.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    const rgbaColor = `rgba(${r}, ${g}, ${b}, ${opacity})`;
    
    return {
      filter: `drop-shadow(${offsetX}px ${offsetY}px ${blur}px ${rgbaColor})`
    };
  };

  if (!config.src) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gray-50 border border-dashed border-gray-300 rounded">
        <svg className="w-8 h-8 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span className="text-xs text-gray-400">请上传图片</span>
      </div>
    );
  }

  const shadowStyle = getShadowStyle();
  const hasShadow = config.showShadow && Object.keys(shadowStyle).length > 0;

  const imageElement = (
    <img
      src={config.src}
      alt={config.alt}
      className="w-full h-full"
      style={{ 
        objectFit: config.objectFit,
        background: 'transparent',
        ...(hasShadow && shadowStyle),
      }}
    />
  );

  // 如果有链接，包裹链接
  if (config.link) {
    return (
      <a
        href={config.link}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full h-full block"
      >
        {imageElement}
      </a>
    );
  }

  return imageElement;
}

// 数字翻牌器
function NumberCardRenderer({ component }: { component: DesignerComponent }) {
  const config = component.config as NumberCardConfig;
  const isPreview = useDesignerStore((s) => s.isPreview);
  const globalFilters = useDesignerStore((s) => s.globalFilters);

  // 获取数据源
  const dataSource = config.dataSource;
  const { data: fetchedData, loading, error } = useDataSource(dataSource, isPreview);

  // 计算实际显示值(应用全局筛选器)
  const actualValue = useMemo(() => {
    // 如果有数据源且已加载,使用聚合计算
    if (fetchedData && fetchedData.length > 0 && config.aggregateConfig) {
      const { field, method } = config.aggregateConfig;

      // 应用全局筛选器
      let filteredData = [...fetchedData];

      Object.values(globalFilters).forEach((filter: any) => {
        if (!filter || !filter.linkedComponents) return;

        // 只应用关联到当前组件的筛选器
        if (!filter.linkedComponents.includes(component.id)) return;

        const { field: filterField, value, startDate, endDate } = filter;

        if (!filterField) return;

        // 按单值或多值筛选
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            // 多选模式:value 是数组,匹配数组中的任意值
            if (value.length > 0) {
              const strValues = value.map(v => String(v));
              filteredData = filteredData.filter(row => {
                const rowValue = String(row[filterField]);
                return strValues.includes(rowValue);
              });
            }
            // 空数组不过滤,保留所有数据
          } else {
            // 单选模式:value 是单值
            filteredData = filteredData.filter(row => {
              const rowValue = String(row[filterField]);
              return rowValue === String(value);
            });
          }
        }

        // 按日期范围筛选
        if (startDate || endDate) {
          const parseDate = (dateStr: string): Date | null => {
            if (!dateStr) return null;
            // 处理 YYYY-MM-DD 格式(从 input type="date" 获取)
            if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
              const [year, month, day] = dateStr.split('-').map(Number);
              return new Date(year, month - 1, day); // 本地时间 00:00:00
            }
            // 尝试解析 YYYYMMDD 格式
            if (/^\d{8}$/.test(dateStr)) {
              const year = parseInt(dateStr.substring(0, 4));
              const month = parseInt(dateStr.substring(4, 6)) - 1;
              const day = parseInt(dateStr.substring(6, 8));
              return new Date(year, month, day);
            }
            // 尝试解析标准日期格式
            const d = new Date(dateStr);
            return isNaN(d.getTime()) ? null : d;
          };

          const start = startDate ? parseDate(startDate) : null;
          const end = endDate ? parseDate(endDate) : null;
          // 设置结束日期到当天末尾
          if (end) end.setHours(23, 59, 59, 999);

          filteredData = filteredData.filter(row => {
            const dateValue = parseDate(String(row[filterField]));
            if (!dateValue) return false;
            if (start && dateValue < start) return false;
            if (end && dateValue > end) return false;
            return true;
          });
        }
      });

      // 对筛选后的数据进行聚合计算
      const values = filteredData
        .map(row => Number(row[field]))
        .filter(v => !isNaN(v));

      if (values.length === 0) return config.value;

      switch (method) {
        case 'sum':
          return values.reduce((sum, v) => sum + v, 0);
        case 'avg':
          return values.reduce((sum, v) => sum + v, 0) / values.length;
        case 'count':
          return values.length;
        case 'max':
          return Math.max(...values);
        case 'min':
          return Math.min(...values);
        default:
          return config.value;
      }
    }
    // 否则使用静态值
    return config.value;
  }, [fetchedData, config.aggregateConfig, config.value, globalFilters, component.id]);

  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!config.animation) {
      setDisplayValue(actualValue);
      return;
    }

    const duration = config.animationDuration || 2000;
    const steps = 60;
    const increment = actualValue / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current += increment;
      if (step >= steps) {
        current = actualValue;
        clearInterval(timer);
      }
      setDisplayValue(current);
    }, duration / steps);

    return () => clearInterval(timer);
  }, [actualValue, config.animation, config.animationDuration]);

  // 显示加载状态
  if (isPreview && loading) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <span className="text-sm text-gray-500">加载中...</span>
      </div>
    );
  }

  if (isPreview && error) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <span className="text-sm text-red-500">数据加载失败</span>
      </div>
    );
  }

  const formattedValue = displayValue.toFixed(config.decimals);

  // 获取样式配置（带默认值）
  const titleStyle = config.titleStyle || {
    padding: 8,
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'inherit',
    opacity: 1,
    fontWeight: 400,
    align: 'center',
  };
  
  const valueStyle = config.valueStyle || {
    padding: 8,
    fontSize: config.fontSize || 32,
    color: config.color || '#1f2937',
    fontFamily: 'inherit',
    opacity: 1,
    fontWeight: 700,
    align: 'center',
  };
  
  const layout = config.layout || { swapPosition: false };
  const backgroundType = config.backgroundType || 'color';

  // 辅助函数：将 hex 颜色转换为 rgba
  const hexToRgba = (hex: string, opacity: number): string => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return hex;
    const r = parseInt(result[1], 16);
    const g = parseInt(result[2], 16);
    const b = parseInt(result[3], 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  };

  // 背景样式 - 将透明度应用到背景颜色上，而不是整个容器
  const backgroundStyle: React.CSSProperties = backgroundType === 'image' && config.backgroundImage
    ? {
        backgroundImage: `url(${config.backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        // 图片背景使用伪元素或额外 div 来控制透明度
      }
    : {
        backgroundColor: hexToRgba(config.backgroundColor || '#ffffff', config.backgroundOpacity ?? 1),
      };

  // 对齐方式映射
  const alignMap = {
    left: 'flex-start',
    center: 'center',
    right: 'flex-end',
  };

  // 标签和数值组件
  const titleElement = config.showTitle !== false && config.title && (
    <div
      style={{
        padding: `${titleStyle.padding}px`,
        fontSize: `${titleStyle.fontSize}px`,
        color: titleStyle.color,
        fontFamily: titleStyle.fontFamily,
        opacity: titleStyle.opacity,
        fontWeight: titleStyle.fontWeight,
        textAlign: titleStyle.align,
        alignItems: alignMap[titleStyle.align || 'center'],
        display: 'flex',
        justifyContent: alignMap[titleStyle.align || 'center'],
      }}
    >
      {config.title}
    </div>
  );

  const valueElement = (
    <div
      style={{
        padding: `${valueStyle.padding}px`,
        fontSize: `${valueStyle.fontSize}px`,
        color: valueStyle.colorOpacity !== undefined 
          ? hexToRgba(valueStyle.color || '#1f2937', valueStyle.colorOpacity)
          : valueStyle.color,
        fontFamily: valueStyle.fontFamily,
        opacity: valueStyle.opacity,
        fontWeight: valueStyle.fontWeight,
        textAlign: valueStyle.align,
        alignItems: alignMap[valueStyle.align || 'center'],
        display: 'flex',
        justifyContent: alignMap[valueStyle.align || 'center'],
      }}
    >
      {config.prefix}{formattedValue}{config.suffix}
    </div>
  );

  // 垂直对齐映射
  const verticalAlignMap = {
    top: 'flex-start',
    center: 'center',
    bottom: 'flex-end',
  };

  return (
    <div 
      className="w-full h-full flex flex-col" 
      style={{
        ...backgroundStyle,
        justifyContent: verticalAlignMap[layout.verticalAlign || 'center'],
      }}
    >
      {layout.swapPosition ? (
        <>
          {valueElement}
          {titleElement}
        </>
      ) : (
        <>
          {titleElement}
          {valueElement}
        </>
      )}
    </div>
  );
}

// 进度条
function ProgressRenderer({ config }: { config: ProgressConfig }) {
  const percentage = Math.min(100, Math.max(0, (config.value / config.max) * 100));
  const progressStyle = config.progressStyle || { borderWidth: 0, borderColor: '#000000', opacity: 1, borderRadius: 0 };

  if (config.type === 'circle') {
    const size = 120;
    const strokeWidth = config.strokeWidth || 8;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;

    return (
      <div className="w-full h-full flex items-center justify-center">
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={config.trackColor}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={config.color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{
              opacity: progressStyle.opacity ?? 1,
              stroke: (progressStyle.borderWidth ?? 0) > 0 ? progressStyle.borderColor : config.color,
            }}
          />
          {(progressStyle.borderWidth ?? 0) > 0 && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={progressStyle.borderColor}
              strokeWidth={progressStyle.borderWidth}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              style={{ opacity: progressStyle.opacity }}
            />
          )}
        </svg>
        {config.showLabel && (
          <div className="absolute text-lg font-bold" style={{ color: config.color }}>
            {percentage.toFixed(0)}%
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col justify-center px-4">
      <div 
        className="relative w-full h-2 rounded-full" 
        style={{ 
          backgroundColor: config.trackColor,
          borderRadius: `${progressStyle.borderRadius}px`,
        }}
      >
        <div
          className="absolute h-full rounded-full transition-all duration-300"
          style={{
            width: `${percentage}%`,
            backgroundColor: config.color,
            opacity: progressStyle.opacity,
            borderRadius: `${progressStyle.borderRadius}px`,
            border: (progressStyle.borderWidth ?? 0) > 0 ? `${progressStyle.borderWidth}px solid ${progressStyle.borderColor}` : 'none',
          }}
        />
      </div>
      {config.showLabel && (
        <div className="text-sm mt-2 text-center" style={{ color: config.color }}>
          {percentage.toFixed(0)}%
        </div>
      )}
    </div>
  );
}

// 滚动列表
function ScrollListRenderer({ component }: { component: DesignerComponent }) {
  const config = component.config as ScrollListConfig;
  const data = config.dataSource?.staticData || [];

  return (
    <div className="w-full h-full overflow-hidden p-2">
      <div className="space-y-1">
        {data.slice(0, 20).map((item, index) => (
          <div
            key={index}
            className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded hover:bg-gray-100 transition-colors"
            style={{ height: config.itemHeight || 40 }}
          >
            {config.showIndex && (
              <span className="text-xs text-gray-500 w-6">{index + 1}</span>
            )}
            <span className="flex-1 text-sm">{item[config.displayField] || ''}</span>
            <span className="text-xs text-gray-600">{item[config.valueField] || ''}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// 指标组
function MetricGroupRenderer({ config }: { config: MetricGroupConfig }) {
  const gridCols = config.columns || 2;

  return (
    <div
      className="w-full h-full grid gap-4 p-4"
      style={{
        gridTemplateColumns: `repeat(${gridCols}, 1fr)`
      }}
    >
      {config.metrics.map((metric, index) => (
        <div key={index} className="flex flex-col">
          <div className="text-xs text-gray-500 mb-1">{metric.label}</div>
          <div className="flex items-baseline gap-1">
            <span
              className="text-2xl font-bold"
              style={{ color: metric.color }}
            >
              {metric.value}
            </span>
            {metric.unit && (
              <span className="text-xs text-gray-500">{metric.unit}</span>
            )}
          </div>
          {metric.trend && (
            <div className="flex items-center gap-1 mt-1">
              {metric.trend === 'up' && (
                <span className="text-xs text-green-500">↑ {metric.trendValue}%</span>
              )}
              {metric.trend === 'down' && (
                <span className="text-xs text-red-500">↓ {metric.trendValue}%</span>
              )}
              {metric.trend === 'stable' && (
                <span className="text-xs text-gray-500">→ 持平</span>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// 边框装饰
function BorderDecorationRenderer({ config }: { config: BorderDecorationConfig }) {
  const borderStyle = config.borderType === 'gradient'
    ? 'solid'
    : config.borderType === 'glow'
    ? 'solid'
    : config.borderType;

  return (
    <div
      className="w-full h-full"
      style={{
        border: `${config.borderWidth}px ${borderStyle} ${config.borderColor}`,
        borderRadius: getBorderRadiusValue(undefined, config.borderRadius),
        background: config.borderType === 'gradient'
          ? `linear-gradient(135deg, ${config.gradientColors[0]}, ${config.gradientColors[1] || config.gradientColors[0]})`
          : undefined,
        boxShadow: config.borderType === 'glow'
          ? `0 0 ${config.glowSize}px ${config.glowColor}`
          : undefined,
      }}
    />
  );
}

// 分割线
function DividerRenderer({ config }: { config: DividerConfig }) {
  const isVertical = config.type === 'vertical';
  const opacity = config.opacity ?? 1;

  // 根据线条样式生成样式
  const getLineStyle = () => {
    if (config.lineStyle === 'solid') {
      return {
        backgroundColor: config.color,
      };
    } else {
      // 虚线和点线使用 border 实现
      return {
        backgroundColor: 'transparent',
        [isVertical ? 'borderLeft' : 'borderTop']: `${config.thickness}px ${config.lineStyle} ${config.color}`,
      };
    }
  };

  return (
    <div className="w-full h-full flex items-center justify-center">
      {config.text ? (
        <div className={`flex items-center gap-2 ${isVertical ? 'flex-col' : ''}`}>
          {config.textPosition !== 'right' && (
            <div
              style={{
                width: isVertical ? config.thickness : '40%',
                height: isVertical ? '40%' : config.thickness,
                opacity: opacity,
                ...getLineStyle(),
              }}
            />
          )}
          <span className="text-sm text-gray-600 px-2">{config.text}</span>
          {config.textPosition !== 'left' && (
            <div
              style={{
                width: isVertical ? config.thickness : '40%',
                height: isVertical ? '40%' : config.thickness,
                opacity: opacity,
                ...getLineStyle(),
              }}
            />
          )}
        </div>
      ) : (
        <div
          style={{
            width: isVertical ? config.thickness : '100%',
            height: isVertical ? '100%' : config.thickness,
            opacity: opacity,
            ...getLineStyle(),
          }}
        />
      )}
    </div>
  );
}

// 图标
function IconRenderer({ config }: { config: IconConfig }) {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <svg
        width={config.size}
        height={config.size}
        viewBox="0 0 24 24"
        fill={config.color}
        style={{ transform: `rotate(${config.rotation}deg)` }}
      >
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    </div>
  );
}

// 标题栏
function TitleBarRenderer({ config }: { config: TitleBarConfig }) {
  return (
    <div
      className="w-full h-full flex flex-col justify-center px-4"
      style={{ textAlign: config.alignment }}
    >
      {config.title && (
        <div
          className="font-bold"
          style={{
            fontSize: config.titleFontSize,
            color: config.titleColor
          }}
        >
          {config.title}
        </div>
      )}
      {config.subtitle && (
        <div
          className="mt-1"
          style={{
            fontSize: config.subtitleFontSize,
            color: config.subtitleColor
          }}
        >
          {config.subtitle}
        </div>
      )}
      {config.showDivider && (
        <div
          className="mt-2 h-0.5 w-12"
          style={{ backgroundColor: config.dividerColor }}
        />
      )}
    </div>
  );
}

// 筛选器
function FilterRenderer({ component }: { component: DesignerComponent }) {
  const config = component.config as FilterConfig;
  const isPreview = useDesignerStore((s) => s.isPreview);
  const setGlobalFilter = useDesignerStore((s) => s.setGlobalFilter);

  // Get data source config if available
  const dataSource = config.dataSource;
  const { data: fetchedData, loading } = useDataSource(dataSource, isPreview);

  // Generate options from data source or use static options
  const options = useMemo(() => {
    if (fetchedData && fetchedData.length > 0 && config.fieldConfig) {
      const { valueField, labelField } = config.fieldConfig;
      const seen = new Set<string>();
      return fetchedData
        .map((row: any) => ({
          label: String(row[labelField] || ''),
          value: String(row[valueField] || ''),
        }))
        .filter((opt) => {
          if (seen.has(opt.value)) return false;
          seen.add(opt.value);
          return true;
        });
    }
    return config.options;
  }, [fetchedData, config.options, config.fieldConfig]);

  // 初始化默认值:单选默认选第一个,多选默认全选
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const selectRef = useRef<HTMLDivElement>(null);

  // 跟踪是否已经初始化(避免重复设置)
  const initializedRef = useRef(false);
  const prevOptionsLengthRef = useRef(0);

  // 当数据加载完成且 options 有值时,设置默认值
  useEffect(() => {
    // 如果没有选项,跳过
    if (options.length === 0) {
      return;
    }

    // 如果还在加载中,跳过
    if (loading) {
      return;
    }

    // 如果 options 数量变化了(数据加载完成),重置初始化标志
    if (options.length !== prevOptionsLengthRef.current) {
      initializedRef.current = false;
      prevOptionsLengthRef.current = options.length;
    }

    // 如果已经初始化过,跳过
    if (initializedRef.current) {
      return;
    }

    // 标记为已初始化
    initializedRef.current = true;

    if (config.multiple) {
      // 多选模式:默认全选
      const allValues = options.map(opt => opt.value);
      setSelectedValues(allValues);
      // 多选全选 → 清除筛选器 → 显示全部数据
      useDesignerStore.getState().clearGlobalFilter(component.id);
    } else {
      // 单选模式:默认选第一个
      const firstValue = options[0].value;
      setSelectedValues([firstValue]);
      // 单选选第一个 → 设置筛选器 → 显示该店仓数据
      useDesignerStore.getState().setGlobalFilter(component.id, {
        field: config.fieldConfig?.filterField || config.fieldConfig?.valueField,
        value: firstValue,
        linkedComponents: config.linkedComponents || [],
      });
    }
  }, [loading, options, config.multiple, component.id, config.fieldConfig, config.linkedComponents]);

  // 计算下拉面板位置
  useEffect(() => {
    if (isOpen && selectRef.current) {
      const rect = selectRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + 4,
        left: rect.left,
        width: rect.width,
      });
    }
  }, [isOpen]);

  // 过滤选项
  const filteredOptions = useMemo(() => {
    if (!searchText) return options;
    return options.filter(opt =>
      opt.label.toLowerCase().includes(searchText.toLowerCase()) ||
      opt.value.toLowerCase().includes(searchText.toLowerCase())
    );
  }, [options, searchText]);

  // 触发筛选联动(只在用户操作后触发,初始化时不触发)
  useEffect(() => {
    // 如果还在加载中或没有选项,不触发联动
    if (loading || options.length === 0) return;

    // 多选模式下,如果选中了所有选项或没有选中任何选项,清除筛选器(显示全部数据)
    if (config.multiple) {
      if (selectedValues.length === 0 || selectedValues.length === options.length) {
        // 清除筛选器,显示全部数据
        useDesignerStore.getState().clearGlobalFilter(component.id);
        return;
      }
    } else {
      // 单选模式,如果没有选择,清除筛选器
      if (selectedValues.length === 0) {
        useDesignerStore.getState().clearGlobalFilter(component.id);
        return;
      }
    }

    // 设置筛选器,即使没有配置关联组件也设置(让所有图表都能响应)
    setGlobalFilter(component.id, {
      field: config.fieldConfig?.filterField || config.fieldConfig?.valueField,
      value: config.multiple ? selectedValues : selectedValues[0] || '',
      linkedComponents: config.linkedComponents || [],
    });
  }, [selectedValues, config.linkedComponents, config.fieldConfig, component.id, setGlobalFilter, config.multiple, options.length, loading]);

  const handleSelect = (value: string) => {
    if (config.multiple) {
      // 多选模式
      if (selectedValues.includes(value)) {
        setSelectedValues(selectedValues.filter(v => v !== value));
      } else {
        setSelectedValues([...selectedValues, value]);
      }
    } else {
      // 单选模式
      setSelectedValues([value]);
      setIsOpen(false);
    }
  };

  const handleSelectAll = () => {
    const allValues = filteredOptions.map(opt => opt.value);
    const allSelected = allValues.every(v => selectedValues.includes(v));

    if (allSelected) {
      // 反选:取消当前过滤结果的选中
      setSelectedValues(selectedValues.filter(v => !allValues.includes(v)));
    } else {
      // 全选:添加当前过滤结果
      const newValues = [...new Set([...selectedValues, ...allValues])];
      setSelectedValues(newValues);
    }
  };

  const handleClear = () => {
    setSelectedValues([]);
  };

  // 获取显示文本
  const getDisplayText = () => {
    if (selectedValues.length === 0) {
      return config.placeholder || '请选择';
    }
    if (selectedValues.length === 1) {
      const opt = options.find(o => o.value === selectedValues[0]);
      return opt?.label || selectedValues[0];
    }
    // 多选全选时显示"全部"
    if (config.multiple && selectedValues.length === options.length) {
      return '全部';
    }
    return `已选择 ${selectedValues.length} 项`;
  };

  // 从配置中读取样式
  const padding = config.padding || 0;
  const backgroundColor = config.backgroundColor || 'transparent';
  const backgroundOpacity = config.backgroundOpacity ?? 0;
  const borderColor = config.borderColor || 'transparent';
  const borderOpacity = config.borderOpacity ?? 1;
  const showBorder = config.showBorder !== false;
  const borderWidth = showBorder ? (config.borderWidth || 0) : 0;
  const borderRadius = getBorderRadiusValue(component.chartStyle?.borderRadius, config.borderRadius ?? 8);
  const minWidth = config.minWidth || 0;
  const minHeight = config.minHeight || 32;

  // 辅助函数:将 hex 颜色转换为 rgba
  const hexToRgba = (hex: string, opacity: number): string => {
    if (hex === 'transparent' || !hex) return 'transparent';
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  };

  // 应用透明度
  const finalBackgroundColor = backgroundColor === 'transparent' ? 'transparent' : hexToRgba(backgroundColor, backgroundOpacity);
  const finalBorderColor = borderColor === 'transparent' ? 'transparent' : hexToRgba(borderColor, borderOpacity);

  // 独立内边距
  const paddingTop = config.paddingIndependent ? (config.paddingTop ?? padding) : padding;
  const paddingRight = config.paddingIndependent ? (config.paddingRight ?? padding) : padding;
  const paddingBottom = config.paddingIndependent ? (config.paddingBottom ?? padding) : padding;
  const paddingLeft = config.paddingIndependent ? (config.paddingLeft ?? padding) : padding;

  // 输入框样式
  const inputBackgroundColor = config.inputBackgroundColor || 'white';
  const inputBackgroundOpacity = config.inputBackgroundOpacity ?? 0;
  const inputBorderColor = config.inputBorderColor || '#d1d5db';
  const inputBorderOpacity = config.inputBorderOpacity ?? 1;
  const inputBorderWidth = config.inputBorderWidth ?? 1;
  const inputBorderRadius = config.inputBorderRadius ?? 4;

  // 应用输入框透明度
  const finalInputBackgroundColor = inputBackgroundColor === 'transparent' ? 'transparent' : hexToRgba(inputBackgroundColor, inputBackgroundOpacity);
  const finalInputBorderColor = inputBorderColor === 'transparent' ? 'transparent' : hexToRgba(inputBorderColor, inputBorderOpacity);

  // 输入框内边距
  const inputPadding = config.inputPadding ?? 8;
  const inputPaddingTop = config.inputPaddingIndependent ? (config.inputPaddingTop ?? inputPadding) : inputPadding;
  const inputPaddingRight = config.inputPaddingIndependent ? (config.inputPaddingRight ?? inputPadding) : inputPadding;
  const inputPaddingBottom = config.inputPaddingIndependent ? (config.inputPaddingBottom ?? inputPadding) : inputPadding;
  const inputPaddingLeft = config.inputPaddingIndependent ? (config.inputPaddingLeft ?? inputPadding) : inputPadding;

  // 标签文本样式
  const labelFontSize = config.labelFontSize || 14;
  const labelFontFamily = config.labelFontFamily || 'inherit';
  const labelColor = config.labelColor || '#4b5563';
  const labelOpacity = config.labelOpacity ?? 1;
  const labelBold = config.labelBold || false;

  // 内容文本样式
  const contentFontSize = config.contentFontSize || 14;
  const contentFontFamily = config.contentFontFamily || 'inherit';
  const contentColor = config.contentColor || '#111827';
  const contentOpacity = config.contentOpacity ?? 1;
  const contentBold = config.contentBold || false;

  if (loading) {
    return (
      <div
        className="w-full h-full flex items-center"
        style={{
          padding: `${paddingTop}px ${paddingRight}px ${paddingBottom}px ${paddingLeft}px`,
          backgroundColor: finalBackgroundColor,
          border: `${borderWidth}px solid ${finalBorderColor}`,
          borderRadius,
          minWidth: minWidth > 0 ? `${minWidth}px` : undefined,
          minHeight: minHeight > 0 ? `${minHeight}px` : undefined,
        }}
      >
        <span className="text-sm text-gray-500">加载中...</span>
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-2"
      style={{
        padding: `${paddingTop}px ${paddingRight}px ${paddingBottom}px ${paddingLeft}px`,
        backgroundColor: finalBackgroundColor,
        border: `${borderWidth}px solid ${finalBorderColor}`,
        borderRadius,
        minWidth: minWidth > 0 ? `${minWidth}px` : undefined,
        minHeight: minHeight > 0 ? `${minHeight}px` : undefined,
      }}
    >
      {/* 标签 - 在输入框外边左边 */}
      {config.label && (
        <span
          className="whitespace-nowrap flex-shrink-0"
          style={{
            color: labelColor,
            fontSize: `${labelFontSize}px`,
            fontFamily: labelFontFamily,
            opacity: labelOpacity,
            fontWeight: labelBold ? 'bold' : 'normal',
          }}
        >
          {config.label}
        </span>
      )}
      {/* 选择器 - 输入框 */}
      <div className="flex-1 relative" ref={selectRef}>
        <div
          className="flex items-center justify-between cursor-pointer transition-colors"
          style={{
            padding: `${inputPaddingTop}px ${inputPaddingRight}px ${inputPaddingBottom}px ${inputPaddingLeft}px`,
            border: `${inputBorderWidth}px solid ${finalInputBorderColor}`,
            borderRadius: `${inputBorderRadius}px`,
            backgroundColor: finalInputBackgroundColor,
            minWidth: minWidth > 0 ? `${minWidth}px` : undefined,
            minHeight: minHeight > 0 ? `${minHeight}px` : undefined,
            width: config.inputWidth ? `${config.inputWidth}px` : undefined,
            height: config.inputHeight ? `${config.inputHeight}px` : undefined,
            maxWidth: config.inputWidth ? `${config.inputWidth}px` : undefined,
            maxHeight: config.inputHeight ? `${config.inputHeight}px` : undefined,
            lineHeight: '1.5',
          }}
          onClick={() => setIsOpen(!isOpen)}
        >
          <span
            style={{
              color: selectedValues.length === 0 ? '#9ca3af' : contentColor,
              fontSize: `${contentFontSize}px`,
              fontFamily: contentFontFamily,
              opacity: selectedValues.length === 0 ? 0.5 : contentOpacity,
              fontWeight: contentBold ? 'bold' : 'normal',
            }}
          >
            {getDisplayText()}
          </span>
          <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>

        {/* 下拉面板 - 使用 absolute 定位紧跟在筛选器下方 */}
        {isOpen && (
          <div
            className="absolute left-0 right-0 mt-1 bg-white border border-gray-300 rounded shadow-lg z-[9999] max-h-80 flex flex-col"
            style={{ top: '100%' }}
            onMouseLeave={() => setIsOpen(false)}
          >
            {/* 搜索框 */}
            {config.searchable && (
              <div className="p-2 border-b border-gray-200">
                <input
                  type="text"
                  className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="搜索..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  autoFocus
                />
              </div>
            )}

            {/* 全选/清空按钮 - 多选模式始终显示 */}
            {config.multiple && (
              <div className="flex items-center justify-between px-2 py-1.5 border-b border-gray-200 bg-gray-50">
                <button
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectAll();
                  }}
                >
                  {selectedValues.length === options.length ? '取消全选' : '全选'}
                </button>
                <span className="text-xs text-gray-500">
                  已选 {selectedValues.length}/{options.length}
                </span>
                <button
                  className="text-xs text-gray-600 hover:text-gray-800 font-medium"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClear();
                  }}
                >
                  清空
                </button>
              </div>
            )}

            {/* 选项列表 */}
            <div className="overflow-y-auto flex-1">
              {filteredOptions.length === 0 ? (
                <div className="px-3 py-2 text-sm text-gray-500 text-center">无匹配项</div>
              ) : (
                filteredOptions.map((opt, index) => (
                  <div
                    key={index}
                    className={`px-3 py-2 cursor-pointer flex items-center gap-2 hover:bg-blue-50 transition-colors ${
                      selectedValues.includes(opt.value) ? 'bg-blue-50' : ''
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelect(opt.value);
                    }}
                  >
                    {config.multiple && (
                      <input
                        type="checkbox"
                        checked={selectedValues.includes(opt.value)}
                        onChange={() => {}}
                        className="w-4 h-4 text-blue-600 rounded"
                      />
                    )}
                    <span className="text-sm flex-1">{opt.label}</span>
                    {!config.multiple && selectedValues.includes(opt.value) && (
                      <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// 日期范围
function DateRangeRenderer({ component }: { component: DesignerComponent }) {
  const config = component.config as DateRangeConfig;
  const isPreview = useDesignerStore((s) => s.isPreview);
  const setGlobalFilter = useDesignerStore((s) => s.setGlobalFilter);
  
  // 辅助函数：将 hex 颜色转换为 rgba
  const hexToRgba = (hex: string, opacity: number): string => {
    if (hex === 'transparent' || !hex) return 'transparent';
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  };
  
  // localStorage key
  const storageKey = `dateRange_${component.id}`;
  
  // 初始化日期：如果配置中启用了动态时间，则始终使用动态时间；否则从 localStorage 读取或配置中的默认值
  const initializeDates = () => {
    if (typeof window === 'undefined') {
      return { start: config.startDate || '', end: config.endDate || '', mode: 'static' as const };
    }
    
    // 如果配置中启用了动态时间，则始终使用动态时间（不读取 localStorage）
    if (config.dynamicTime?.enabled && config.dynamicTime?.preset) {
      let range;
      if (config.dynamicTime.preset === 'custom') {
        // 自定义表达式模式
        const start = parseCustomTimeExpression(config.dynamicTime.customStart || '今天');
        const end = parseCustomTimeExpression(config.dynamicTime.customEnd || '今天');
        range = { start, end };
      } else {
        range = calculateDynamicTimeRange(config.dynamicTime.preset);
      }
      return {
        start: formatDate(range.start, 'YYYY-MM-DD'),
        end: formatDate(range.end, 'YYYY-MM-DD'),
        mode: 'dynamic' as const,
        preset: config.dynamicTime.preset,
      };
    }
    
    // 未启用动态时间时，从 localStorage 读取
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.mode === 'static') {
          // 静态模式：使用存储的具体日期
          return {
            start: parsed.start || config.startDate || '',
            end: parsed.end || config.endDate || '',
            mode: 'static' as const,
          };
        }
      } catch (e) {
        // ignore
      }
    }
    
    // 默认使用配置中的值
    return {
      start: config.startDate || '',
      end: config.endDate || '',
      mode: 'static' as const,
    };
  };
  
  const initialDates = initializeDates();
  const [startDate, setStartDate] = useState(initialDates.start);
  const [endDate, setEndDate] = useState(initialDates.end);
  const [mode, setMode] = useState<'static' | 'dynamic'>(initialDates.mode);
  
  // 保存到 localStorage
  const saveToStorage = (newMode: 'static' | 'dynamic', start: string, end: string, preset?: string) => {
    if (typeof window === 'undefined') return;
    const data = newMode === 'dynamic' 
      ? { mode: 'dynamic', preset } 
      : { mode: 'static', start, end };
    localStorage.setItem(storageKey, JSON.stringify(data));
  };
  
  // 处理手动日期变更
  const handleStartDateChange = (value: string) => {
    setStartDate(value);
    setMode('static');
  };
  
  const handleEndDateChange = (value: string) => {
    setEndDate(value);
    setMode('static');
  };
  
  // 监听日期变化，自动保存到 localStorage
  useEffect(() => {
    if (mode === 'static') {
      saveToStorage('static', startDate, endDate);
    }
  }, [startDate, endDate, mode]);
  
  // 使用 useEffect 来同步状态变化并触发筛选
  useEffect(() => {
    if (config.linkedComponents && config.linkedComponents.length > 0 && config.fieldConfig?.dateField) {
      setGlobalFilter(component.id, {
        field: config.fieldConfig.dateField,
        startDate: startDate,
        endDate: endDate,
        linkedComponents: config.linkedComponents,
      });
    }
  }, [startDate, endDate, config.linkedComponents, config.fieldConfig?.dateField, component.id, setGlobalFilter]);

  // 容器样式
  const containerStyle: React.CSSProperties = {
    padding: config.paddingIndependent
      ? `${config.paddingTop || 0}px ${config.paddingRight || 0}px ${config.paddingBottom || 0}px ${config.paddingLeft || 0}px`
      : `${config.padding || 0}px`,
    backgroundColor: hexToRgba(config.backgroundColor || '#ffffff', config.backgroundOpacity ?? 1),
    borderColor: config.borderColor || '#d1d5db',
    borderWidth: `${config.borderWidth || 0}px`,
    borderStyle: (config.borderWidth || 0) > 0 ? 'solid' : 'none',
    borderRadius: getBorderRadiusValue(component.chartStyle?.borderRadius, config.borderRadius ?? 4),
    minWidth: config.minWidth ? `${config.minWidth}px` : undefined,
    minHeight: config.minHeight ? `${config.minHeight}px` : undefined,
  };

  // 输入框样式
  const inputStyle: React.CSSProperties = {
    backgroundColor: hexToRgba(config.inputBackgroundColor || '#ffffff', config.inputBackgroundOpacity ?? 1),
    borderColor: config.inputBorderColor || '#d1d5db',
    borderWidth: `${config.inputBorderWidth || 1}px`,
    borderStyle: 'solid',
    borderRadius: `${config.inputBorderRadius || 4}px`,
    padding: config.inputPaddingIndependent
      ? `${config.inputPaddingTop || 8}px ${config.inputPaddingRight || 8}px ${config.inputPaddingBottom || 8}px ${config.inputPaddingLeft || 8}px`
      : `${config.inputPadding || 8}px`,
    fontSize: `${config.contentFontSize || 14}px`,
    fontFamily: config.contentFontFamily || 'inherit',
    color: hexToRgba(config.contentColor || '#111827', config.contentOpacity ?? 1),
    fontWeight: config.contentBold ? 'bold' : 'normal',
    width: config.inputWidth ? `${config.inputWidth}px` : undefined,
    height: config.inputHeight ? `${config.inputHeight}px` : undefined,
    minWidth: config.inputWidth ? `${config.inputWidth}px` : undefined,
    minHeight: config.inputHeight ? `${config.inputHeight}px` : undefined,
    maxWidth: config.inputWidth ? `${config.inputWidth}px` : undefined,
    maxHeight: config.inputHeight ? `${config.inputHeight}px` : undefined,
    lineHeight: '1.5',
  };

  // 标签样式
  const labelStyle: React.CSSProperties = {
    fontSize: `${config.labelFontSize || 14}px`,
    fontFamily: config.labelFontFamily || 'inherit',
    color: hexToRgba(config.labelColor || '#4b5563', config.labelOpacity ?? 1),
    fontWeight: config.labelBold ? 'bold' : 'normal',
  };
  
  return (
    <div className="flex items-center gap-2" style={containerStyle}>
      {config.label && (
        <span style={labelStyle}>{config.label}</span>
      )}
      <input 
        type="date"
        style={inputStyle}
        className="focus:outline-none focus:ring-2 focus:ring-blue-500"
        value={startDate}
        onChange={(e) => handleStartDateChange(e.target.value)}
      />
      <span style={labelStyle}>至</span>
      <input 
        type="date"
        style={inputStyle}
        className="focus:outline-none focus:ring-2 focus:ring-blue-500"
        value={endDate}
        onChange={(e) => handleEndDateChange(e.target.value)}
      />
    </div>
  );
}

// 级联选择
function CascaderRenderer({ config }: { config: CascaderConfig }) {
  return (
    <div className="w-full h-full flex items-center px-2">
      {config.label && (
        <span className="text-sm text-gray-600 mr-2">{config.label}</span>
      )}
      <select className="flex-1 px-3 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
        {config.placeholder && (
          <option value="" disabled>{config.placeholder}</option>
        )}
        {config.options.map((opt, index) => (
          <optgroup key={index} label={opt.label}>
            {opt.children?.map((child, childIndex) => (
              <option key={childIndex} value={child.value}>{child.label}</option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}

// 开关
function SwitchRenderer({ config }: { config: SwitchConfig }) {
  const [checked, setChecked] = useState(config.defaultValue);

  return (
    <div className="w-full h-full flex items-center gap-2 px-2">
      {config.label && (
        <span className="text-sm text-gray-600">{config.label}</span>
      )}
      <button
        type="button"
        onClick={() => setChecked(!checked)}
        className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
        style={{ backgroundColor: checked ? config.activeColor : config.inactiveColor }}
      >
        <span
          className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
          style={{ transform: checked ? 'translateX(22px)' : 'translateX(4px)' }}
        />
      </button>
      <span className="text-sm text-gray-600">
        {checked ? config.activeText : config.inactiveText}
      </span>
    </div>
  );
}

// 滑块
function SliderRenderer({ config }: { config: SliderConfig }) {
  const [value, setValue] = useState(config.defaultValue);

  return (
    <div className="w-full h-full flex items-center gap-3 px-2">
      {config.label && (
        <span className="text-sm text-gray-600 min-w-[60px]">{config.label}</span>
      )}
      <input
        type="range"
        min={config.min}
        max={config.max}
        step={config.step}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        className="flex-1 h-2 rounded-full appearance-none cursor-pointer"
        style={{
          background: `linear-gradient(to right, ${config.color} 0%, ${config.color} ${((value - config.min) / (config.max - config.min)) * 100}%, #e5e7eb ${((value - config.min) / (config.max - config.min)) * 100}%, #e5e7eb 100%)`
        }}
      />
      {config.showValue && (
        <span className="text-sm text-gray-600 min-w-[40px] text-right">{value}</span>
      )}
    </div>
  );
}

// 排行榜
function RankingRenderer({ component }: { component: DesignerComponent }) {
  const config = component.config as RankingConfig;
  const isPreview = useDesignerStore((s) => s.isPreview);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [displayData, setDisplayData] = useState<any[]>([]);

  // Get data source config if available
  const dataSource = (config as any).dataSource;
  const { data: fetchedData, loading, error } = useDataSource(dataSource, isPreview);

  // Use fetched data if available
  const tableData = fetchedData || [];

  // 获取并处理数据
  useEffect(() => {
    if (!config.nameField || !config.valueField) {
      setDisplayData([]);
      return;
    }

    if (!tableData || tableData.length === 0) {
      setDisplayData([]);
      return;
    }

    // 提取数据
    let items = tableData.map((row: any, index: number) => ({
      rank: index + 1,
      name: String(row[config.nameField!] || ''),
      value: Number(row[config.valueField!] || 0),
      image: config.imageField ? String(row[config.imageField] || '') : undefined,
    }));

    // 排序
    items.sort((a, b) => {
      const diff = config.sortOrder === 'asc' ? a.value - b.value : b.value - a.value;
      return diff;
    });

    // 限制显示数量
    if (config.displayCount && config.displayCount > 0) {
      items = items.slice(0, config.displayCount);
    }

    // 重新计算排名
    items = items.map((item, index) => ({ ...item, rank: index + 1 }));

    setDisplayData(items);
  }, [config.nameField, config.valueField, config.imageField, config.sortOrder, config.displayCount, tableData]);

  // 自动滚动
  useEffect(() => {
    if (!config.autoScroll || !scrollContainerRef.current || displayData.length === 0) {
      return;
    }

    const container = scrollContainerRef.current;
    const speed = config.scrollSpeed || 30;
    let animationFrame: number;
    let lastTime = 0;
    let scrollTop = 0;

    const animate = (currentTime: number) => {
      if (lastTime === 0) {
        lastTime = currentTime;
      }

      const deltaTime = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      scrollTop += speed * deltaTime;

      if (scrollTop >= container.scrollHeight - container.clientHeight) {
        scrollTop = 0;
      }

      container.scrollTop = scrollTop;
      animationFrame = requestAnimationFrame(animate);
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [config.autoScroll, config.scrollSpeed, displayData]);

  // 辅助函数
  const hexToRgba = (hex: string, opacity: number): string => {
    if (hex === 'transparent' || !hex) return 'transparent';
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  };

  const getRankColor = (rank: number): string => {
    const topCount = config.rankStyle?.topCount || 3;
    const topColors = config.rankStyle?.topColors || ['#ef4444', '#f97316', '#eab308'];
    
    if (rank <= topCount && rank <= topColors.length) {
      return topColors[rank - 1];
    }
    return config.rankStyle?.color || '#6b7280';
  };

  const formatValue = (value: number): string => {
    const decimals = config.valueStyle?.decimals ?? 0;
    const prefix = config.valueStyle?.prefix || '';
    const suffix = config.valueStyle?.suffix || '';
    
    const formatted = value.toFixed(decimals);
    return `${prefix}${formatted}${suffix}`;
  };

  const getProgressWidth = (value: number): number => {
    if (displayData.length === 0) return 0;
    const maxValue = Math.max(...displayData.map(item => item.value));
    return maxValue > 0 ? (value / maxValue) * 100 : 0;
  };

  const containerStyle: React.CSSProperties = {
    backgroundColor: hexToRgba(config.containerStyle?.backgroundColor || '#ffffff', config.containerStyle?.backgroundOpacity ?? 1),
    borderRadius: `${config.containerStyle?.borderRadius || 8}px`,
    padding: `${config.containerStyle?.padding || 12}px`,
    borderWidth: `${config.containerStyle?.borderWidth || 0}px`,
    borderColor: hexToRgba(config.containerStyle?.borderColor || '#e5e7eb', config.containerStyle?.borderOpacity ?? 1),
    borderStyle: (config.containerStyle?.borderWidth || 0) > 0 ? 'solid' : 'none',
    height: '100%',
    overflow: 'hidden',
  };

  const scrollContainerStyle: React.CSSProperties = {
    height: '100%',
    overflowY: config.autoScroll ? 'hidden' : 'auto',
  };

  return (
    <div style={containerStyle}>
      <div ref={scrollContainerRef} style={scrollContainerStyle}>
        {displayData.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400 text-sm">
            暂无数据
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: `${config.rowStyle?.gap || 4}px` }}>
            {displayData.map((item) => (
              <div
                key={item.rank}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  height: `${config.rowStyle?.height || 48}px`,
                  padding: `${config.rowStyle?.padding || 8}px`,
                  backgroundColor: hexToRgba(config.rowStyle?.backgroundColor || '#ffffff', config.rowStyle?.backgroundOpacity ?? 1),
                  borderBottom: config.rowStyle?.borderBottom !== false
                    ? `1px solid ${hexToRgba(config.rowStyle?.borderBottomColor || '#f3f4f6', config.rowStyle?.borderBottomOpacity ?? 1)}`
                    : 'none',
                  gap: '12px',
                }}
              >
                {config.showRank !== false && (
                  <div
                    style={{
                      width: `${config.rankStyle?.width || 40}px`,
                      fontSize: `${config.rankStyle?.fontSize || 14}px`,
                      color: getRankColor(item.rank),
                      opacity: config.rankStyle?.opacity ?? 1,
                      fontWeight: config.rankStyle?.fontWeight || 600,
                      textAlign: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {config.rankPrefix || ''}{item.rank}
                  </div>
                )}

                {config.imageStyle?.show !== false && item.image && (
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{
                      width: `${config.imageStyle?.width || 40}px`,
                      height: `${config.imageStyle?.height || 40}px`,
                      borderRadius: `${config.imageStyle?.borderRadius || 4}px`,
                      borderWidth: `${config.imageStyle?.borderWidth || 0}px`,
                      borderColor: config.imageStyle?.borderColor || '#e5e7eb',
                      borderStyle: (config.imageStyle?.borderWidth || 0) > 0 ? 'solid' : 'none',
                      objectFit: 'cover',
                      flexShrink: 0,
                    }}
                  />
                )}

                <div
                  style={{
                    fontSize: `${config.nameStyle?.fontSize || 14}px`,
                    color: hexToRgba(config.nameStyle?.color || '#111827', config.nameStyle?.opacity ?? 1),
                    fontWeight: config.nameStyle?.fontWeight || 400,
                    maxWidth: `${config.nameStyle?.maxWidth || 200}px`,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    flex: 1,
                    minWidth: 0,
                  }}
                >
                  {item.name}
                </div>

                {config.progressBarStyle?.show !== false && (
                  <div
                    style={{
                      width: `${config.progressBarStyle?.width || 100}px`,
                      height: `${config.progressBarStyle?.height || 6}px`,
                      backgroundColor: hexToRgba(config.progressBarStyle?.backgroundColor || '#e5e7eb', config.progressBarStyle?.backgroundOpacity ?? 1),
                      borderRadius: `${config.progressBarStyle?.borderRadius || 3}px`,
                      overflow: 'hidden',
                      marginLeft: `${config.progressBarStyle?.marginLeft || 0}px`,
                      marginRight: `${config.progressBarStyle?.marginRight || 0}px`,
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        width: `${getProgressWidth(item.value)}%`,
                        height: '100%',
                        background: config.progressBarStyle?.gradient
                          ? `linear-gradient(to right, ${(config.progressBarStyle?.gradientColors || ['#3b82f6', '#8b5cf6']).join(', ')})`
                          : hexToRgba(config.progressBarStyle?.barColor || '#3b82f6', config.progressBarStyle?.barOpacity ?? 1),
                        borderRadius: `${config.progressBarStyle?.borderRadius || 3}px`,
                        transition: 'width 0.3s ease',
                      }}
                    />
                  </div>
                )}

                <div
                  style={{
                    fontSize: `${config.valueStyle?.fontSize || 14}px`,
                    color: hexToRgba(config.valueStyle?.color || '#111827', config.valueStyle?.opacity ?? 1),
                    fontWeight: config.valueStyle?.fontWeight || 600,
                    textAlign: (config.valueStyle?.align || 'right') as any,
                    minWidth: '60px',
                    flexShrink: 0,
                  }}
                >
                  {formatValue(item.value)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
