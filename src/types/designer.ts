export type ComponentType =
  // 图表类
  | 'bar-chart'
  | 'line-chart'
  | 'radar-chart'
  | 'area-chart'
  | 'gauge-chart'
  | 'donut-chart'
  | 'pie-chart'
  | 'stacked-bar-chart'
  | 'rose-chart'
  // 数据展示类
  | 'number-card'
  | 'progress'
  | 'scroll-list'
  | 'metric-group'
  | 'ranking'
  // 装饰类
  | 'border-decoration'
  | 'divider'
  | 'icon'
  | 'title-bar'
  // 交互类
  | 'filter'
  | 'date-range'
  | 'cascader'
  | 'switch'
  | 'slider'
  // 基础UI
  | 'table'
  | 'search'
  | 'select'
  | 'text'
  | 'date'
  | 'button'
  | 'tabs'
  | 'container'
  | 'image';

// Data source configuration
export type DataSourceType = 'static' | 'api' | 'websocket' | 'table';

// 维度字段聚合方式
export type DimensionAggregation = 'none' | 'count' | 'distinctCount';

// 度量字段聚合方式
export type MeasureAggregation = 'sum' | 'avg' | 'max' | 'min' | 'count';

// 过滤条件操作符
export type FilterOperator = 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'contains' | 'startsWith' | 'endsWith';

// 字段过滤条件
export interface FieldFilter {
  field: string;
  operator: FilterOperator;
  value: string | number | (string | number)[];
}

// 维度项
export interface DimensionItem {
  id: string; // 唯一标识
  field: string; // 字段名
  alias?: string; // 显示别名
  aggregation?: DimensionAggregation; // 聚合方式（默认 none）
  sortOrder?: 'asc' | 'desc'; // 排序
  filter?: FieldFilter; // 字段级过滤
}

// 度量项
export interface MeasureItem {
  id: string; // 唯一标识
  field: string; // 字段名
  alias?: string; // 显示别名
  aggregation: MeasureAggregation; // 聚合方式（默认 sum）
  filter?: FieldFilter; // 字段级过滤
}

export interface TableDataSourceConfig {
  tableId: string; // 数据表 ID
  xAxisField: string; // X 轴字段（兼容旧结构）
  yAxisFields: string[]; // Y 轴字段（可多个）（兼容旧结构）
  filterField?: string; // 过滤字段（兼容旧结构）
  filterValue?: string | number; // 过滤值（兼容旧结构）
  limit?: number; // 数据行数限制
  // 新结构
  dimensions?: DimensionItem[]; // 维度列表
  measures?: MeasureItem[]; // 度量列表
}

export interface DataSourceConfig {
  type: DataSourceType;
  // For static data
  staticData?: Array<Record<string, string | number>>;
  // For API data
  apiUrl?: string;
  apiMethod?: 'GET' | 'POST';
  apiHeaders?: Record<string, string>;
  apiBody?: string;
  // Data mapping
  dataPath?: string; // JSON path to extract data (e.g., 'data.items')
  // Refresh settings
  refreshInterval?: number; // seconds, 0 = no auto-refresh
  // Runtime state (not saved)
  lastFetchTime?: number;
  error?: string;
  // For table data source
  tableConfig?: TableDataSourceConfig;
}

export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

// 图例位置类型
export type LegendPosition = 'top' | 'topLeft' | 'topRight' | 'bottom' | 'bottomLeft' | 'bottomRight' | 'left' | 'leftTop' | 'leftBottom' | 'right' | 'rightTop' | 'rightBottom';

// 图例对齐方式
export type LegendAlign = 'start' | 'center' | 'end';

