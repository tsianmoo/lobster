'use client';

import { useDesignerStore } from '@/store/designer-store';
import type { ComponentType } from '@/types/designer';
import {
  BarChart3,
  LineChart,
  Radar,
  AreaChart,
  Table2,
  Search,
  ChevronDown,
  Type,
  Calendar,
  MousePointerClick,
  PanelsTopLeft,
  Image as ImageIcon,
  Activity,
  PieChart,
  ListOrdered,
  Hash,
  Percent,
  Scroll,
  LayoutGrid,
  Frame,
  Minus,
  Star,
  Heading,
  Filter,
  CalendarRange,
  GitBranch,
  ToggleLeft,
  SlidersHorizontal,
  Box,
} from 'lucide-react';

interface ComponentItem {
  type: ComponentType;
  label: string;
  icon: React.ReactNode;
  category: 'chart' | 'data-display' | 'decoration' | 'interaction' | 'ui';
}

const CHART_COMPONENTS: ComponentItem[] = [
  { type: 'bar-chart', label: '柱状图', icon: <BarChart3 size={20} />, category: 'chart' },
  { type: 'line-chart', label: '折线图', icon: <LineChart size={20} />, category: 'chart' },
  { type: 'radar-chart', label: '雷达图', icon: <Radar size={20} />, category: 'chart' },
  { type: 'area-chart', label: '面积图', icon: <AreaChart size={20} />, category: 'chart' },
  { type: 'gauge-chart', label: '仪表盘', icon: <Activity size={20} />, category: 'chart' },
  { type: 'donut-chart', label: '环形图', icon: <PieChart size={20} />, category: 'chart' },
  { type: 'pie-chart', label: '饼图', icon: <PieChart size={20} />, category: 'chart' },
  { type: 'stacked-bar-chart', label: '堆叠柱状图', icon: <BarChart3 size={20} />, category: 'chart' },
  { type: 'rose-chart', label: '玫瑰图', icon: <PieChart size={20} />, category: 'chart' },
  { type: 'table', label: '表格', icon: <Table2 size={20} />, category: 'chart' },
  { type: 'image', label: '图片', icon: <ImageIcon size={20} />, category: 'chart' },
];

const DATA_DISPLAY_COMPONENTS: ComponentItem[] = [
  { type: 'number-card', label: '数字翻牌器', icon: <Hash size={20} />, category: 'data-display' },
  { type: 'progress', label: '进度条', icon: <Percent size={20} />, category: 'data-display' },
  { type: 'scroll-list', label: '滚动列表', icon: <Scroll size={20} />, category: 'data-display' },
  { type: 'metric-group', label: '指标组', icon: <LayoutGrid size={20} />, category: 'data-display' },
  { type: 'ranking', label: '排行榜', icon: <ListOrdered size={20} />, category: 'data-display' },
];

const DECORATION_COMPONENTS: ComponentItem[] = [
  { type: 'border-decoration', label: '边框装饰', icon: <Frame size={20} />, category: 'decoration' },
  { type: 'divider', label: '分割线', icon: <Minus size={20} />, category: 'decoration' },
  { type: 'icon', label: '图标', icon: <Star size={20} />, category: 'decoration' },
  { type: 'title-bar', label: '标题栏', icon: <Heading size={20} />, category: 'decoration' },
];

const INTERACTION_COMPONENTS: ComponentItem[] = [
  { type: 'filter', label: '筛选器', icon: <Filter size={20} />, category: 'interaction' },
  { type: 'date-range', label: '日期范围', icon: <CalendarRange size={20} />, category: 'interaction' },
  { type: 'cascader', label: '级联选择', icon: <GitBranch size={20} />, category: 'interaction' },
  { type: 'switch', label: '开关', icon: <ToggleLeft size={20} />, category: 'interaction' },
  { type: 'slider', label: '滑块', icon: <SlidersHorizontal size={20} />, category: 'interaction' },
];

const UI_COMPONENTS: ComponentItem[] = [
  { type: 'search', label: '搜索框', icon: <Search size={20} />, category: 'ui' },
  { type: 'select', label: '下拉框', icon: <ChevronDown size={20} />, category: 'ui' },
  { type: 'text', label: '文本', icon: <Type size={20} />, category: 'ui' },
  { type: 'date', label: '日期', icon: <Calendar size={20} />, category: 'ui' },
  { type: 'button', label: '按钮', icon: <MousePointerClick size={20} />, category: 'ui' },
  { type: 'tabs', label: '标签页', icon: <PanelsTopLeft size={20} />, category: 'ui' },
  { type: 'container', label: '容器', icon: <Box size={20} />, category: 'ui' },
];

export function ComponentPanel() {
  const addComponent = useDesignerStore((s) => s.addComponent);

  const handleAddComponent = (type: ComponentType) => {
    addComponent(type);
  };

  return (
    <div
      className="w-full h-full border-r flex flex-col overflow-hidden"
      style={{ background: '#ffffff', borderColor: '#e5e7eb' }}
    >
      <div className="panel-section !pb-2">
        <div className="panel-section-title">组件库</div>
      </div>

      <div className="flex-1 overflow-y-auto designer-scrollbar px-3 pb-3">
        {/* Charts Section */}
        <div className="mb-4">
          <div className="text-xs font-medium text-gray-500 mb-2 px-1">图表组件</div>
          <div className="grid grid-cols-2 gap-2">
            {CHART_COMPONENTS.map((item) => (
              <button
                key={item.type}
                onClick={() => handleAddComponent(item.type)}
                className="comp-lib-item"
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Data Display Section */}
        <div className="mb-4">
          <div className="text-xs font-medium text-gray-500 mb-2 px-1">数据展示</div>
          <div className="grid grid-cols-2 gap-2">
            {DATA_DISPLAY_COMPONENTS.map((item) => (
              <button
                key={item.type}
                onClick={() => handleAddComponent(item.type)}
                className="comp-lib-item"
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Decoration Section */}
        <div className="mb-4">
          <div className="text-xs font-medium text-gray-500 mb-2 px-1">装饰组件</div>
          <div className="grid grid-cols-2 gap-2">
            {DECORATION_COMPONENTS.map((item) => (
              <button
                key={item.type}
                onClick={() => handleAddComponent(item.type)}
                className="comp-lib-item"
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Interaction Section */}
        <div className="mb-4">
          <div className="text-xs font-medium text-gray-500 mb-2 px-1">交互组件</div>
          <div className="grid grid-cols-2 gap-2">
            {INTERACTION_COMPONENTS.map((item) => (
              <button
                key={item.type}
                onClick={() => handleAddComponent(item.type)}
                className="comp-lib-item"
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* UI Section */}
        <div>
          <div className="text-xs font-medium text-gray-500 mb-2 px-1">基础组件</div>
          <div className="grid grid-cols-2 gap-2">
            {UI_COMPONENTS.map((item) => (
              <button
                key={item.type}
                onClick={() => handleAddComponent(item.type)}
                className="comp-lib-item"
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
