'use client';

import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  RadarChart as RechartsRadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Customized,
  Sector,
} from 'recharts';
import type { DesignerComponent, BarChartConfig, LineChartConfig, RadarChartConfig, AreaChartConfig, GaugeChartConfig, DonutChartConfig, PieChartConfig, StackedBarChartConfig, RoseChartConfig, GridConfig, DimensionItem, MeasureItem, FieldFilter, MeasureAggregation, DataSourceConfig } from '@/types/designer';
import { useDataSource } from '@/hooks/useDataSource';
import { useDesignerStore } from '@/store/designer-store';

// 自定义旋转文本组件,用于坐标轴文本旋转显示
function CustomRotatedTick({ x, y, payload, fontSize, fill, fontFamily, fontWeight, angle }: any) {
  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={0}
        y={0}
        dy={4}
        textAnchor={angle > 0 ? 'start' : angle < 0 ? 'end' : 'middle'}
        fontSize={fontSize}
        fill={fill}
        fontFamily={fontFamily}
        fontWeight={fontWeight}
        transform={`rotate(${angle})`}
      >
        {payload.value}
      </text>
    </g>
  );
}

interface ChartRendererProps {
  component: DesignerComponent;
}

function getGridProps(grid: GridConfig) {
  // 确定横向和纵向网格线的显示状态(默认都显示)
  const showHorizontal = grid.showHorizontal !== undefined ? grid.showHorizontal : (grid.show !== false);
  const showVertical = grid.showVertical !== undefined ? grid.showVertical : (grid.show !== false);

  // 如果都不显示,返回 null
  if (!showHorizontal && !showVertical) return null;

  // 统一配置:颜色、粗细、样式、透明度
  const color = grid.color || '#e5e7eb';
  const lineWidth = grid.lineWidth ?? 1;
  const lineStyle = grid.lineStyle || 'solid';
  const opacity = grid.opacity ?? 1;
  const dasharray = lineStyle === 'dashed' ? '6 4' : lineStyle === 'dotted' ? '2 3' : undefined;

  return {
    showHorizontal,
    showVertical,
    stroke: color,
    strokeWidth: lineWidth,
    strokeDasharray: dasharray,
    strokeOpacity: opacity,
  };
}

// 解析日期字符串,支持多种格式:YYYYMMDD, YYYY-MM-DD, YYYY/MM/DD 等
function parseDate(value: any): Date | null {
  if (value == null) return null;
  const str = String(value).trim();
  if (!str) return null;

  // 处理 YYYYMMDD 格式 (如 "20260622")
  if (/^\d{8}$/.test(str)) {
    const year = parseInt(str.slice(0, 4));
    const month = parseInt(str.slice(4, 6)) - 1;
    const day = parseInt(str.slice(6, 8));
    const date = new Date(year, month, day);
    if (!isNaN(date.getTime())) return date;
  }

  // 处理其他标准格式
  const date = new Date(str);
  if (!isNaN(date.getTime())) return date;

  return null;
}

// 将日期标准化到日级别的数值,用于精确的日期比较
export function dateToDayNumber(d: Date): number {
  return d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();
}

// 根据维度和度量聚合数据
export function aggregateByDimensionsAndMeasures(
  data: any[],
  dimensions: DimensionItem[],
  measures: MeasureItem[],
  limit?: number
): any[] {
  if (!data || data.length === 0) return data;
  if (dimensions.length === 0 && measures.length === 0) return data;

  // 先应用字段级过滤
  let filteredData = [...data];

  // 应用维度过滤
  dimensions.forEach(dim => {
    if (dim.filter) {
      filteredData = applyFieldFilter(filteredData, dim.filter);
    }
  });

  // 应用度量过滤
  measures.forEach(mea => {
    if (mea.filter) {
      filteredData = applyFieldFilter(filteredData, mea.filter);
    }
  });

  // 如果没有维度,直接返回聚合后的度量值
  if (dimensions.length === 0) {
    const result: any = {};
    measures.forEach(mea => {
      const key = mea.alias || mea.field;
      result[key] = aggregateValues(filteredData, mea.field, mea.aggregation);
    });
    return [result];
  }

  // 按维度分组聚合
  const grouped = new Map<string, any[]>();

  filteredData.forEach(row => {
    // 构建维度键
    const dimKey = dimensions.map(dim => String(row[dim.field] ?? '')).join('|||');
    if (!grouped.has(dimKey)) {
      grouped.set(dimKey, []);
    }
    grouped.get(dimKey)!.push(row);
  });

  // 聚合每组数据
  let result = Array.from(grouped.values()).map(rows => {
    const aggregated: any = {};

    // 添加维度值
    dimensions.forEach(dim => {
      const key = dim.alias || dim.field;
      // 对于计数/去重,使用原字段名作为键
      if (dim.aggregation === 'count') {
        aggregated[`${dim.field}_count`] = rows.length;
      } else if (dim.aggregation === 'distinctCount') {
        const uniqueValues = new Set(rows.map(r => r[dim.field]));
        aggregated[`${dim.field}_distinct`] = uniqueValues.size;
      } else {
        aggregated[key] = rows[0][dim.field];
      }
    });

    // 添加度量值
    measures.forEach(mea => {
      const key = mea.alias || mea.field;
      aggregated[key] = aggregateValues(rows, mea.field, mea.aggregation);
    });

    return aggregated;
  });

  // 排序
  dimensions.forEach(dim => {
    if (dim.sortOrder) {
      const key = dim.alias || dim.field;
      result = result.sort((a, b) => {
        const va = a[key];
        const vb = b[key];
        const cmp = typeof va === 'number' ? va - vb : String(va).localeCompare(String(vb));
        return dim.sortOrder === 'asc' ? cmp : -cmp;
      });
    }
  });

  // 限制行数
  if (limit && limit > 0) {
    result = result.slice(0, limit);
  }

  return result;
}

// 应用字段级过滤
function applyFieldFilter(data: any[], filter: FieldFilter): any[] {
  const { field, operator, value } = filter;

  return data.filter(row => {
    const rowValue = row[field];
    const filterValue = value;

    switch (operator) {
      case 'eq':
        return String(rowValue) === String(filterValue);
      case 'neq':
        return String(rowValue) !== String(filterValue);
      case 'gt':
        return Number(rowValue) > Number(filterValue);
      case 'gte':
        return Number(rowValue) >= Number(filterValue);
      case 'lt':
        return Number(rowValue) < Number(filterValue);
      case 'lte':
        return Number(rowValue) <= Number(filterValue);
      case 'contains':
        return String(rowValue).includes(String(filterValue));
      case 'startsWith':
        return String(rowValue).startsWith(String(filterValue));
      case 'endsWith':
        return String(rowValue).endsWith(String(filterValue));
      case 'in':
        if (Array.isArray(filterValue)) {
          return filterValue.includes(rowValue);
        }
        return false;
      default:
        return true;
    }
  });
}

// 聚合值
function aggregateValues(data: any[], field: string, aggregation: MeasureAggregation): number {
  const values = data.map(row => Number(row[field])).filter(v => !isNaN(v));

  if (values.length === 0) return 0;

  switch (aggregation) {
    case 'sum':
      return values.reduce((sum, v) => sum + v, 0);
    case 'avg':
      return values.reduce((sum, v) => sum + v, 0) / values.length;
    case 'max':
      return Math.max(...values);
    case 'min':
      return Math.min(...values);
    case 'count':
      return values.length;
    default:
      return values.reduce((sum, v) => sum + v, 0);
  }
}

// Apply global filters to data
export function applyFilters(data: any[], globalFilters: Record<string, any>, componentId: string): any[] {
  if (!data || data.length === 0) return data;

  let filteredData = [...data];

  Object.values(globalFilters).forEach((filter: any) => {
    if (!filter) return;

    // 如果没有配置关联组件,让所有图表都响应筛选;否则只让关联的图表响应
    const hasLinkedComponents = filter.linkedComponents && filter.linkedComponents.length > 0;
    if (hasLinkedComponents && !filter.linkedComponents.includes(componentId)) return;

    const { field, value, startDate, endDate } = filter;

    if (!field) return;

    // Filter by single value or multiple values (from Filter component)
    if (value !== undefined && value !== null && value !== '') {
      if (Array.isArray(value)) {
        // 多选模式:value 是数组,匹配数组中的任意值
        if (value.length > 0) {
          const strValues = value.map(v => String(v));
          filteredData = filteredData.filter(row => {
            const rowValue = String(row[field]);
            return strValues.includes(rowValue);
          });
        }
        // 空数组不过滤,保留所有数据
      } else {
        // 单选模式:value 是单值
        filteredData = filteredData.filter(row => {
          const rowValue = String(row[field]);
          return rowValue === String(value);
        });
      }
    }

    // Filter by date range (from DateRange component)
    if (startDate || endDate) {
      // 将日期字符串解析为本地时间,避免时区问题
      const parseDateStr = (dateStr: string): Date | null => {
        if (!dateStr) return null;
        // 处理 YYYY-MM-DD 格式(从 input type="date" 获取)
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
          const [year, month, day] = dateStr.split('-').map(Number);
          return new Date(year, month - 1, day); // 本地时间 00:00:00
        }
        // 处理 YYYYMMDD 格式
        if (/^\d{8}$/.test(dateStr)) {
          const year = parseInt(dateStr.slice(0, 4));
          const month = parseInt(dateStr.slice(4, 6)) - 1;
          const day = parseInt(dateStr.slice(6, 8));
          return new Date(year, month, day);
        }
        const d = new Date(dateStr);
        return isNaN(d.getTime()) ? null : d;
      };

      const start = startDate ? parseDateStr(startDate) : null;
      const end = endDate ? parseDateStr(endDate) : null;

      // 使用日级别数值比较,避免时间部分的影响
      const startDay = start ? dateToDayNumber(start) : null;
      const endDay = end ? dateToDayNumber(end) : null;

      filteredData = filteredData.filter(row => {
        const rowDate = parseDate(row[field]);
        if (!rowDate) return true; // Keep rows without valid dates

        const rowDay = dateToDayNumber(rowDate);

        if (startDay !== null && rowDay < startDay) return false;
        if (endDay !== null && rowDay > endDay) return false;

        return true;
      });
    }
  });

  return filteredData;
}