// 图例配置
export interface LegendConfig {
  show: boolean;
  position: LegendPosition;
  align: LegendAlign;
  fontSize: number;
  color: string;
  offsetX: number; // 水平偏移
  offsetY: number; // 垂直偏移
  customNames?: Record<string, string>; // 自定义图例名称
  // 新增样式配置
  padding?: number | { top?: number; right?: number; bottom?: number; left?: number }; // 内边距
  backgroundColor?: string; // 背景颜色
  backgroundOpacity?: number; // 背景透明度
  borderColor?: string; // 边框颜色
  borderWidth?: number; // 边框宽度
  borderStyle?: 'solid' | 'dashed' | 'dotted' | 'none'; // 边框样式
  borderOpacity?: number; // 边框透明度
  borderRadius?: number; // 边框圆角
  fontFamily?: string; // 字体
  fontWeight?: number; // 字重
  textOpacity?: number; // 文字透明度
  itemWidth?: number; // 图例项宽度
  itemHeight?: number; // 图例项高度
  iconSize?: number; // 图标大小
}

export interface ChartStyle {
  backgroundColor: string;
  borderRadius: number | { topLeft: number; topRight: number; bottomLeft: number; bottomRight: number };
  padding: number | { top: number; right: number; bottom: number; left: number };
  // Border
  borderColor: string;
  borderWidth: number;
  borderStyle: 'solid' | 'dashed' | 'dotted' | 'none';
  borderOpacity: number;
  // Background
  backgroundOpacity: number;
  backgroundImage: string;
  backgroundImageOpacity: number;
  // Text styles
  titleColor?: string;
  titleFontSize?: number;
  titleFontFamily?: string;
  titleFontWeight?: number;
  valueColor?: string;
  valueFontSize?: number;
  valueFontFamily?: string;
  // Legend config
  legendConfig?: LegendConfig;
  valueFontWeight?: number;
  labelColor?: string;
  labelFontSize?: number;
  labelFontFamily?: string;
  fontFamily?: string;
  // Animation
  hoverEffect?: 'none' | 'scale' | 'lift' | 'glow';
  hoverScale?: number;
  hoverLift?: number;
  transitionDuration?: number;
}

export interface AxisConfig {
  showXAxis: boolean;
  showYAxis: boolean;
  xLabel: string;
  yLabel: string;
  xFontSize: number;
  yFontSize: number;
  xFontColor?: string;
  xFontOpacity?: number;
  yFontColor?: string;
  yFontOpacity?: number;
  xFontFamily?: string;
  yFontFamily?: string;
  xFontWeight?: string | number;
  yFontWeight?: string | number;
  xAngle?: number;
  yAngle?: number;
  // 坐标轴颜色
  xAxisColor?: string;
  xAxisOpacity?: number;
  yAxisColor?: string;
  yAxisOpacity?: number;
  // 刻度配置
  showXTick?: boolean;
  showYTick?: boolean;
  xTickColor?: string;
  xTickOpacity?: number;
  yTickColor?: string;
  yTickOpacity?: number;
}

export interface GridConfig {
  show: boolean;
  color: string;
  lineWidth: number;
  lineStyle: 'solid' | 'dashed' | 'dotted';
  opacity: number;
  // 横向网格线独立配置
  showHorizontal?: boolean;
  horizontalColor?: string;
  horizontalLineWidth?: number;
  horizontalLineStyle?: 'solid' | 'dashed' | 'dotted';
  horizontalOpacity?: number;
  // 纵向网格线独立配置
  showVertical?: boolean;
  verticalColor?: string;
  verticalLineWidth?: number;
  verticalLineStyle?: 'solid' | 'dashed' | 'dotted';
  verticalOpacity?: number;
}

// 标签位置类型
export type LabelPosition = 'top' | 'middle' | 'bottom' | 'auto';

// 标签配置
export interface LabelConfig {
  show: boolean;
  position: LabelPosition;
  fontSize?: number;
  color?: string;
  formatter?: string; // 格式化模板，如 '{value}' 或 '{value}万'
}

export interface BarSeriesStyle {
  color?: string; // 柱子颜色
  barWidth?: number; // 柱宽
  barGap?: number; // 柱间距
  borderWidth?: number; // 边框宽度
  borderColor?: string; // 边框颜色
  opacity?: number; // 柱子透明度 (0-1)
  borderRadius?: number; // 圆角
  fillPattern?: 'none' | 'diagonal-stripes' | 'cross-stripes' | 'dots' | 'grid' | 'zigzag' | 'waves' | 'blocks' | 'horizontal-stripes';
  patternForegroundColor?: string; // 图案前景色
  patternBackgroundColor?: string; // 图案背景色
  patternBackgroundOpacity?: number; // 图案背景透明度 (0-1)
  patternSize?: number; // 图案大小
  patternOpacity?: number; // 图案透明度
  patternStrokeWidth?: number; // 图案线条粗细
}

export interface BarChartTitleConfig {
  text: string;
  align: 'left' | 'center' | 'right';
  fontSize: number;
  color: string;
  opacity: number;
  padding: { top: number; right: number; bottom: number; left: number };
  borderWidth: number;
  borderColor: string;
  borderOpacity: number;
  backgroundColor: string;
  backgroundOpacity: number;
}

export interface BarChartConfig {
  barWidth: number;
  barGap: number;
  legendPosition: 'top' | 'bottom' | 'left' | 'right';
  margin: { top: number; right: number; bottom: number; left: number };
  colors: string[];
  data: Array<Record<string, string | number>>;
  dataKeys: string[];
  xAxisKey: string;
  gridConfig: GridConfig;
  // Data source
  dataSource?: DataSourceConfig;
  // Label config
  labelConfig?: LabelConfig;
  // Bar style config (全局默认)
  barStyle?: BarSeriesStyle;
  // Per-series style config (按 dataKeys 索引)
  barStyles?: BarSeriesStyle[];
  // Title bar config
  titleBar?: BarChartTitleConfig;
}

export interface LineChartConfig {
  smooth: boolean;
  showDot: boolean;
  legendPosition: 'top' | 'bottom' | 'left' | 'right';
  colors: string[];
  data: Array<Record<string, string | number>>;
  dataKeys: string[];
  xAxisKey: string;
  gridConfig: GridConfig;
  // Data source
  dataSource?: DataSourceConfig;
  // Label config
  labelConfig?: LabelConfig;
}

export interface RadarChartConfig {
  legendPosition: 'top' | 'bottom' | 'left' | 'right';
  colors: string[];
  data: Array<Record<string, string | number>>;
  dataKeys: string[];
  subjectKey: string;
  gridConfig: GridConfig;
  // Data source
  dataSource?: DataSourceConfig;
}

export interface AreaChartConfig {
  smooth: boolean;
  legendPosition: 'top' | 'bottom' | 'left' | 'right';
  colors: string[];
  data: Array<Record<string, string | number>>;
  dataKeys: string[];
  xAxisKey: string;
  gridConfig: GridConfig;
  // Data source
  dataSource?: DataSourceConfig;
  // Label config
  labelConfig?: LabelConfig;
}

export interface GaugeChartConfig {
  value: number;
  min: number;
  max: number;
  title: string;
  unit: string;
  colors: string[];
  showValue: boolean;
  startAngle: number;
  endAngle: number;
  // Data source
  dataSource?: DataSourceConfig;
}

export interface DonutChartConfig {
  data: Array<{ name: string; value: number; color: string }>;
  innerRadius: number;
  outerRadius: number;
  showLegend: boolean;
  legendPosition: 'top' | 'bottom' | 'left' | 'right';
  showLabel: boolean;
  centerText: string;
  centerValue: string;
  // 中心文本样式
  showCenterText?: boolean;
  centerTextFontSize?: number;
  centerTextColor?: string;
  centerTextFontFamily?: string;
  centerTextFontWeight?: number;
  centerTextOpacity?: number;
  // 中心数值样式
  showCenterValue?: boolean;
  centerValueFontSize?: number;
  centerValueColor?: string;
  centerValueFontFamily?: string;
  centerValueFontWeight?: number;
  centerValueOpacity?: number;
  // Data source
  dataSource?: DataSourceConfig;
  // 颜色方案
  colorScheme?: string;
  // 纯色填充透明度
  fillOpacity?: number;
  // 图案填充
  fillPattern?: 'none' | 'diagonal-stripes' | 'cross-stripes' | 'dots' | 'grid' | 'zigzag' | 'waves' | 'blocks' | 'horizontal-stripes';
  patternForegroundColor?: string;
  patternBackgroundColor?: string;
  patternBackgroundOpacity?: number;
  patternSize?: number;
  patternOpacity?: number;
  patternStrokeWidth?: number;
  // 数据标签配置
  showDataLabel?: boolean;
  labelPosition?: 'inside' | 'outside';
  allowOverlap?: boolean;
  overlapMode?: 'adjust' | 'hide';
  // 标签样式
  labelFontSize?: number;
  labelColor?: string;
  labelFontWeight?: number;
  labelFontFamily?: string;
  labelOpacity?: number;
  // 数值样式
  valueFontSize?: number;
  valueColor?: string;
  valueFontWeight?: number;
  valueFontFamily?: string;
  valueOpacity?: number;
  valueFormat?: 'normal' | 'thousand' | 'tenThousand';
  valueDecimal?: number;
}