// 图例配置辅助函数
function getLegendProps(legendConfig: any, dataKeys: string[]) {
  if (!legendConfig?.show) return null;

  const position = legendConfig.position || 'bottom';

  // 映射位置到 Recharts 的 verticalAlign 和 align
  let verticalAlign: 'top' | 'bottom' | 'middle' = 'middle';
  let horizontalAlign: 'left' | 'right' | 'center' = 'center';
  let layout: 'horizontal' | 'vertical' = 'horizontal';

  // 顶部位置
  if (position === 'topLeft') {
    verticalAlign = 'top';
    horizontalAlign = 'left';
    layout = 'horizontal';
  } else if (position === 'top') {
    verticalAlign = 'top';
    horizontalAlign = 'center';
    layout = 'horizontal';
  } else if (position === 'topRight') {
    verticalAlign = 'top';
    horizontalAlign = 'right';
    layout = 'horizontal';
  }
  // 底部位置
  else if (position === 'bottomLeft') {
    verticalAlign = 'bottom';
    horizontalAlign = 'left';
    layout = 'horizontal';
  } else if (position === 'bottom') {
    verticalAlign = 'bottom';
    horizontalAlign = 'center';
    layout = 'horizontal';
  } else if (position === 'bottomRight') {
    verticalAlign = 'bottom';
    horizontalAlign = 'right';
    layout = 'horizontal';
  }
  // 左侧位置
  else if (position === 'leftTop') {
    verticalAlign = 'top';
    horizontalAlign = 'left';
    layout = 'vertical';
  } else if (position === 'left') {
    verticalAlign = 'middle';
    horizontalAlign = 'left';
    layout = 'vertical';
  } else if (position === 'leftBottom') {
    verticalAlign = 'bottom';
    horizontalAlign = 'left';
    layout = 'vertical';
  }
  // 右侧位置
  else if (position === 'rightTop') {
    verticalAlign = 'top';
    horizontalAlign = 'right';
    layout = 'vertical';
  } else if (position === 'right') {
    verticalAlign = 'middle';
    horizontalAlign = 'right';
    layout = 'vertical';
  } else if (position === 'rightBottom') {
    verticalAlign = 'bottom';
    horizontalAlign = 'right';
    layout = 'vertical';
  }

  // 自定义图例名称映射
  const customNames = legendConfig.customNames || {};

  // 根据图例位置设置 wrapperStyle
  const wrapperStyle: any = {
    fontSize: `${legendConfig.fontSize || 12}px`,
    color: legendConfig.color || '#6b7280',
    paddingLeft: `${legendConfig.offsetX || 0}px`,
    paddingTop: `${legendConfig.offsetY || 0}px`,
  };

  // 顶部和底部位置:水平布局,允许换行
  if (position === 'top' || position === 'topLeft' || position === 'topRight' ||
      position === 'bottom' || position === 'bottomLeft' || position === 'bottomRight') {
    wrapperStyle.display = 'flex';
    wrapperStyle.flexWrap = 'wrap';
    wrapperStyle.justifyContent = position.endsWith('Left') ? 'flex-start' :
                                   position.endsWith('Right') ? 'flex-end' : 'center';
  }
  // 左侧和右侧位置:垂直布局
  else if (position === 'left' || position === 'leftTop' || position === 'leftBottom' ||
           position === 'right' || position === 'rightTop' || position === 'rightBottom') {
    wrapperStyle.display = 'flex';
    wrapperStyle.flexDirection = 'column';
    wrapperStyle.alignItems = position.endsWith('Top') ? 'flex-start' :
                               position.endsWith('Bottom') ? 'flex-end' : 'center';
  }

  // 应用新样式配置
  if (legendConfig.padding !== undefined) {
    wrapperStyle.padding = `${legendConfig.padding}px`;
  }

  if (legendConfig.backgroundColor) {
    const opacity = legendConfig.backgroundOpacity !== undefined ? legendConfig.backgroundOpacity : 1;
    wrapperStyle.backgroundColor = legendConfig.backgroundColor;
    wrapperStyle.opacity = opacity;
  }

  if (legendConfig.borderColor && legendConfig.borderWidth) {
    const borderOpacity = legendConfig.borderOpacity !== undefined ? legendConfig.borderOpacity : 1;
    wrapperStyle.border = `${legendConfig.borderWidth}px ${legendConfig.borderStyle || 'solid'} ${legendConfig.borderColor}`;
    if (borderOpacity < 1) {
      wrapperStyle.borderColor = `${legendConfig.borderColor}${Math.round(borderOpacity * 255).toString(16).padStart(2, '0')}`;
    }
  }

  if (legendConfig.fontFamily) {
    wrapperStyle.fontFamily = legendConfig.fontFamily;
  }

  if (legendConfig.fontWeight) {
    wrapperStyle.fontWeight = legendConfig.fontWeight;
  }

  if (legendConfig.textOpacity !== undefined && legendConfig.textOpacity < 1) {
    wrapperStyle.color = `${legendConfig.color || '#6b7280'}${Math.round(legendConfig.textOpacity * 255).toString(16).padStart(2, '0')}`;
  }

  // 图例项大小配置
  const iconSize = legendConfig.iconSize || 14;
  const itemWidth = legendConfig.itemWidth;
  const itemHeight = legendConfig.itemHeight;

  return {
    verticalAlign,
    align: horizontalAlign,
    layout,
    wrapperStyle,
    iconSize,
    formatter: (value: string) => customNames[value] || value,
    itemStyle: {
      color: legendConfig.color || '#6b7280',
      width: itemWidth ? `${itemWidth}px` : undefined,
      height: itemHeight ? `${itemHeight}px` : undefined,
      padding: '0 4px',
    },
  };
}

// 根据图例位置和坐标轴旋转角度计算图表 margin
function getChartMargin(legendConfig: any, axisConfig?: any, baseMargin = { top: 10, right: 20, bottom: 10, left: 10 }) {
  if (!legendConfig?.show && !axisConfig) return baseMargin;

  const position = legendConfig?.position || 'bottom';
  const margin = { ...baseMargin };

  // 当图例在左右侧时,增加对应方向的 margin(自适应,给图例留最小空间)
  if (position === 'right' || position === 'rightTop' || position === 'rightBottom') {
    margin.right = 40;
  } else if (position === 'left' || position === 'leftTop' || position === 'leftBottom') {
    margin.left = 40;
  }

  // 根据坐标轴旋转角度调整 margin
  if (axisConfig) {
    // X轴旋转时,底部需要更多空间
    if (axisConfig.xAngle && axisConfig.xAngle !== 0) {
      const absAngle = Math.abs(axisConfig.xAngle);
      // 角度越大,需要的空间越多,最大增加 60px
      const extraBottom = Math.min(60, (absAngle / 90) * 60);
      margin.bottom = Math.max(margin.bottom, 10 + extraBottom);
    }

    // Y轴旋转时,左侧需要更多空间
    if (axisConfig.yAngle && axisConfig.yAngle !== 0) {
      const absAngle = Math.abs(axisConfig.yAngle);
      // 角度越大,需要的空间越多,最大增加 50px
      const extraLeft = Math.min(50, (absAngle / 90) * 50);
      margin.left = Math.max(margin.left, 10 + extraLeft);
    }
  }

  return margin;
}

export function ChartRenderer({ component }: ChartRendererProps) {
  const { type, config, axisConfig } = component;
  const isPreview = useDesignerStore((s) => s.isPreview);
  const globalFilters = useDesignerStore((s) => s.globalFilters);

  // Get data source config if available
  const dataSource = (config as any).dataSource as DataSourceConfig | undefined;
  const { data: fetchedData, loading, error } = useDataSource(dataSource, isPreview);

  // Use fetched data if available, otherwise fall back to config data
  let effectiveData = fetchedData || (config as any).data;

  // Apply global filters
  if (globalFilters && Object.keys(globalFilters).length > 0) {
    effectiveData = applyFilters(effectiveData, globalFilters, component.id);
  }

  // 检查是否使用新的维度+度量结构
  const tableConfig = dataSource?.tableConfig;
  const useNewStructure = tableConfig?.dimensions && tableConfig?.measures;

  // 如果使用新结构,根据维度和度量聚合数据
  if (useNewStructure && effectiveData) {
    effectiveData = aggregateByDimensionsAndMeasures(
      effectiveData,
      tableConfig!.dimensions!,
      tableConfig!.measures!,
      tableConfig?.limit
    );
  }

  // 兼容旧结构:当使用 table data source 时,使用 tableConfig 字段名
  const resolvedXAxisKey = useNewStructure
    ? (tableConfig?.dimensions?.[0]?.field || '')
    : tableConfig?.xAxisField || (config as any).xAxisKey;
  const resolvedDataKeys = useNewStructure
    ? (tableConfig?.measures?.map(m => m.alias || m.field) || [])
    : (tableConfig?.yAxisFields && tableConfig.yAxisFields.length > 0)
      ? tableConfig.yAxisFields
      : (config as any).dataKeys;
  const resolvedSubjectKey = useNewStructure
    ? (tableConfig?.dimensions?.[0]?.field || '')
    : tableConfig?.xAxisField || (config as any).subjectKey;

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

  switch (type) {
    case 'bar-chart':
      return <BarChartRenderer config={config as BarChartConfig} axisConfig={axisConfig} data={effectiveData} overrideXAxisKey={resolvedXAxisKey} overrideDataKeys={resolvedDataKeys} chartStyle={component.chartStyle} />;
    case 'line-chart':
      return <LineChartRenderer config={config as LineChartConfig} axisConfig={axisConfig} data={effectiveData} overrideXAxisKey={resolvedXAxisKey} overrideDataKeys={resolvedDataKeys} chartStyle={component.chartStyle} />;
    case 'radar-chart':
      return <RadarChartRenderer config={config as RadarChartConfig} data={effectiveData} overrideSubjectKey={resolvedSubjectKey} overrideDataKeys={resolvedDataKeys} chartStyle={component.chartStyle} />;
    case 'area-chart':
      return <AreaChartRenderer config={config as AreaChartConfig} axisConfig={axisConfig} data={effectiveData} overrideXAxisKey={resolvedXAxisKey} overrideDataKeys={resolvedDataKeys} chartStyle={component.chartStyle} />;
    case 'gauge-chart':
      return <GaugeChartRenderer config={config as GaugeChartConfig} data={effectiveData} />;
    case 'donut-chart':
      return <DonutChartRenderer config={config as DonutChartConfig} data={effectiveData} overrideNameKey={resolvedXAxisKey} overrideValueKey={resolvedDataKeys?.[0]} chartStyle={component.chartStyle} />;
    case 'pie-chart':
      return <PieChartRenderer config={config as PieChartConfig} data={effectiveData} overrideNameKey={resolvedXAxisKey} overrideValueKey={resolvedDataKeys?.[0]} chartStyle={component.chartStyle} />;
    case 'stacked-bar-chart':
      return <StackedBarChartRenderer config={config as StackedBarChartConfig} axisConfig={axisConfig} data={effectiveData} overrideXAxisKey={resolvedXAxisKey} overrideDataKeys={resolvedDataKeys} chartStyle={component.chartStyle} />;
    case 'rose-chart':
      return <RoseChartRenderer config={config as RoseChartConfig} data={effectiveData} overrideNameKey={resolvedXAxisKey} overrideValueKey={resolvedDataKeys?.[0]} chartStyle={component.chartStyle} />;
    default:
      return null;
  }
}