export interface TableConfig {
  columns: Array<{ key: string; title: string; width?: number; align?: 'left' | 'center' | 'right' }>;
  data: Array<Record<string, string | number>>;
  showHeader: boolean;
  striped: boolean;
  bordered: boolean;
  showIndex?: boolean; // 是否显示序号
  headerHeight?: number; // 表头高度 (px)
  rowHeight?: number; // 行高 (px)
  // Data source
  dataSource?: DataSourceConfig;
}

export interface TextConfig {
  content: string; // 保留兼容旧数据
  fontSize: number;
  fontWeight: number;
  fontFamily: string;
  color: string;
  align: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'middle' | 'bottom'; // 垂直对齐方式
  // 富文本相关
  richContent?: string; // HTML格式的富文本内容
  dataBindings?: DataBinding[]; // 数据源绑定
  link?: TextLink; // 链接配置
}

export interface DataBinding {
  field: string; // 字段名
  placeholder: string; // 占位符，如 {{fieldName}}
  format?: string; // 格式化字符串
}

export interface TextLink {
  url: string;
  target: '_blank' | '_self';
  title?: string;
}

export interface SearchConfig {
  placeholder: string;
}

export interface SelectConfig {
  options: string[];
  placeholder: string;
  defaultValue: string;
}

export interface DateConfig {
  format: string;
  placeholder: string;
  inputWidth?: number; // 输入框宽度
  inputHeight?: number; // 输入框高度
}

export interface ButtonConfig {
  text: string;
  variant: 'default' | 'outline' | 'ghost';
  size: 'sm' | 'md' | 'lg';
}

export interface TabItem {
  name: string;
  children: string[]; // Array of child component IDs
}

export interface TabsConfig {
  tabs: TabItem[];
  activeTab: number;
  title: string;
  titlePosition: 'top' | 'bottom' | 'left' | 'right';
  titleMargin: { top: number; right: number; bottom: number; left: number };
}

export interface ContainerConfig {
  title: string;
  showTitle: boolean;
  titleFontSize: number;
  titleColor: string;
  titleAlign: 'left' | 'center' | 'right';
  titleBackground: string;
  titleHeight: number;
  background: string;
  borderColor: string;
  borderWidth: number;
  borderRadius: number;
  padding: number;
  children: string[]; // Array of child component IDs
}

export interface ImageConfig {
  src: string;
  alt: string;
  link: string;
  objectFit: 'contain' | 'cover' | 'fill';
  // 阴影配置
  showShadow?: boolean;
  shadowColor?: string;
  shadowOpacity?: number;
  shadowBlur?: number;
  shadowDistance?: number;
  shadowAngle?: number; // 角度（0-360）
  shadowSpread?: number;
}

// 图表类新组件
export interface PieChartConfig {
  data: Array<{ name: string; value: number; color: string }>;
  showLegend: boolean;
  legendPosition: 'top' | 'bottom' | 'left' | 'right';
  showLabel: boolean;
  showPercentage: boolean;
  innerRadius?: number; // 内半径，0为实心饼图
  outerRadius?: number; // 外半径
  dataSource?: DataSourceConfig;
}