function BarChartRenderer({ config, axisConfig, data, overrideXAxisKey, overrideDataKeys, chartStyle }: { config: BarChartConfig; axisConfig: DesignerComponent['axisConfig']; data: any[]; overrideXAxisKey?: string; overrideDataKeys?: string[]; chartStyle?: any }) {
  const xAxisKey = overrideXAxisKey || config.xAxisKey;
  const dataKeys = overrideDataKeys || config.dataKeys;
  const gridProps = config.gridConfig ? getGridProps(config.gridConfig) : null;

  // 使用新的图例配置
  const legendProps = chartStyle?.legendConfig ? getLegendProps(chartStyle.legendConfig, dataKeys) : null;
  const showLegend = legendProps !== null;
  const margin = getChartMargin(chartStyle?.legendConfig, axisConfig, { top: 10, right: 20, bottom: 10, left: 10 });

  // 图案填充配置
  const barStyle = config.barStyle || {};
  const barStyles = config.barStyles || [];
  const fillPattern = barStyle.fillPattern || 'none';
  const patternForegroundColor = barStyle.patternForegroundColor || '#ffffff';
  const patternBackgroundColor = barStyle.patternBackgroundColor || 'transparent';
  const patternSize = barStyle.patternSize || 8;
  const patternOpacity = barStyle.patternOpacity ?? 1;
  const patternStrokeWidth = barStyle.patternStrokeWidth ?? 1;

  // 生成 SVG 图案定义
  const renderPatternDefs = () => {
    if (fillPattern === 'none' && !barStyles.some(s => s.fillPattern && s.fillPattern !== 'none')) return null;

    return (
      <defs>
        {dataKeys.map((key, i) => {
          // 优先使用 per-series 样式,否则用全局样式
          const seriesStyle = barStyles[i] || {};
          const sFillPattern = seriesStyle.fillPattern || fillPattern;
          const sPatternForegroundColor = seriesStyle.patternForegroundColor || patternForegroundColor;
          const sPatternBackgroundColor = seriesStyle.patternBackgroundColor || patternBackgroundColor;
          const sPatternBackgroundOpacity = seriesStyle.patternBackgroundOpacity ?? 1;
          const sPatternSize = seriesStyle.patternSize || patternSize;
          const sPatternOpacity = seriesStyle.patternOpacity ?? patternOpacity;
          const sPatternStrokeWidth = seriesStyle.patternStrokeWidth ?? patternStrokeWidth;

          if (sFillPattern === 'none') return null;

          const patternId = `pattern-${i}-${sFillPattern}`;
          const baseColor = config.colors[i % config.colors.length];

          let patternContent = null;

          switch (sFillPattern) {
            case 'diagonal-stripes':
              patternContent = (
                <pattern key={key} id={patternId} patternUnits="userSpaceOnUse" width={sPatternSize} height={sPatternSize}>
                  <rect width={sPatternSize} height={sPatternSize} fill={sPatternBackgroundColor === 'transparent' ? baseColor : sPatternBackgroundColor} fillOpacity={sPatternBackgroundOpacity} />
                  <path d={`M0,${sPatternSize} l${sPatternSize},-${sPatternSize} M-${sPatternSize/4},${sPatternSize/4} l${sPatternSize/2},-${sPatternSize/2} M${sPatternSize*3/4},${sPatternSize*5/4} l${sPatternSize/2},-${sPatternSize/2}`}
                    stroke={sPatternForegroundColor} strokeWidth={sPatternStrokeWidth} opacity={sPatternOpacity} />
                </pattern>
              );
              break;
            case 'cross-stripes':
              patternContent = (
                <pattern key={key} id={patternId} patternUnits="userSpaceOnUse" width={sPatternSize} height={sPatternSize}>
                  <rect width={sPatternSize} height={sPatternSize} fill={sPatternBackgroundColor === 'transparent' ? baseColor : sPatternBackgroundColor} fillOpacity={sPatternBackgroundOpacity} />
                  <path d={`M0,${sPatternSize/2} h${sPatternSize} M${sPatternSize/2},0 v${sPatternSize}`}
                    stroke={sPatternForegroundColor} strokeWidth={sPatternStrokeWidth} opacity={sPatternOpacity} />
                </pattern>
              );
              break;
            case 'dots':
              patternContent = (
                <pattern key={key} id={patternId} patternUnits="userSpaceOnUse" width={sPatternSize} height={sPatternSize}>
                  <rect width={sPatternSize} height={sPatternSize} fill={sPatternBackgroundColor === 'transparent' ? baseColor : sPatternBackgroundColor} fillOpacity={sPatternBackgroundOpacity} />
                  <circle cx={sPatternSize/2} cy={sPatternSize/2} r={sPatternSize/4} fill={sPatternForegroundColor} opacity={sPatternOpacity} />
                </pattern>
              );
              break;
            case 'grid':
              patternContent = (
                <pattern key={key} id={patternId} patternUnits="userSpaceOnUse" width={sPatternSize} height={sPatternSize}>
                  <rect width={sPatternSize} height={sPatternSize} fill={sPatternBackgroundColor === 'transparent' ? baseColor : sPatternBackgroundColor} fillOpacity={sPatternBackgroundOpacity} />
                  <path d={`M${sPatternSize},0 v${sPatternSize} M0,${sPatternSize} h${sPatternSize}`}
                    stroke={sPatternForegroundColor} strokeWidth={sPatternStrokeWidth} opacity={sPatternOpacity} />
                </pattern>
              );
              break;
            case 'zigzag':
              patternContent = (
                <pattern key={key} id={patternId} patternUnits="userSpaceOnUse" width={sPatternSize} height={sPatternSize/2}>
                  <rect width={sPatternSize} height={sPatternSize/2} fill={sPatternBackgroundColor === 'transparent' ? baseColor : sPatternBackgroundColor} fillOpacity={sPatternBackgroundOpacity} />
                  <path d={`M0,${sPatternSize/4} l${sPatternSize/4},-${sPatternSize/4} l${sPatternSize/4},${sPatternSize/4} l${sPatternSize/4},-${sPatternSize/4} l${sPatternSize/4},${sPatternSize/4}`}
                    stroke={sPatternForegroundColor} strokeWidth={sPatternStrokeWidth} fill="none" opacity={sPatternOpacity} />
                </pattern>
              );
              break;
            case 'waves':
              patternContent = (
                <pattern key={key} id={patternId} patternUnits="userSpaceOnUse" width={sPatternSize} height={sPatternSize/2}>
                  <rect width={sPatternSize} height={sPatternSize/2} fill={sPatternBackgroundColor === 'transparent' ? baseColor : sPatternBackgroundColor} fillOpacity={sPatternBackgroundOpacity} />
                  <path d={`M0,${sPatternSize/4} q${sPatternSize/4},-${sPatternSize/4} ${sPatternSize/2},0 t${sPatternSize/2},0`}
                    stroke={sPatternForegroundColor} strokeWidth={sPatternStrokeWidth} fill="none" opacity={sPatternOpacity} />
                </pattern>
              );
              break;
            case 'blocks':
              patternContent = (
                <pattern key={key} id={patternId} patternUnits="userSpaceOnUse" width={sPatternSize} height={sPatternSize}>
                  <rect width={sPatternSize} height={sPatternSize} fill={sPatternBackgroundColor === 'transparent' ? baseColor : sPatternBackgroundColor} fillOpacity={sPatternBackgroundOpacity} />
                  <rect x={sPatternSize*0.15} y={sPatternSize*0.15} width={sPatternSize*0.7} height={sPatternSize*0.7} fill={sPatternForegroundColor} opacity={sPatternOpacity} />
                </pattern>
              );
              break;
            case 'horizontal-stripes':
              patternContent = (
                <pattern key={key} id={patternId} patternUnits="userSpaceOnUse" width={sPatternSize} height={sPatternSize}>
                  <rect width={sPatternSize} height={sPatternSize} fill={sPatternBackgroundColor === 'transparent' ? baseColor : sPatternBackgroundColor} fillOpacity={sPatternBackgroundOpacity} />
                  <rect x="0" y={sPatternSize*0.3} width={sPatternSize} height={sPatternSize*0.4} fill={sPatternForegroundColor} opacity={sPatternOpacity} />
                </pattern>
              );
              break;
          }

          return <React.Fragment key={key}>{patternContent}</React.Fragment>;
        })}
      </defs>
    );
  };

  // 标题栏配置
  const titleBar = config.titleBar;
  const hasTitle = titleBar && titleBar.text;

  const chartContent = (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={margin} barGap={config.barGap} barCategoryGap={config.barGap}>
        {renderPatternDefs()}
        {gridProps && (
          <CartesianGrid
            horizontal={gridProps.showHorizontal}
            vertical={gridProps.showVertical}
            stroke={gridProps.stroke}
            strokeWidth={gridProps.strokeWidth}
            strokeDasharray={gridProps.strokeDasharray}
            strokeOpacity={gridProps.strokeOpacity}
            fill="none"
            style={{ overflow: 'hidden' }}
          />
        )}
        {axisConfig.showXAxis && (
          <XAxis
            dataKey={xAxisKey}
            tick={{ 
              fontSize: axisConfig.xFontSize, 
              fill: axisConfig.xFontColor || '#6b7280',
              fontFamily: axisConfig.xFontFamily || 'Arial',
              fontWeight: axisConfig.xFontWeight || 'normal'
            }}
            angle={axisConfig.xAngle || 0}
            textAnchor={axisConfig.xAngle ? (axisConfig.xAngle > 0 ? 'start' : 'end') : 'middle'}
            axisLine={axisConfig.xAxisColor ? { stroke: axisConfig.xAxisColor, opacity: axisConfig.xAxisOpacity ?? 1 } : { stroke: '#9ca3af' }}
            tickLine={axisConfig.showXTick !== false ? (axisConfig.xTickColor ? { stroke: axisConfig.xTickColor, opacity: axisConfig.xTickOpacity ?? 1 } : { stroke: '#9ca3af' }) : false}
            label={axisConfig.xLabel ? { value: axisConfig.xLabel, position: 'insideBottom', offset: -5, fill: axisConfig.xFontColor || '#6b7280', fontSize: 11 } : undefined}
          />
        )}
        {axisConfig.showYAxis && (
          <YAxis
            tick={axisConfig.yAngle ? (
              <CustomRotatedTick
                fontSize={axisConfig.yFontSize}
                fill={axisConfig.yFontColor || '#6b7280'}
                fontFamily={axisConfig.yFontFamily || 'Arial'}
                fontWeight={axisConfig.yFontWeight || 'normal'}
                angle={axisConfig.yAngle}
              />
            ) : {
              fontSize: axisConfig.yFontSize,
              fill: axisConfig.yFontColor || '#6b7280',
              fontFamily: axisConfig.yFontFamily || 'Arial',
              fontWeight: axisConfig.yFontWeight || 'normal'
            }}
            axisLine={axisConfig.yAxisColor ? { stroke: axisConfig.yAxisColor, opacity: axisConfig.yAxisOpacity ?? 1 } : { stroke: '#9ca3af' }}
            tickLine={axisConfig.showYTick !== false ? (axisConfig.yTickColor ? { stroke: axisConfig.yTickColor, opacity: axisConfig.yTickOpacity ?? 1 } : { stroke: '#9ca3af' }) : false}
            label={axisConfig.yLabel ? { value: axisConfig.yLabel, angle: -90, position: 'insideLeft', fill: axisConfig.yFontColor || '#6b7280', fontSize: 11 } : undefined}
          />
        )}
        <Tooltip
          contentStyle={{
            background: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: 6,
            fontSize: 12,
            color: '#1f2937',
          }}
        />
        {showLegend && <Legend {...legendProps} />}
        {dataKeys.map((key, i) => {
          const seriesStyle = barStyles[i] || {};
          const sFillPattern = seriesStyle.fillPattern || fillPattern;
          const sColor = seriesStyle.color || config.colors[i % config.colors.length];
          const sOpacity = seriesStyle.opacity ?? barStyle.opacity ?? 1;
          const sBorderWidth = seriesStyle.borderWidth ?? barStyle.borderWidth ?? 0;
          const sBorderColor = seriesStyle.borderColor || barStyle.borderColor || '#000000';
          const sBorderRadius = seriesStyle.borderRadius ?? barStyle.borderRadius ?? 0;
          const sBarWidth = seriesStyle.barWidth ?? config.barWidth;

          const fillColor = sFillPattern !== 'none' ? `url(#pattern-${i}-${sFillPattern})` : sColor;
          const radius = [sBorderRadius, sBorderRadius, 0, 0] as [number, number, number, number];

          return (
            <Bar
              key={key}
              dataKey={key}
              fill={fillColor}
              fillOpacity={sOpacity}
              barSize={sBarWidth}
              radius={radius}
              stroke={sBorderWidth > 0 ? sBorderColor : undefined}
              strokeWidth={sBorderWidth > 0 ? sBorderWidth : undefined}
            />
          );
        })}
      </BarChart>
    </ResponsiveContainer>
  );

  // 如果有标题栏,用 div 包裹
  if (hasTitle) {
    const titlePadding = titleBar.padding || { top: 8, right: 8, bottom: 8, left: 8 };

    // 处理颜色透明度
    const hexToRgba = (hex: string, opacity: number) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      if (result) {
        const r = parseInt(result[1], 16);
        const g = parseInt(result[2], 16);
        const b = parseInt(result[3], 16);
        return `rgba(${r}, ${g}, ${b}, ${opacity})`;
      }
      return hex;
    };

    const titleStyle: React.CSSProperties = {
      textAlign: titleBar.align || 'center',
      fontSize: `${titleBar.fontSize || 14}px`,
      color: titleBar.color || '#333333',
      opacity: titleBar.opacity ?? 1,
      padding: `${titlePadding.top}px ${titlePadding.right}px ${titlePadding.bottom}px ${titlePadding.left}px`,
      borderWidth: `${titleBar.borderWidth ?? 0}px`,
      borderStyle: (titleBar.borderWidth ?? 0) > 0 ? 'solid' : 'none',
      borderColor: (titleBar.borderWidth ?? 0) > 0
        ? hexToRgba(titleBar.borderColor || '#e5e7eb', titleBar.borderOpacity ?? 1)
        : undefined,
      backgroundColor: hexToRgba(titleBar.backgroundColor || '#f9fafb', titleBar.backgroundOpacity ?? 1),
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
        <div style={titleStyle}>
          {titleBar.text}
        </div>
        <div style={{ flex: 1, minHeight: 0 }}>
          {chartContent}
        </div>
      </div>
    );
  }

  return chartContent;
}