export interface StackedBarChartConfig {
  data: Array<Record<string, string | number>>;
  dataKeys: string[];
  xAxisKey: string;
  colors: string[];
  legendPosition: 'top' | 'bottom' | 'left' | 'right';
  gridConfig: GridConfig;
  dataSource?: DataSourceConfig;
  // Label config
  labelConfig?: LabelConfig;
}

export interface RoseChartConfig {
  data: Array<{ name: string; value: number; color: string }>;
  roseType: 'radius' | 'area';
  showLegend: boolean;
  legendPosition: 'top' | 'bottom' | 'left' | 'right';
  showLabel: boolean;
  innerRadius?: number; // 内半径，0为实心
  outerRadius?: number; // 外半径
  dataSource?: DataSourceConfig;
}

// 数据展示类
export interface NumberCardConfig {
  title: string;
  value: number;
  prefix: string;
  suffix: string;
  decimals: number;
  fontSize: number;
  color: string;
  animation: boolean;
  animationDuration: number;
  dataSource?: DataSourceConfig;
  // 数据源聚合配置
  aggregateConfig?: {
    field: string; // 聚合字段
    method: 'sum' | 'avg' | 'count' | 'max' | 'min'; // 聚合方式
  };
  // 背景配置
  backgroundType?: 'color' | 'image'; // 背景类型：颜色或图片
  backgroundColor?: string; // 背景颜色
  backgroundOpacity?: number; // 背景颜色透明度 (0-1)
  backgroundImage?: string; // 背景图片URL
  backgroundImageOpacity?: number; // 背景图片透明度 (0-1)
  showTitle?: boolean; // 是否显示标题
  // 标签（标题）样式配置
  titleStyle?: {
    padding?: number; // 内边距
    fontSize?: number; // 文字大小
    color?: string; // 颜色
    fontFamily?: string; // 字体
    opacity?: number; // 颜色透明度
    fontWeight?: number; // 字重
    align?: 'left' | 'center' | 'right'; // 对齐方式
  };
  // 聚合字段（数值）样式配置
  valueStyle?: {
    padding?: number; // 内边距
    fontSize?: number; // 文字大小
    color?: string; // 颜色
    colorOpacity?: number; // 颜色透明度
    fontFamily?: string; // 字体
    opacity?: number; // 颜色透明度
    fontWeight?: number; // 字重
    align?: 'left' | 'center' | 'right'; // 对齐方式
  };
  // 布局配置
  layout?: {
    swapPosition?: boolean; // 是否交换标签和数值位置
    verticalAlign?: 'top' | 'center' | 'bottom'; // 垂直对齐方式
  };
}

export interface ProgressConfig {
  value: number;
  max: number;
  type: 'line' | 'circle';
  color: string;
  trackColor: string;
  showLabel: boolean;
  strokeWidth: number;
  dataSource?: DataSourceConfig;
  // Progress style config
  progressStyle?: {
    borderWidth?: number; // 边框宽度
    borderColor?: string; // 边框颜色
    opacity?: number; // 进度条透明度 (0-1)
    borderRadius?: number; // 圆角
  };
}

export interface ScrollListConfig {
  data: Array<Record<string, string | number>>;
  displayField: string;
  valueField: string;
  scrollSpeed: number;
  itemHeight: number;
  showIndex: boolean;
  dataSource?: DataSourceConfig;
}

export interface MetricGroupConfig {
  metrics: Array<{
    label: string;
    value: number;
    unit: string;
    color: string;
    trend?: 'up' | 'down' | 'stable';
    trendValue?: number;
  }>;
  layout: 'horizontal' | 'vertical' | 'grid';
  columns: number;
  dataSource?: DataSourceConfig;
}

// 排名组件配置
export interface RankingConfig {
  // 数据源配置
  dataSource?: DataSourceConfig;
  // 字段配置
  nameField?: string; // 名称字段
  valueField?: string; // 数值字段
  imageField?: string; // 图片字段
  // 排序配置
  sortOrder?: 'asc' | 'desc'; // 升序或降序
  showRank?: boolean; // 是否显示排名
  rankPrefix?: string; // 排名前缀，如 "TOP"
  // 滚动配置
  autoScroll?: boolean; // 是否自动滚动
  scrollSpeed?: number; // 滚动速度（像素/秒）
  // 显示数量
  displayCount?: number; // 显示数量限制
  // 排名样式配置
  rankStyle?: {
    fontSize?: number;
    fontFamily?: string;
    color?: string;
    opacity?: number;
    fontWeight?: number;
    width?: number;
    topColors?: string[]; // 前几名的特殊颜色
    topCount?: number; // 前几名使用特殊颜色
  };
  // 图片样式配置
  imageStyle?: {
    width?: number;
    height?: number;
    borderRadius?: number;
    borderWidth?: number;
    borderColor?: string;
    marginRight?: number;
    show?: boolean; // 是否显示图片
  };
  // 名称文本样式配置
  nameStyle?: {
    fontSize?: number;
    fontFamily?: string;
    color?: string;
    opacity?: number;
    fontWeight?: number;
    maxWidth?: number;
  };
  // 数值文本样式配置
  valueStyle?: {
    fontSize?: number;
    fontFamily?: string;
    color?: string;
    colorOpacity?: number; // 颜色透明度
    opacity?: number;
    fontWeight?: number;
    prefix?: string; // 数值前缀
    suffix?: string; // 数值后缀
    decimals?: number; // 小数位数
    align?: 'left' | 'center' | 'right';
  };
  // 进度条样式配置
  progressBarStyle?: {
    show?: boolean; // 是否显示进度条
    height?: number;
    width?: number; // 百分比或固定宽度
    backgroundColor?: string;
    backgroundOpacity?: number;
    barColor?: string;
    barOpacity?: number;
    borderRadius?: number;
    marginLeft?: number;
    marginRight?: number;
    gradient?: boolean; // 是否使用渐变色
    gradientColors?: string[]; // 渐变色数组
  };
  // 行样式配置
  rowStyle?: {
    height?: number;
    padding?: number;
    paddingTop?: number;
    paddingBottom?: number;
    paddingLeft?: number;
    paddingRight?: number;
    backgroundColor?: string;
    backgroundOpacity?: number;
    hoverBackgroundColor?: string;
    hoverBackgroundOpacity?: number;
    borderBottom?: boolean;
    borderBottomColor?: string;
    borderBottomOpacity?: number;
    gap?: number; // 行间距
  };
  // 容器样式配置
  containerStyle?: {
    backgroundColor?: string;
    backgroundOpacity?: number;
    borderRadius?: number;
    padding?: number;
    paddingTop?: number;
    paddingBottom?: number;
    paddingLeft?: number;
    paddingRight?: number;
    borderWidth?: number;
    borderColor?: string;
    borderOpacity?: number;
  };
}

// 装饰类
export interface BorderDecorationConfig {
  borderType: 'solid' | 'dashed' | 'dotted' | 'gradient' | 'glow';
  borderColor: string;
  borderWidth: number;
  borderRadius: number;
  gradientColors: string[];
  glowColor: string;
  glowSize: number;
}

export interface DividerConfig {
  type: 'horizontal' | 'vertical';
  lineStyle: 'solid' | 'dashed' | 'dotted';
  color: string;
  thickness: number;
  text?: string;
  textPosition: 'left' | 'center' | 'right';
  opacity?: number;
}

export interface IconConfig {
  iconName: string;
  size: number;
  color: string;
  rotation: number;
}

export interface TitleBarConfig {
  title: string;
  subtitle: string;
  titleFontSize: number;
  subtitleFontSize: number;
  titleColor: string;
  subtitleColor: string;
  alignment: 'left' | 'center' | 'right';
  showDivider: boolean;
  dividerColor: string;
}