function LineChartRenderer({ config, axisConfig, data, overrideXAxisKey, overrideDataKeys, chartStyle }: { config: LineChartConfig; axisConfig: DesignerComponent['axisConfig']; data: any[]; overrideXAxisKey?: string; overrideDataKeys?: string[]; chartStyle?: any }) {
  const xAxisKey = overrideXAxisKey || config.xAxisKey;
  const dataKeys = overrideDataKeys || config.dataKeys;
  const gridProps = config.gridConfig ? getGridProps(config.gridConfig) : null;

  // 使用新的图例配置
  const legendProps = chartStyle?.legendConfig ? getLegendProps(chartStyle.legendConfig, dataKeys) : null;
  const showLegend = legendProps !== null;
  const margin = getChartMargin(chartStyle?.legendConfig, axisConfig, { top: 10, right: 20, bottom: 10, left: 10 });

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={margin}>
        {gridProps && (
          <CartesianGrid
            horizontal={gridProps.showHorizontal}
            vertical={gridProps.showVertical}
            stroke={gridProps.stroke}
            strokeWidth={gridProps.strokeWidth}
            strokeDasharray={gridProps.strokeDasharray}
            strokeOpacity={gridProps.strokeOpacity}
            fill="none"
            style={{ overflow: 'hidden' }}
          />
        )}
        {axisConfig.showXAxis && (
          <XAxis
            dataKey={xAxisKey}
            tick={{ 
              fontSize: axisConfig.xFontSize, 
              fill: axisConfig.xFontColor || '#6b7280',
              fontFamily: axisConfig.xFontFamily || 'Arial',
              fontWeight: axisConfig.xFontWeight || 'normal'
            }}
            angle={axisConfig.xAngle || 0}
            textAnchor={axisConfig.xAngle ? (axisConfig.xAngle > 0 ? 'start' : 'end') : 'middle'}
            axisLine={axisConfig.xAxisColor ? { stroke: axisConfig.xAxisColor, opacity: axisConfig.xAxisOpacity ?? 1 } : { stroke: '#9ca3af' }}
            tickLine={axisConfig.showXTick !== false ? (axisConfig.xTickColor ? { stroke: axisConfig.xTickColor, opacity: axisConfig.xTickOpacity ?? 1 } : { stroke: '#9ca3af' }) : false}
            label={axisConfig.xLabel ? { value: axisConfig.xLabel, position: 'insideBottom', offset: -5, fill: axisConfig.xFontColor || '#6b7280', fontSize: 11 } : undefined}
          />
        )}
        {axisConfig.showYAxis && (
          <YAxis
            tick={axisConfig.yAngle ? (
              <CustomRotatedTick
                fontSize={axisConfig.yFontSize}
                fill={axisConfig.yFontColor || '#6b7280'}
                fontFamily={axisConfig.yFontFamily || 'Arial'}
                fontWeight={axisConfig.yFontWeight || 'normal'}
                angle={axisConfig.yAngle}
              />
            ) : {
              fontSize: axisConfig.yFontSize,
              fill: axisConfig.yFontColor || '#6b7280',
              fontFamily: axisConfig.yFontFamily || 'Arial',
              fontWeight: axisConfig.yFontWeight || 'normal'
            }}
            axisLine={axisConfig.yAxisColor ? { stroke: axisConfig.yAxisColor, opacity: axisConfig.yAxisOpacity ?? 1 } : { stroke: '#9ca3af' }}
            tickLine={axisConfig.showYTick !== false ? (axisConfig.yTickColor ? { stroke: axisConfig.yTickColor, opacity: axisConfig.yTickOpacity ?? 1 } : { stroke: '#9ca3af' }) : false}
            label={axisConfig.yLabel ? { value: axisConfig.yLabel, angle: -90, position: 'insideLeft', fill: axisConfig.yFontColor || '#6b7280', fontSize: 11 } : undefined}
          />
        )}
        <Tooltip
          contentStyle={{
            background: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: 6,
            fontSize: 12,
            color: '#1f2937',
          }}
        />
        {showLegend && <Legend {...legendProps} />}
        {dataKeys.map((key, i) => (
          <Line
            key={key}
            type={config.smooth ? 'monotone' : 'linear'}
            dataKey={key}
            stroke={config.colors[i % config.colors.length]}
            strokeWidth={2}
            dot={config.showDot ? { r: 3, fill: config.colors[i % config.colors.length] } : false}
            activeDot={{ r: 5 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

function RadarChartRenderer({ config, data, overrideSubjectKey, overrideDataKeys, chartStyle }: { config: RadarChartConfig; data: any[]; overrideSubjectKey?: string; overrideDataKeys?: string[]; chartStyle?: any }) {
  const subjectKey = overrideSubjectKey || config.subjectKey;
  const dataKeys = overrideDataKeys || config.dataKeys;
  const grid = config.gridConfig;
  const gridStroke = grid?.color ?? '#2a2b3a';
  const gridOpacity = grid?.opacity ?? 0.1;
  const gridWidth = grid?.lineWidth ?? 0.5;
  const gridDasharray = grid?.lineStyle === 'dashed' ? '6 4' : grid?.lineStyle === 'dotted' ? '2 3' : undefined;

  // 使用新的图例配置
  const legendProps = chartStyle?.legendConfig ? getLegendProps(chartStyle.legendConfig, dataKeys) : null;
  const showLegend = legendProps !== null;
  const margin = getChartMargin(chartStyle?.legendConfig, undefined, { top: 10, right: 20, bottom: 10, left: 10 });

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsRadarChart data={data} cx="50%" cy="50%" outerRadius="70%" margin={margin}>
        <PolarGrid
          stroke={gridStroke}
          strokeWidth={gridWidth}
          strokeOpacity={grid?.show === false ? 0 : gridOpacity}
          strokeDasharray={gridDasharray}
        />
        <PolarAngleAxis dataKey={subjectKey} tick={{ fontSize: 11, fill: '#6b7280' }} />
        <PolarRadiusAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} />
        <Tooltip
          contentStyle={{
            background: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: 6,
            fontSize: 12,
            color: '#1f2937',
          }}
        />
        {showLegend && <Legend {...legendProps} />}
        {dataKeys.map((key, i) => (
          <Radar
            key={key}
            name={key}
            dataKey={key}
            stroke={config.colors[i % config.colors.length]}
            fill={config.colors[i % config.colors.length]}
            fillOpacity={0.2}
          />
        ))}
      </RechartsRadarChart>
    </ResponsiveContainer>
  );
}

function AreaChartRenderer({ config, axisConfig, data, overrideXAxisKey, overrideDataKeys, chartStyle }: { config: AreaChartConfig; axisConfig: DesignerComponent['axisConfig']; data: any[]; overrideXAxisKey?: string; overrideDataKeys?: string[]; chartStyle?: any }) {
  const xAxisKey = overrideXAxisKey || config.xAxisKey;
  const dataKeys = overrideDataKeys || config.dataKeys;
  const gridProps = config.gridConfig ? getGridProps(config.gridConfig) : null;

  // 使用新的图例配置
  const legendProps = chartStyle?.legendConfig ? getLegendProps(chartStyle.legendConfig, dataKeys) : null;
  const showLegend = legendProps !== null;
  const margin = getChartMargin(chartStyle?.legendConfig, axisConfig, { top: 10, right: 20, bottom: 10, left: 10 });

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={margin}>
        {gridProps && (
          <CartesianGrid
            horizontal={gridProps.showHorizontal}
            vertical={gridProps.showVertical}
            stroke={gridProps.stroke}
            strokeWidth={gridProps.strokeWidth}
            strokeDasharray={gridProps.strokeDasharray}
            strokeOpacity={gridProps.strokeOpacity}
            fill="none"
            style={{ overflow: 'hidden' }}
          />
        )}
        {axisConfig.showXAxis && (
          <XAxis
            dataKey={xAxisKey}
            tick={{ 
              fontSize: axisConfig.xFontSize, 
              fill: axisConfig.xFontColor || '#6b7280',
              fontFamily: axisConfig.xFontFamily || 'Arial',
              fontWeight: axisConfig.xFontWeight || 'normal'
            }}
            angle={axisConfig.xAngle || 0}
            textAnchor={axisConfig.xAngle ? (axisConfig.xAngle > 0 ? 'start' : 'end') : 'middle'}
            axisLine={axisConfig.xAxisColor ? { stroke: axisConfig.xAxisColor, opacity: axisConfig.xAxisOpacity ?? 1 } : { stroke: '#9ca3af' }}
            tickLine={axisConfig.showXTick !== false ? (axisConfig.xTickColor ? { stroke: axisConfig.xTickColor, opacity: axisConfig.xTickOpacity ?? 1 } : { stroke: '#9ca3af' }) : false}
            label={axisConfig.xLabel ? { value: axisConfig.xLabel, position: 'insideBottom', offset: -5, fill: axisConfig.xFontColor || '#6b7280', fontSize: 11 } : undefined}
          />
        )}
        {axisConfig.showYAxis && (
          <YAxis
            tick={axisConfig.yAngle ? (
              <CustomRotatedTick
                fontSize={axisConfig.yFontSize}
                fill={axisConfig.yFontColor || '#6b7280'}
                fontFamily={axisConfig.yFontFamily || 'Arial'}
                fontWeight={axisConfig.yFontWeight || 'normal'}
                angle={axisConfig.yAngle}
              />
            ) : {
              fontSize: axisConfig.yFontSize,
              fill: axisConfig.yFontColor || '#6b7280',
              fontFamily: axisConfig.yFontFamily || 'Arial',
              fontWeight: axisConfig.yFontWeight || 'normal'
            }}
            axisLine={axisConfig.yAxisColor ? { stroke: axisConfig.yAxisColor, opacity: axisConfig.yAxisOpacity ?? 1 } : { stroke: '#9ca3af' }}
            tickLine={axisConfig.showYTick !== false ? (axisConfig.yTickColor ? { stroke: axisConfig.yTickColor, opacity: axisConfig.yTickOpacity ?? 1 } : { stroke: '#9ca3af' }) : false}
            label={axisConfig.yLabel ? { value: axisConfig.yLabel, angle: -90, position: 'insideLeft', fill: axisConfig.yFontColor || '#6b7280', fontSize: 11 } : undefined}
          />
        )}
        <Tooltip
          contentStyle={{
            background: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: 6,
            fontSize: 12,
            color: '#1f2937',
          }}
        />
        {showLegend && <Legend {...legendProps} />}
        {dataKeys.map((key, i) => (
          <Area
            key={key}
            type={config.smooth ? 'monotone' : 'linear'}
            dataKey={key}
            stroke={config.colors[i % config.colors.length]}
            fill={config.colors[i % config.colors.length]}
            fillOpacity={0.15}
            strokeWidth={2}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

// Gauge Chart Renderer (仪表盘图)
function GaugeChartRenderer({ config, data }: { config: GaugeChartConfig; data: any[] }) {
  // If data source provides data, use the first item's value
  let effectiveValue = config.value;
  if (data && data.length > 0 && data[0].value !== undefined) {
    effectiveValue = Number(data[0].value);
  }
  const { colors, max = 100, showValue = true, title = '', unit = '' } = config;
  const currentValue = Number(effectiveValue);
  const percentage = Math.min(Math.max(currentValue / max, 0), 1);

  // SVG gauge parameters
  const size = 200;
  const cx = size / 2;
  const cy = size / 2 + 10;
  const radius = 80;
  const strokeWidth = 16;
  const startAngle = Math.PI;
  const endAngle = 2 * Math.PI;
  const totalAngle = endAngle - startAngle;
  const currentAngle = startAngle + totalAngle * percentage;

  const color = colors[0] || '#3b82f6';

  // Arc path helper
  const describeArc = (startA: number, endA: number) => {
    const x1 = cx + radius * Math.cos(startA);
    const y1 = cy + radius * Math.sin(startA);
    const x2 = cx + radius * Math.cos(endA);
    const y2 = cy + radius * Math.sin(endA);
    const largeArc = endA - startA > Math.PI ? 1 : 0;
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`;
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
      <svg viewBox={`0 0 ${size} ${size * 0.65}`} className="w-full max-w-[200px]">
        {/* Background arc */}
        <path
          d={describeArc(startAngle, endAngle)}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {/* Value arc */}
        {percentage > 0.005 && (
          <path
            d={describeArc(startAngle, currentAngle)}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        )}
      </svg>
      {showValue && (
        <div className="text-center -mt-2">
          <div className="text-2xl font-bold" style={{ color }}>
            {currentValue}{unit}
          </div>
          {title && <div className="text-xs text-gray-500 mt-1">{title}</div>}
        </div>
      )}
    </div>
  );
}

// Donut Chart Renderer (环形图)
function DonutChartRenderer({ config, data, overrideNameKey, overrideValueKey, chartStyle }: { config: DonutChartConfig; data: any[]; overrideNameKey?: string; overrideValueKey?: string; chartStyle?: any }) {
  const nameKey = overrideNameKey || 'name';
  const valueKey = overrideValueKey || 'value';

  // 对数据进行聚合(相同分类的值求和)
  const aggregatedMap = new Map<string, number>();
  if (data && data.length > 0) {
    data.forEach(item => {
      const name = String(item[nameKey] || '未知');
      const value = Number(item[valueKey] || 0);
      aggregatedMap.set(name, (aggregatedMap.get(name) || 0) + value);
    });
  }

  const chartData = (data && data.length > 0)
    ? Array.from(aggregatedMap.entries()).map(([name, value], i) => ({
        name,
        value,
        color: config.data[i]?.color || ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'][i % 8],
      }))
    : config.data;
  const { innerRadius = 60, outerRadius = 80, showDataLabel = false } = config;

  const total = chartData.reduce((sum, item) => sum + Number(item.value), 0);

  // 悬停交互状态
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // 使用新的图例配置
  const legendProps = chartStyle?.legendConfig ? getLegendProps(chartStyle.legendConfig, chartData.map(d => d.name)) : null;
  const showLegend = legendProps !== null;
  const margin = getChartMargin(chartStyle?.legendConfig, undefined, { top: 10, right: 20, bottom: 10, left: 10 });

  // 图案填充配置
  const fillPattern = config.fillPattern || 'none';
  const patternForegroundColor = config.patternForegroundColor || '#ffffff';
  const patternBackgroundColor = config.patternBackgroundColor || 'transparent';
  const patternBackgroundOpacity = config.patternBackgroundOpacity ?? 1;
  const patternSize = config.patternSize || 8;
  const patternOpacity = config.patternOpacity ?? 1;
  const patternStrokeWidth = config.patternStrokeWidth ?? 1;

  // 生成 SVG 图案定义
  const renderPatternDefs = () => {
    if (fillPattern === 'none') return null;

    return (
      <defs>
        {chartData.map((entry, i) => {
          const patternId = `donut-pattern-${i}-${fillPattern}`;
          const baseColor = entry.color;

          let patternContent = null;

          switch (fillPattern) {
            case 'diagonal-stripes':
              patternContent = (
                <pattern key={patternId} id={patternId} patternUnits="userSpaceOnUse" width={patternSize} height={patternSize}>
                  <rect width={patternSize} height={patternSize} fill={patternBackgroundColor === 'transparent' ? baseColor : patternBackgroundColor} fillOpacity={patternBackgroundOpacity} />
                  <path d={`M0,${patternSize} l${patternSize},-${patternSize} M-${patternSize/4},${patternSize/4} l${patternSize/2},-${patternSize/2} M${patternSize*3/4},${patternSize*5/4} l${patternSize/2},-${patternSize/2}`}
                    stroke={patternForegroundColor} strokeWidth={patternStrokeWidth} opacity={patternOpacity} />
                </pattern>
              );
              break;
            case 'cross-stripes':
              patternContent = (
                <pattern key={patternId} id={patternId} patternUnits="userSpaceOnUse" width={patternSize} height={patternSize}>
                  <rect width={patternSize} height={patternSize} fill={patternBackgroundColor === 'transparent' ? baseColor : patternBackgroundColor} fillOpacity={patternBackgroundOpacity} />
                  <path d={`M0,${patternSize/2} h${patternSize} M${patternSize/2},0 v${patternSize}`}
                    stroke={patternForegroundColor} strokeWidth={patternStrokeWidth} opacity={patternOpacity} />
                </pattern>
              );
              break;
            case 'dots':
              patternContent = (
                <pattern key={patternId} id={patternId} patternUnits="userSpaceOnUse" width={patternSize} height={patternSize}>
                  <rect width={patternSize} height={patternSize} fill={patternBackgroundColor === 'transparent' ? baseColor : patternBackgroundColor} fillOpacity={patternBackgroundOpacity} />
                  <circle cx={patternSize/2} cy={patternSize/2} r={patternSize/4} fill={patternForegroundColor} opacity={patternOpacity} />
                </pattern>
              );
              break;
            case 'grid':
              patternContent = (
                <pattern key={patternId} id={patternId} patternUnits="userSpaceOnUse" width={patternSize} height={patternSize}>
                  <rect width={patternSize} height={patternSize} fill={patternBackgroundColor === 'transparent' ? baseColor : patternBackgroundColor} fillOpacity={patternBackgroundOpacity} />
                  <path d={`M${patternSize},0 v${patternSize} M0,${patternSize} h${patternSize}`}
                    stroke={patternForegroundColor} strokeWidth={patternStrokeWidth} opacity={patternOpacity} />
                </pattern>
              );
              break;
            case 'zigzag':
              patternContent = (
                <pattern key={patternId} id={patternId} patternUnits="userSpaceOnUse" width={patternSize} height={patternSize/2}>
                  <rect width={patternSize} height={patternSize/2} fill={patternBackgroundColor === 'transparent' ? baseColor : patternBackgroundColor} fillOpacity={patternBackgroundOpacity} />
                  <path d={`M0,${patternSize/4} l${patternSize/4},-${patternSize/4} l${patternSize/4},${patternSize/4} l${patternSize/4},-${patternSize/4} l${patternSize/4},${patternSize/4}`}
                    stroke={patternForegroundColor} strokeWidth={patternStrokeWidth} fill="none" opacity={patternOpacity} />
                </pattern>
              );
              break;
            case 'waves':
              patternContent = (
                <pattern key={patternId} id={patternId} patternUnits="userSpaceOnUse" width={patternSize} height={patternSize/2}>
                  <rect width={patternSize} height={patternSize/2} fill={patternBackgroundColor === 'transparent' ? baseColor : patternBackgroundColor} fillOpacity={patternBackgroundOpacity} />
                  <path d={`M0,${patternSize/4} q${patternSize/4},-${patternSize/4} ${patternSize/2},0 t${patternSize/2},0`}
                    stroke={patternForegroundColor} strokeWidth={patternStrokeWidth} fill="none" opacity={patternOpacity} />
                </pattern>
              );
              break;
            case 'blocks':
              patternContent = (
                <pattern key={patternId} id={patternId} patternUnits="userSpaceOnUse" width={patternSize} height={patternSize}>
                  <rect width={patternSize} height={patternSize} fill={patternBackgroundColor === 'transparent' ? baseColor : patternBackgroundColor} fillOpacity={patternBackgroundOpacity} />
                  <rect x={patternSize*0.15} y={patternSize*0.15} width={patternSize*0.7} height={patternSize*0.7} fill={patternForegroundColor} opacity={patternOpacity} />
                </pattern>
              );
              break;
            case 'horizontal-stripes':
              patternContent = (
                <pattern key={patternId} id={patternId} patternUnits="userSpaceOnUse" width={patternSize} height={patternSize}>
                  <rect width={patternSize} height={patternSize} fill={patternBackgroundColor === 'transparent' ? baseColor : patternBackgroundColor} fillOpacity={patternBackgroundOpacity} />
                  <rect x="0" y={patternSize*0.3} width={patternSize} height={patternSize*0.4} fill={patternForegroundColor} opacity={patternOpacity} />
                </pattern>
              );
              break;
          }

          return <React.Fragment key={patternId}>{patternContent}</React.Fragment>;
        })}
      </defs>
    );
  };

  // 格式化数值
  const formatValue = (value: number): string => {
    const decimal = config.valueDecimal ?? 0;
    const format = config.valueFormat || 'normal';
    let formatted: number;
    let suffix = '';
    
    switch (format) {
      case 'thousand':
        formatted = value / 1000;
        suffix = 'K';
        break;
      case 'tenThousand':
        formatted = value / 10000;
        suffix = 'W';
        break;
      default:
        formatted = value;
    }
    
    return formatted.toFixed(decimal) + suffix;
  };

  // ============================================================
  // 自定义标签层 - 手动计算扇区角度，确保数据和位置精确对应
  // 参考 AntV G2 环形图标签方案，放弃 Recharts label 回调
  // ============================================================
  const renderDonutLabels = (viewBox: { cx: number; cy: number; width: number; height: number }) => {
    if (!config.showDataLabel || chartData.length === 0 || total === 0) return null;

    const { cx, cy } = viewBox;
    const RADIAN = Math.PI / 180;
    const position = config.labelPosition || 'outside';
    const labelFontSize = config.labelFontSize || 11;
    const valueFontSize = config.valueFontSize || 12;
    const labelColor = config.labelColor || '#666666';
    const valueColor = config.valueColor || '#333333';
    const oRadius = outerRadius;
    const HOVER_OFFSET = 6; // 悬停时整体移出的距离

    // 新增样式字段
    const labelFontWeight = config.labelFontWeight || 400;
    const labelFontFamily = config.labelFontFamily || 'inherit';
    const labelOpacity = config.labelOpacity ?? 1;
    const valueFontWeight = config.valueFontWeight || 600;
    const valueFontFamily = config.valueFontFamily || 'inherit';
    const valueOpacity = config.valueOpacity ?? 1;

    // 手动计算每个扇区的角度（和 Recharts Pie 一致的角度系统）
    // Recharts Pie: startAngle 默认 0（对应12点方向），顺时针增加
    // 转换到 SVG 坐标: x = cx + r*cos(-angle*rad), y = cy + r*sin(-angle*rad)
    interface LabelInfo {
      index: number;
      name: string;
      value: number;
      color: string;
      percent: number;
      midAngle: number; // Recharts 时钟角度（0=12点，顺时针）
      edgeX: number;
      edgeY: number;
      labelX: number;
      labelY: number;
      bendX: number;
      bendY: number;
      side: 'left' | 'right';
      textAnchor: 'start' | 'end';
      originalY: number;
      visible: boolean;
    }

    const labels: LabelInfo[] = [];
    let currentAngle = 0; // 从12点方向开始（Recharts 默认 startAngle=0）

    chartData.forEach((item, index) => {
      const sectorAngle = (item.value / total) * 360;
      // midAngle 是扇区中间角度（时钟角度系统）
      const midAngle = currentAngle + sectorAngle / 2;

      // 转换到 SVG 坐标（关键：取负值）
      const svgAngleRad = -midAngle * RADIAN;
      const edgeX = cx + oRadius * Math.cos(svgAngleRad);
      const edgeY = cy + oRadius * Math.sin(svgAngleRad);

      let labelX: number;
      let labelY: number;
      let bendX: number;
      let bendY: number;

      if (position === 'inside') {
        // 内部标签：放在环形中间
        const r = innerRadius + (oRadius - innerRadius) / 2;
        labelX = cx + r * Math.cos(svgAngleRad);
        labelY = cy + r * Math.sin(svgAngleRad);
        bendX = labelX;
        bendY = labelY;
      } else {
        // 外部标签：引导线从扇区边缘 → 拐点 → 水平延伸 → 文字
        const bendDistance = 16;
        const bendR = oRadius + bendDistance;
        bendX = cx + bendR * Math.cos(svgAngleRad);
        bendY = cy + bendR * Math.sin(svgAngleRad);

        const horizontalLen = 12;
        const isRight = bendX >= cx;
        labelX = isRight ? bendX + horizontalLen : bendX - horizontalLen;
        labelY = bendY;
      }

      labels.push({
        index,
        name: item.name,
        value: item.value,
        color: item.color,
        percent: item.value / total,
        midAngle,
        edgeX,
        edgeY,
        labelX,
        labelY,
        bendX,
        bendY,
        side: (labelX >= cx) ? 'right' : 'left',
        textAnchor: (labelX >= cx) ? 'start' : 'end',
        originalY: labelY,
        visible: true,
      });

      currentAngle += sectorAngle;
    });

    // 外部标签防重叠：按左右分组，纵向排列（始终启用）
    if (position === 'outside') {
      const lineHeight = Math.max(labelFontSize, valueFontSize) + 6;
      const minGap = lineHeight + 2;
      const overlapMode = config.overlapMode || 'adjust';

      const arrangeGroup = (group: LabelInfo[]) => {
        if (group.length <= 1) return;
        group.sort((a, b) => a.labelY - b.labelY);

        // 向下推：确保相邻标签不重叠
        for (let i = 1; i < group.length; i++) {
          const prev = group[i - 1];
          const curr = group[i];
          const overlap = (prev.labelY + minGap / 2) - (curr.labelY - minGap / 2);
          if (overlap > 0) {
            curr.labelY = prev.labelY + minGap;
            curr.bendY = curr.labelY;
          }
        }

        // 边界约束：不超出画布
        const maxY = cy + oRadius + 60;
        const minY = cy - oRadius - 60;
        const last = group[group.length - 1];
        if (last.labelY > maxY) {
          const shift = last.labelY - maxY;
          group.forEach(l => { l.labelY -= shift; l.bendY = l.labelY; });
        }
        const first = group[0];
        if (first.labelY < minY) {
          const shift = minY - first.labelY;
          group.forEach(l => { l.labelY += shift; l.bendY = l.labelY; });
        }

        // 再次检查重叠
        for (let i = 1; i < group.length; i++) {
          const prev = group[i - 1];
          const curr = group[i];
          const overlap = (prev.labelY + minGap / 2) - (curr.labelY - minGap / 2);
          if (overlap > 0) {
            curr.labelY = prev.labelY + minGap;
            curr.bendY = curr.labelY;
          }
        }

        // hide 模式：标记超出边界的标签为不可见
        if (overlapMode === 'hide') {
          group.forEach(l => {
            if (l.labelY + minGap / 2 > maxY + 5 || l.labelY - minGap / 2 < minY - 5) {
              l.visible = false;
            }
          });
        }
      };

      arrangeGroup(labels.filter(l => l.side === 'right'));
      arrangeGroup(labels.filter(l => l.side === 'left'));
    }

    return (
      <g className="donut-labels" style={{ pointerEvents: 'none' }}>
        {labels.filter(lb => lb.visible).map((lb) => {
          const formattedValue = formatValue(lb.value);
          const percentText = `${(lb.percent * 100).toFixed(1)}%`;

          // 悬停时整体移出：计算偏移量
          const isHovered = hoveredIndex === lb.index;
          let dx = 0, dy = 0;
          if (isHovered) {
            const offsetRad = -lb.midAngle * RADIAN;
            dx = HOVER_OFFSET * Math.cos(offsetRad);
            dy = HOVER_OFFSET * Math.sin(offsetRad);
          }

          // 应用偏移后的坐标
          const ex = lb.edgeX + dx;
          const ey = lb.edgeY + dy;
          const bx = lb.bendX + dx;
          const by = lb.bendY + dy;
          const lx = lb.labelX + dx;
          const ly = lb.labelY + dy;

          if (position === 'inside') {
            return (
              <g key={`dlabel-${lb.index}`}>
                <text
                  x={lx}
                  y={ly - labelFontSize * 0.4}
                  fill={labelColor}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  style={{ fontSize: `${labelFontSize}px`, fontWeight: labelFontWeight, fontFamily: labelFontFamily, opacity: labelOpacity }}
                >
                  {lb.name}
                </text>
                <text
                  x={lx}
                  y={ly + labelFontSize * 0.7 + 2}
                  fill={valueColor}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  style={{ fontSize: `${valueFontSize}px`, fontWeight: valueFontWeight, fontFamily: valueFontFamily, opacity: valueOpacity }}
                >
                  {formattedValue}
                </text>
              </g>
            );
          }

          // 外部标签：引导线 + 文字
          return (
            <g key={`dlabel-${lb.index}`}>
              {/* 引导线：扇区边缘 → 拐点 → 标签 */}
              <polyline
                points={`${ex},${ey} ${bx},${by} ${lx},${ly}`}
                fill="none"
                stroke={lb.color}
                strokeWidth={1}
                opacity={0.7}
              />
              {/* 引导线末端小圆点 */}
              <circle
                cx={ex}
                cy={ey}
                r={2}
                fill={lb.color}
              />
              {/* 名称 */}
              <text
                x={lx}
                y={ly - labelFontSize * 0.15}
                fill={labelColor}
                textAnchor={lb.textAnchor}
                dominantBaseline="middle"
                style={{ fontSize: `${labelFontSize}px`, fontWeight: labelFontWeight, fontFamily: labelFontFamily, opacity: labelOpacity }}
              >
                {lb.name}
              </text>
              {/* 数值 + 百分比 */}
              <text
                x={lx}
                y={ly + labelFontSize * 0.95}
                fill={valueColor}
                textAnchor={lb.textAnchor}
                dominantBaseline="middle"
                style={{ fontSize: `${valueFontSize}px`, fontWeight: valueFontWeight, fontFamily: valueFontFamily, opacity: valueOpacity }}
              >
                {formattedValue} ({percentText})
              </text>
            </g>
          );
        })}
      </g>
    );
  };

  // 计算悬停扇区的几何信息（用于移出效果）
  const getHoveredSectorPath = (viewBox: { cx: number; cy: number; width: number; height: number }) => {
    if (hoveredIndex === null || hoveredIndex >= chartData.length) return null;
    const { cx, cy } = viewBox;
    const r = outerRadius;
    const ir = innerRadius;
    // 计算悬停扇区的角度
    let startAngle = 0;
    for (let i = 0; i < hoveredIndex; i++) {
      startAngle += (chartData[i].value / total) * 360;
    }
    const endAngle = startAngle + (chartData[hoveredIndex].value / total) * 360;
    const midAngle = (startAngle + endAngle) / 2;
    const RADIAN = Math.PI / 180;
    // 沿中间角度方向外移 6px
    const sin = Math.sin(-midAngle * RADIAN);
    const cos = Math.cos(-midAngle * RADIAN);
    const offset = 6;
    const mx = cx + offset * cos;
    const my = cy + offset * sin;
    // 计算扇形路径
    const x1 = mx + r * cos;
    const y1 = my + r * sin;
    const x2 = mx + r * Math.cos(-endAngle * RADIAN);
    const y2 = my + r * Math.sin(-endAngle * RADIAN);
    const x3 = mx + ir * Math.cos(-endAngle * RADIAN);
    const y3 = my + ir * Math.sin(-endAngle * RADIAN);
    const x4 = mx + ir * cos;
    const y4 = my + ir * sin;
    const largeArc = (endAngle - startAngle) > 180 ? 1 : 0;
    const d = `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 0 ${x2} ${y2} L ${x3} ${y3} A ${ir} ${ir} 0 ${largeArc} 1 ${x4} ${y4} Z`;
    return { d, color: chartData[hoveredIndex].color, mx, my };
  };

  return (
    <div
      style={{ position: 'relative', width: '100%', height: '100%' }}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart margin={margin}>
          {fillPattern !== 'none' && renderPatternDefs()}
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            dataKey="value"
            nameKey="name"
            paddingAngle={2}
            strokeWidth={0}
            label={false}
            labelLine={false}
            isAnimationActive={false}
          >
            {chartData.map((entry, index) => {
              const fillValue = fillPattern !== 'none' ? `url(#donut-pattern-${index}-${fillPattern})` : entry.color;
              const fillOpacity = config.fillOpacity ?? 1;
              const isCellHovered = hoveredIndex === index;
              return (
                <Cell
                  key={`cell-${index}`}
                  fill={fillValue}
                  fillOpacity={isCellHovered ? 0 : fillOpacity}
                  style={{ cursor: 'pointer', transition: 'fill-opacity 0.2s ease' }}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                />
              );
            })}
          </Pie>
          {/* 悬停扇形移出效果 - 始终生效 */}
          <Customized component={(props: any) => {
            const offset = props?.offset;
            if (!offset) return null;
            const sector = getHoveredSectorPath({ cx: offset.left + offset.width / 2, cy: offset.top + offset.height / 2, width: offset.width, height: offset.height });
            if (!sector) return null;
            return (
              <g>
                <path d={sector.d} fill={sector.color} style={{ filter: 'brightness(1.1)', pointerEvents: 'none' }} />
              </g>
            );
          }} />
          {/* 自定义标签层 */}
          <Customized component={(props: any) => {
            const offset = props?.offset;
            if (!offset) return null;
            const cx = offset.left + offset.width / 2;
            const cy = offset.top + offset.height / 2;
            return <g style={{ pointerEvents: 'none' }}>{renderDonutLabels({ cx, cy, width: offset.width, height: offset.height })}</g>;
          }} />
          {showLegend && <Legend {...legendProps} />}
          {/* 中心数值 - 水平垂直居中 */}
        {(config.showCenterValue !== false) && (
          <text
            x="50%"
            y={config.showCenterText !== false ? '45%' : '50%'}
            textAnchor="middle"
            dominantBaseline="middle"
            style={{
              fontSize: `${config.centerValueFontSize || 24}px`,
              fontWeight: config.centerValueFontWeight || 700,
              fontFamily: config.centerValueFontFamily || 'inherit',
              opacity: config.centerValueOpacity ?? 1,
              fill: config.centerValueColor || '#e2e8f0',
            }}
          >
            {config.centerValue || total.toLocaleString()}
          </text>
        )}
        {/* 中心文本标签 - 水平垂直居中，位于数值下方 */}
        {(config.showCenterText !== false) && config.centerText && (
          <text
            x="50%"
            y={config.showCenterValue !== false ? '57%' : '50%'}
            textAnchor="middle"
            dominantBaseline="middle"
            style={{
              fontSize: `${config.centerTextFontSize || 14}px`,
              fontWeight: config.centerTextFontWeight || 400,
              fontFamily: config.centerTextFontFamily || 'inherit',
              opacity: config.centerTextOpacity ?? 1,
              fill: config.centerTextColor || '#94a3b8',
            }}
          >
            {config.centerText}
          </text>
        )}
      </PieChart>
    </ResponsiveContainer>
    {/* 自定义 Tooltip - 不显示标签时悬停显示（白底黑字） */}
    {!showDataLabel && hoveredIndex !== null && (
      <div
        style={{
          position: 'absolute',
          left: tooltipPos.x,
          top: tooltipPos.y,
          transform: 'translate(12px, -50%)',
          backgroundColor: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '6px',
          color: '#1a202c',
          fontSize: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
          padding: '8px 12px',
          pointerEvents: 'none',
          zIndex: 10,
          whiteSpace: 'nowrap',
        }}
      >
        <div style={{ fontWeight: 600, marginBottom: 4, color: '#1a202c' }}>{chartData[hoveredIndex]?.name}</div>
        <div style={{ color: '#1a202c' }}>
          {formatValue(chartData[hoveredIndex]?.value || 0)} ({total > 0 ? ((chartData[hoveredIndex]?.value / total) * 100).toFixed(1) : '0'}%)
        </div>
      </div>
    )}
    </div>
  );
}
function PieChartRenderer({ config, data, overrideNameKey, overrideValueKey, chartStyle }: { config: PieChartConfig; data: any[]; overrideNameKey?: string; overrideValueKey?: string; chartStyle?: any }) {
  const nameKey = overrideNameKey || 'name';
  const valueKey = overrideValueKey || 'value';

  // 对数据进行聚合(相同分类的值求和)
  const aggregatedMap = new Map<string, number>();
  if (data && data.length > 0) {
    data.forEach(item => {
      const name = String(item[nameKey] || '未知');
      const value = Number(item[valueKey] || 0);
      aggregatedMap.set(name, (aggregatedMap.get(name) || 0) + value);
    });
  }

  const chartData = (data && data.length > 0)
    ? Array.from(aggregatedMap.entries()).map(([name, value], i) => ({
        name,
        value,
        color: ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'][i % 8],
      }))
    : config.data;

  const outerRadius = config.outerRadius || 80;
  const innerRadius = config.innerRadius || 0;

  const total = chartData.reduce((sum, item) => sum + Number(item.value), 0);

  // 使用新的图例配置
  const legendProps = chartStyle?.legendConfig ? getLegendProps(chartStyle.legendConfig, chartData.map(d => d.name)) : null;
  const showLegend = legendProps !== null;
  const margin = getChartMargin(chartStyle?.legendConfig, undefined, { top: 10, right: 20, bottom: 10, left: 10 });

  const renderLabel = ({ name, value, cx, cy, midAngle, outerRadius: radius }: any) => {
    if (!config.showLabel) return null;
    const RADIAN = Math.PI / 180;
    const labelRadius = radius + 20;
    const x = cx + labelRadius * Math.cos(-midAngle * RADIAN);
    const y = cy + labelRadius * Math.sin(-midAngle * RADIAN);
    const percentage = config.showPercentage ? ` (${((value / total) * 100).toFixed(1)}%)` : '';
    return (
      <text x={x} y={y} fill="#6b7280" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={11}>
        {name}{percentage}
      </text>
    );
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart margin={margin}>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          outerRadius={outerRadius}
          innerRadius={innerRadius}
          dataKey="value"
          nameKey="name"
          label={renderLabel}
          strokeWidth={1}
          stroke="#fff"
          isAnimationActive={true}
          animationDuration={800}
        >
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgba(0,0,0,0.8)',
            border: 'none',
            borderRadius: '6px',
            color: '#fff',
            fontSize: '12px',
            padding: '8px 12px',
          }}
          formatter={(value: number, name: string) => [`${value.toLocaleString()}`, name]}
          cursor={{ fill: 'rgba(0,0,0,0.1)' }}
        />
        {showLegend && <Legend {...legendProps} />}
      </PieChart>
    </ResponsiveContainer>
  );
}

// Stacked Bar Chart Renderer (堆叠柱状图)
function StackedBarChartRenderer({ config, axisConfig, data, overrideXAxisKey, overrideDataKeys, chartStyle }: { config: StackedBarChartConfig; axisConfig: DesignerComponent['axisConfig']; data: any[]; overrideXAxisKey?: string; overrideDataKeys?: string[]; chartStyle?: any }) {
  const xAxisKey = overrideXAxisKey || config.xAxisKey;
  const dataKeys = overrideDataKeys || config.dataKeys;
  const gridProps = config.gridConfig ? getGridProps(config.gridConfig) : null;

  // 使用新的图例配置
  const legendProps = chartStyle?.legendConfig ? getLegendProps(chartStyle.legendConfig, dataKeys) : null;
  const showLegend = legendProps !== null;
  const margin = getChartMargin(chartStyle?.legendConfig, axisConfig, { top: 10, right: 20, bottom: 10, left: 10 });

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={margin}>
        {gridProps && (
          <CartesianGrid
            horizontal={gridProps.showHorizontal}
            vertical={gridProps.showVertical}
            stroke={gridProps.stroke}
            strokeWidth={gridProps.strokeWidth}
            strokeDasharray={gridProps.strokeDasharray}
            strokeOpacity={gridProps.strokeOpacity}
            fill="none"
            style={{ overflow: 'hidden' }}
          />
        )}
        {axisConfig.showXAxis && (
          <XAxis
            dataKey={xAxisKey}
            tick={{ 
              fontSize: axisConfig.xFontSize, 
              fill: axisConfig.xFontColor || '#6b7280',
              fontFamily: axisConfig.xFontFamily || 'Arial',
              fontWeight: axisConfig.xFontWeight || 'normal'
            }}
            angle={axisConfig.xAngle || 0}
            textAnchor={axisConfig.xAngle ? (axisConfig.xAngle > 0 ? 'start' : 'end') : 'middle'}
            axisLine={axisConfig.xAxisColor ? { stroke: axisConfig.xAxisColor, opacity: axisConfig.xAxisOpacity ?? 1 } : { stroke: '#9ca3af' }}
            tickLine={axisConfig.showXTick !== false ? (axisConfig.xTickColor ? { stroke: axisConfig.xTickColor, opacity: axisConfig.xTickOpacity ?? 1 } : { stroke: '#9ca3af' }) : false}
            label={axisConfig.xLabel ? { value: axisConfig.xLabel, position: 'insideBottom', offset: -5, fill: axisConfig.xFontColor || '#6b7280', fontSize: 11 } : undefined}
          />
        )}
        {axisConfig.showYAxis && (
          <YAxis
            tick={axisConfig.yAngle ? (
              <CustomRotatedTick
                fontSize={axisConfig.yFontSize}
                fill={axisConfig.yFontColor || '#6b7280'}
                fontFamily={axisConfig.yFontFamily || 'Arial'}
                fontWeight={axisConfig.yFontWeight || 'normal'}
                angle={axisConfig.yAngle}
              />
            ) : {
              fontSize: axisConfig.yFontSize,
              fill: axisConfig.yFontColor || '#6b7280',
              fontFamily: axisConfig.yFontFamily || 'Arial',
              fontWeight: axisConfig.yFontWeight || 'normal'
            }}
            axisLine={axisConfig.yAxisColor ? { stroke: axisConfig.yAxisColor, opacity: axisConfig.yAxisOpacity ?? 1 } : { stroke: '#9ca3af' }}
            tickLine={axisConfig.showYTick !== false ? (axisConfig.yTickColor ? { stroke: axisConfig.yTickColor, opacity: axisConfig.yTickOpacity ?? 1 } : { stroke: '#9ca3af' }) : false}
            label={axisConfig.yLabel ? { value: axisConfig.yLabel, angle: -90, position: 'insideLeft', fill: axisConfig.yFontColor || '#6b7280', fontSize: 11 } : undefined}
          />
        )}
        <Tooltip
          contentStyle={{
            background: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: 6,
            fontSize: 12,
            color: '#1f2937',
          }}
        />
        {showLegend && <Legend {...legendProps} />}
        {dataKeys.map((key, i) => (
          <Bar
            key={key}
            dataKey={key}
            stackId="stack"
            fill={config.colors[i % config.colors.length]}
            radius={i === dataKeys.length - 1 ? [3, 3, 0, 0] : [0, 0, 0, 0]}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

// Rose Chart Renderer (玫瑰图)
function RoseChartRenderer({ config, data, overrideNameKey, overrideValueKey, chartStyle }: { config: RoseChartConfig; data: any[]; overrideNameKey?: string; overrideValueKey?: string; chartStyle?: any }) {
  const nameKey = overrideNameKey || 'name';
  const valueKey = overrideValueKey || 'value';

  // 对数据进行聚合(相同分类的值求和)
  const aggregatedMap = new Map<string, number>();
  if (data && data.length > 0) {
    data.forEach(item => {
      const name = String(item[nameKey] || '未知');
      const value = Number(item[valueKey] || 0);
      aggregatedMap.set(name, (aggregatedMap.get(name) || 0) + value);
    });
  }

  const chartData = (data && data.length > 0)
    ? Array.from(aggregatedMap.entries()).map(([name, value], i) => ({
        name,
        value,
        color: ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'][i % 8],
      }))
    : config.data;

  // 使用配置的外半径和内半径
  const outerRadius = config.outerRadius || 80;
  const innerRadius = config.innerRadius || 0;
  const maxValue = Math.max(...chartData.map(item => item.value));

  // 根据玫瑰图类型计算每个扇区的半径
  const getRadius = (value: number) => {
    if (maxValue === 0) return innerRadius;
    if (config.roseType === 'area') {
      // 面积模式:半径与值的平方根成正比
      return Math.sqrt(value / maxValue) * (outerRadius - innerRadius) + innerRadius;
    }
    // 半径模式:半径与值成正比
    return (value / maxValue) * (outerRadius - innerRadius) + innerRadius;
  };

  const roseMargin = getChartMargin(chartStyle?.legendConfig, undefined, { top: 10, right: 20, bottom: 10, left: 10 });

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart margin={roseMargin}>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          dataKey="value"
          nameKey="name"
          strokeWidth={1}
          stroke="#fff"
          isAnimationActive={true}
          animationDuration={800}
        >
          {chartData.map((entry, index) => {
            const radius = getRadius(entry.value);
            return (
              <Cell
                key={`cell-${index}`}
                fill={entry.color}
                style={{
                  transform: `scale(${radius / outerRadius})`,
                  transformOrigin: 'center',
                  transition: 'transform 0.3s ease'
                }}
              />
            );
          })}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgba(0,0,0,0.8)',
            border: 'none',
            borderRadius: '6px',
            color: '#fff',
            fontSize: '12px',
            padding: '8px 12px',
          }}
          formatter={(value: number, name: string) => [`${value.toLocaleString()}`, name]}
          cursor={{ fill: 'rgba(0,0,0,0.1)' }}
        />
        {(() => {
          const legendProps = chartStyle?.legendConfig ? getLegendProps(chartStyle.legendConfig, chartData.map(d => d.name)) : null;
          return legendProps ? <Legend {...legendProps} /> : null;
        })()}
      </PieChart>
    </ResponsiveContainer>
  );
}