// 交互类
export interface FilterConfig {
  label: string;
  options: Array<{ label: string; value: string }>;
  defaultValue: string;
  placeholder: string;
  multiple: boolean;
  searchable: boolean; // 是否启用搜索
  showSelectAll: boolean; // 是否显示全选/反选
  // 容器样式配置
  padding?: number; // 统一内边距
  paddingTop?: number; // 独立上内边距
  paddingRight?: number; // 独立右内边距
  paddingBottom?: number; // 独立下内边距
  paddingLeft?: number; // 独立左内边距
  paddingIndependent?: boolean; // 是否独立设置内边距
  backgroundColor?: string; // 背景色
  backgroundOpacity?: number; // 背景透明度
  borderColor?: string; // 边框颜色
  borderOpacity?: number; // 边框透明度
  borderWidth?: number; // 边框宽度
  borderRadius?: number; // 圆角
  showBorder?: boolean; // 是否显示边框
  minWidth?: number; // 最小宽度
  minHeight?: number; // 最小高度
  // 输入框样式配置
  inputBackgroundColor?: string; // 输入框背景色
  inputBackgroundOpacity?: number; // 输入框背景透明度
  inputBorderColor?: string; // 输入框边框颜色
  inputBorderOpacity?: number; // 输入框边框透明度
  inputBorderWidth?: number; // 输入框边框宽度
  inputBorderRadius?: number; // 输入框圆角
  inputPadding?: number; // 输入框统一内边距
  inputPaddingTop?: number;
  inputPaddingRight?: number;
  inputPaddingBottom?: number;
  inputPaddingLeft?: number;
  inputPaddingIndependent?: boolean; // 是否独立设置输入框内边距
  inputWidth?: number; // 输入框宽度
  inputHeight?: number; // 输入框高度
  inputTextColor?: string; // 输入框文字颜色
  // 标签文本样式
  labelFontSize?: number; // 标签字号
  labelFontFamily?: string; // 标签字体
  labelColor?: string; // 标签颜色
  labelOpacity?: number; // 标签透明度
  labelBold?: boolean; // 标签加粗
  // 内容文本样式
  contentFontSize?: number; // 内容字号
  contentFontFamily?: string; // 内容字体
  contentColor?: string; // 内容颜色
  contentOpacity?: number; // 内容透明度
  contentBold?: boolean; // 内容加粗
  // 数据源配置
  dataSource?: DataSourceConfig;
  // 关联的组件 ID 列表
  linkedComponents?: string[];
  // 数据表字段配置
  fieldConfig?: {
    valueField: string; // 值字段
    labelField: string; // 显示字段
    filterField?: string; // 用于过滤其他组件的字段
  };
}

export interface DateRangeConfig {
  label: string;
  format: string;
  startDate: string;
  endDate: string;
  quickOptions: string[];
  // 数据源配置
  dataSource?: DataSourceConfig;
  // 关联的组件 ID 列表
  linkedComponents?: string[];
  // 数据表字段配置
  fieldConfig?: {
    dateField: string; // 日期字段
  };
  // 动态时间配置
  dynamicTime?: {
    enabled: boolean; // 是否启用动态时间
    preset?: 'today' | 'yesterday' | 'thisWeek' | 'lastWeek' | 'thisMonth' | 'lastMonth' | 'thisQuarter' | 'lastQuarter' | 'thisYear' | 'lastYear' | 'last7Days' | 'last30Days' | 'last90Days' | 'monthStartToToday' | 'quarterStartToToday' | 'yearStartToToday' | 'custom';
    customStart?: string; // 自定义起始时间表达式
    customEnd?: string; // 自定义结束时间表达式
  };
  // 容器样式配置
  padding?: number; // 统一内边距
  paddingTop?: number; // 独立上内边距
  paddingRight?: number; // 独立右内边距
  paddingBottom?: number; // 独立下内边距
  paddingLeft?: number; // 独立左内边距
  paddingIndependent?: boolean; // 是否独立设置内边距
  backgroundColor?: string; // 背景色
  backgroundOpacity?: number; // 背景透明度
  borderColor?: string; // 边框颜色
  borderOpacity?: number; // 边框透明度
  borderWidth?: number; // 边框宽度
  borderRadius?: number; // 圆角
  minWidth?: number; // 最小宽度
  minHeight?: number; // 最小高度
  // 输入框样式配置
  inputBackgroundColor?: string; // 输入框背景色
  inputBackgroundOpacity?: number; // 输入框背景透明度
  inputBorderColor?: string; // 输入框边框颜色
  inputBorderOpacity?: number; // 输入框边框透明度
  inputBorderWidth?: number; // 输入框边框宽度
  inputBorderRadius?: number; // 输入框圆角
  inputPadding?: number; // 输入框统一内边距
  inputPaddingTop?: number;
  inputPaddingRight?: number;
  inputPaddingBottom?: number;
  inputPaddingLeft?: number;
  inputPaddingIndependent?: boolean; // 是否独立设置输入框内边距
  inputWidth?: number; // 输入框宽度
  inputHeight?: number; // 输入框高度
  // 标签文本样式
  labelFontSize?: number; // 标签字号
  labelFontFamily?: string; // 标签字体
  labelColor?: string; // 标签颜色
  labelOpacity?: number; // 标签透明度
  labelBold?: boolean; // 标签加粗
  // 内容文本样式
  contentFontSize?: number; // 内容字号
  contentFontFamily?: string; // 内容字体
  contentColor?: string; // 内容颜色
  contentOpacity?: number; // 内容透明度
  contentBold?: boolean; // 内容加粗
}

export interface CascaderConfig {
  label: string;
  options: Array<{
    label: string;
    value: string;
    children?: Array<{ label: string; value: string; children?: any[] }>;
  }>;
  placeholder: string;
  changeOnSelect: boolean;
}

export interface SwitchConfig {
  label: string;
  defaultValue: boolean;
  activeText: string;
  inactiveText: string;
  activeColor: string;
  inactiveColor: string;
}

export interface SliderConfig {
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  showValue: boolean;
  showInput: boolean;
  color: string;
}

export type ComponentConfig =
  | BarChartConfig
  | LineChartConfig
  | RadarChartConfig
  | AreaChartConfig
  | GaugeChartConfig
  | DonutChartConfig
  | PieChartConfig
  | StackedBarChartConfig
  | RoseChartConfig
  | NumberCardConfig
  | ProgressConfig
  | ScrollListConfig
  | MetricGroupConfig
  | RankingConfig
  | BorderDecorationConfig
  | DividerConfig
  | IconConfig
  | TitleBarConfig
  | FilterConfig
  | DateRangeConfig
  | CascaderConfig
  | SwitchConfig
  | SliderConfig
  | TableConfig
  | TextConfig
  | SearchConfig
  | SelectConfig
  | DateConfig
  | ButtonConfig
  | TabsConfig
  | ContainerConfig
  | ImageConfig;

export interface DesignerComponent {
  id: string;
  type: ComponentType;
  position: Position;
  size: Size;
  config: ComponentConfig;
  chartStyle: ChartStyle;
  axisConfig: AxisConfig;
  visible: boolean;
  locked: boolean;
  name: string;
  parentId?: string; // Parent container component ID (e.g., tabs)
  parentTab?: number; // Tab index within parent (for tabs component)
  groupId?: string; // Group ID for grouped components
}

export interface PageConfig {
  width: number;
  height: number;
  backgroundType: 'color' | 'image';
  backgroundColor: string;
  backgroundImage: string;
  backgroundMode: 'tile' | 'stretch' | 'contain';
  backgroundOpacity: number;
  showGrid: boolean;
  gridSize: number;
  gridColor: string;
  gridOpacity: number;
  gridLineStyle: 'solid' | 'dashed';
  gridLineWidth: number;
  componentSpacing: number; // 组件间距（磁吸间距）
}

export interface DesignerState {
  components: DesignerComponent[];
  selectedId: string | null;
  selectedIds: string[];
  editingId: string | null; // 控制配置面板显示
  pageConfig: PageConfig;
  activePanel: 'components' | 'layers' | null;
  showPageSettings: boolean;
  isPreview: boolean;
  zoom: number;
  history: HistoryEntry[];
  historyIndex: number;
  isRestoring: boolean;
  globalFilters: Record<string, any>;
}

export interface HistoryEntry {
  components: DesignerComponent[];
  pageConfig: PageConfig;
}

export interface ComponentTemplate {
  type: ComponentType;
  label: string;
  icon: string;
  category: 'chart' | 'ui';
  defaultSize: Size;
  defaultConfig: ComponentConfig;
}
