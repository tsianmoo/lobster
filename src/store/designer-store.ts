import { create } from 'zustand';
import type {
  DesignerComponent,
  DesignerState,
  PageConfig,
  ComponentType,
  ComponentConfig,
  ChartStyle,
  AxisConfig,
  TabsConfig,
  ContainerConfig,
  Position,
  Size,
  HistoryEntry,
} from '@/types/designer';

let idCounter = 0;
function generateId(): string {
  idCounter += 1;
  return `comp_${Date.now()}_${idCounter}`;
}

const DEFAULT_CHART_STYLE: ChartStyle = {
  backgroundColor: '#ffffff',
  borderRadius: 8,
  padding: 16,
  borderColor: '#d1d5db',
  borderWidth: 1,
  borderStyle: 'solid',
  borderOpacity: 1,
  backgroundOpacity: 1,
  backgroundImage: '',
  backgroundImageOpacity: 1,
  // Text styles
  titleColor: '#1f2937',
  titleFontSize: 14,
  titleFontFamily: 'Inter, PingFang SC, Microsoft YaHei, sans-serif',
  titleFontWeight: 600,
  valueColor: '#3b82f6',
  valueFontSize: 24,
  valueFontFamily: 'Inter, PingFang SC, Microsoft YaHei, sans-serif',
  valueFontWeight: 700,
  labelColor: '#6b7280',
  labelFontSize: 12,
  labelFontFamily: 'Inter, PingFang SC, Microsoft YaHei, sans-serif',
  // Animation
  hoverEffect: 'lift',
  hoverScale: 1.02,
  hoverLift: 4,
  transitionDuration: 300,
  // Legend config
  legendConfig: {
    show: true,
    position: 'bottom',
    align: 'center',
    fontSize: 12,
    color: '#6b7280',
    offsetX: 0,
    offsetY: 0,
    customNames: {},
  },
};

const DEFAULT_AXIS_CONFIG: AxisConfig = {
  showXAxis: true,
  showYAxis: true,
  xLabel: '',
  yLabel: '',
  xFontSize: 12,
  yFontSize: 12,
};

const DEFAULT_BAR_DATA = [
  { name: '一月', value: 400, value2: 240 },
  { name: '二月', value: 300, value2: 139 },
  { name: '三月', value: 200, value2: 380 },
  { name: '四月', value: 278, value2: 390 },
  { name: '五月', value: 189, value2: 480 },
  { name: '六月', value: 239, value2: 380 },
  { name: '七月', value: 349, value2: 430 },
];

const DEFAULT_LINE_DATA = [
  { name: '周一', value: 120, value2: 80 },
  { name: '周二', value: 200, value2: 150 },
  { name: '周三', value: 150, value2: 200 },
  { name: '周四', value: 280, value2: 100 },
  { name: '周五', value: 200, value2: 250 },
  { name: '周六', value: 350, value2: 180 },
  { name: '周日', value: 300, value2: 220 },
];

const DEFAULT_RADAR_DATA = [
  { subject: '销售', A: 120, B: 110 },
  { subject: '管理', A: 98, B: 130 },
  { subject: '技术', A: 86, B: 130 },
  { subject: '客服', A: 99, B: 100 },
  { subject: '研发', A: 85, B: 90 },
  { subject: '市场', A: 65, B: 85 },
];

const DEFAULT_AREA_DATA = [
  { name: 'Q1', value: 4000, value2: 2400 },
  { name: 'Q2', value: 3000, value2: 1398 },
  { name: 'Q3', value: 2000, value2: 5800 },
  { name: 'Q4', value: 2780, value2: 3908 },
  { name: 'Q5', value: 1890, value2: 4800 },
  { name: 'Q6', value: 2390, value2: 3800 },
];

const DEFAULT_TABLE_DATA = [
  { id: '1', name: '产品A', sales: 1234, growth: '12.5%', status: '活跃' },
  { id: '2', name: '产品B', sales: 2341, growth: '8.2%', status: '活跃' },
  { id: '3', name: '产品C', sales: 987, growth: '-3.1%', status: '暂停' },
  { id: '4', name: '产品D', sales: 3456, growth: '22.1%', status: '活跃' },
  { id: '5', name: '产品E', sales: 1890, growth: '5.7%', status: '审核' },
];

function getDefaultConfig(type: ComponentType): ComponentConfig {
  switch (type) {
    case 'bar-chart':
      return {
        barWidth: 15,
        barGap: 4,
        legendPosition: 'bottom' as const,
        margin: { top: 20, right: 30, bottom: 40, left: 20 },
        colors: ['#3b82f6', '#60a5fa'],
        data: DEFAULT_BAR_DATA,
        dataKeys: ['value', 'value2'],
        xAxisKey: 'name',
        gridConfig: { show: true, color: '#d0d0d0', lineWidth: 1, lineStyle: 'dashed' as const, opacity: 0.5 },
      };
    case 'line-chart':
      return {
        smooth: true,
        showDot: true,
        legendPosition: 'bottom' as const,
        colors: ['#22c55e', '#a3e635'],
        data: DEFAULT_LINE_DATA,
        dataKeys: ['value', 'value2'],
        xAxisKey: 'name',
        gridConfig: { show: true, color: '#d0d0d0', lineWidth: 1, lineStyle: 'dashed' as const, opacity: 0.5 },
      };
    case 'radar-chart':
      return {
        legendPosition: 'bottom' as const,
        colors: ['#8b5cf6', '#c084fc'],
        data: DEFAULT_RADAR_DATA,
        dataKeys: ['A', 'B'],
        subjectKey: 'subject',
        gridConfig: { show: true, color: '#d0d0d0', lineWidth: 1, lineStyle: 'dashed' as const, opacity: 0.5 },
      };
    case 'area-chart':
      return {
        smooth: true,
        legendPosition: 'bottom' as const,
        colors: ['#f59e0b', '#fb923c'],
        data: DEFAULT_AREA_DATA,
        dataKeys: ['value', 'value2'],
        xAxisKey: 'name',
        gridConfig: { show: true, color: '#d0d0d0', lineWidth: 1, lineStyle: 'dashed' as const, opacity: 0.5 },
      };
    case 'table':
      return {
        columns: [
          { key: 'id', title: 'ID', width: 60 },
          { key: 'name', title: '名称' },
          { key: 'sales', title: '销量' },
          { key: 'growth', title: '增长率' },
          { key: 'status', title: '状态' },
        ],
        data: DEFAULT_TABLE_DATA,
        showHeader: true,
        striped: true,
        bordered: false,
      };
    case 'search':
      return { placeholder: '搜索...' };
    case 'select':
      return {
        options: ['选项一', '选项二', '选项三'],
        placeholder: '请选择',
        defaultValue: '',
      };
    case 'text':
      return {
        content: '双击编辑文本内容',
        fontSize: 16,
        fontWeight: 400,
        fontFamily: 'Inter, PingFang SC, Microsoft YaHei, sans-serif',
        color: '#374151',
        align: 'left',
      };
    case 'date':
      return { format: 'YYYY-MM-DD', placeholder: '选择日期' };
    case 'button':
      return { text: '按钮', variant: 'default' as const, size: 'md' as const };
    case 'tabs':
      return { tabs: [{ name: '标签一', children: [] }, { name: '标签二', children: [] }, { name: '标签三', children: [] }], activeTab: 0, title: '', titlePosition: 'top' as const, titleMargin: { top: 4, right: 8, bottom: 4, left: 8 } };
    case 'container':
      return {
        title: '容器',
        showTitle: true,
        titleFontSize: 14,
        titleColor: '#1f2937',
        titleAlign: 'left' as const,
        titleBackground: '#f9fafb',
        titleHeight: 32,
        background: '#ffffff',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        borderRadius: 4,
        padding: 8,
        children: [],
      };
    case 'image':
      return { src: '', alt: '', link: '', objectFit: 'contain' as const };
    case 'gauge-chart':
      return {
        value: 75,
        min: 0,
        max: 100,
        title: '完成度',
        unit: '%',
        colors: ['#3b82f6', '#e5e7eb'],
        showValue: true,
        startAngle: 0,
        endAngle: 180,
      };
    case 'donut-chart':
      return {
        data: [
          { name: '分类A', value: 400, color: '#3b82f6' },
          { name: '分类B', value: 300, color: '#22c55e' },
          { name: '分类C', value: 200, color: '#f59e0b' },
          { name: '分类D', value: 100, color: '#ef4444' },
        ],
        innerRadius: 60,
        outerRadius: 80,
        showLabel: true,
        showLegend: true,
        legendPosition: 'bottom',
        centerText: '总计',
        centerValue: '',
        showCenterText: true,
        centerTextFontSize: 14,
        centerTextColor: '#94a3b8',
        centerTextFontFamily: '',
        centerTextFontWeight: 400,
        centerTextOpacity: 1,
        showCenterValue: true,
        centerValueFontSize: 24,
        centerValueColor: '#e2e8f0',
        centerValueFontFamily: '',
        centerValueFontWeight: 700,
        centerValueOpacity: 1,
      };
    case 'pie-chart':
      return {
        data: [
          { name: '分类A', value: 400, color: '#3b82f6' },
          { name: '分类B', value: 300, color: '#22c55e' },
          { name: '分类C', value: 200, color: '#f59e0b' },
          { name: '分类D', value: 100, color: '#ef4444' },
        ],
        showLegend: true,
        legendPosition: 'bottom',
        showLabel: true,
        showPercentage: true,
        innerRadius: 0,
        outerRadius: 80,
      };
    case 'stacked-bar-chart':
      return {
        data: DEFAULT_BAR_DATA,
        dataKeys: ['value', 'value2'],
        xAxisKey: 'name',
        colors: ['#3b82f6', '#22c55e'],
        legendPosition: 'bottom',
        gridConfig: { show: true, color: '#d0d0d0', lineWidth: 1, lineStyle: 'dashed' as const, opacity: 0.5 },
      };
    case 'rose-chart':
      return {
        data: [
          { name: '分类A', value: 400, color: '#3b82f6' },
          { name: '分类B', value: 300, color: '#22c55e' },
          { name: '分类C', value: 200, color: '#f59e0b' },
          { name: '分类D', value: 100, color: '#ef4444' },
        ],
        roseType: 'radius',
        showLegend: true,
        legendPosition: 'bottom',
        showLabel: true,
        innerRadius: 0,
        outerRadius: 80,
      };
    case 'number-card':
      return {
        title: '总销售额',
        value: 1234567,
        prefix: '¥',
        suffix: '',
        decimals: 2,
        fontSize: 48,
        color: '#3b82f6',
        animation: true,
        animationDuration: 2000,
      };
    case 'progress':
      return {
        value: 68,
        max: 100,
        type: 'line',
        color: '#3b82f6',
        trackColor: '#e5e7eb',
        showLabel: true,
        strokeWidth: 8,
      };
    case 'scroll-list':
      return {
        data: DEFAULT_TABLE_DATA,
        displayField: 'name',
        valueField: 'id',
        scrollSpeed: 50,
        itemHeight: 40,
        showIndex: true,
      };
    case 'metric-group':
      return {
        metrics: [
          { label: '总销售额', value: 1234567, unit: '¥', color: '#3b82f6', trend: 'up', trendValue: 12.5 },
          { label: '订单数', value: 8846, unit: '单', color: '#22c55e', trend: 'up', trendValue: 8.2 },
          { label: '客单价', value: 139, unit: '¥', color: '#f59e0b', trend: 'down', trendValue: 3.1 },
          { label: '转化率', value: 23.5, unit: '%', color: '#ef4444', trend: 'stable', trendValue: 0 },
        ],
        layout: 'grid',
        columns: 2,
      };
    case 'border-decoration':
      return {
        borderType: 'solid',
        borderColor: '#3b82f6',
        borderWidth: 2,
        borderRadius: 8,
        gradientColors: ['#3b82f6', '#22c55e'],
        glowColor: '#3b82f6',
        glowSize: 10,
      };
    case 'divider':
      return {
        type: 'horizontal',
        lineStyle: 'solid',
        color: '#e5e7eb',
        thickness: 1,
        text: '',
        textPosition: 'center',
      };
    case 'icon':
      return {
        iconName: 'star',
        size: 32,
        color: '#f59e0b',
        rotation: 0,
      };
    case 'title-bar':
      return {
        title: '标题',
        subtitle: '',
        titleFontSize: 18,
        subtitleFontSize: 14,
        titleColor: '#1f2937',
        subtitleColor: '#6b7280',
        alignment: 'left',
        showDivider: true,
        dividerColor: '#3b82f6',
      };
    case 'filter':
      return {
        label: '筛选',
        options: [
          { label: '全部', value: 'all' },
          { label: '选项一', value: 'option1' },
          { label: '选项二', value: 'option2' },
        ],
        defaultValue: 'all',
        placeholder: '请选择',
        multiple: false,
        searchable: true,
        showSelectAll: true,
        // 样式配置（来自002大屏）
        inputBorderColor: '#e0e0e0',
        inputBackgroundColor: '#dfdddd',
        inputTextColor: '#cad3e7',
        minWidth: 100,
        backgroundColor: '#cfb9b9',
        inputPadding: 5,
        inputPaddingIndependent: false,
        contentFontSize: 12,
        labelFontSize: 12,
        paddingIndependent: false,
        inputBorderWidth: 0,
        inputPaddingRight: 0,
        inputPaddingTop: 0,
        inputPaddingBottom: 0,
        inputPaddingLeft: 5,
        labelBold: false,
        backgroundOpacity: 0,
        inputBackgroundOpacity: 0,
        borderColor: '#0e56c4',
        borderOpacity: 1,
        labelColor: '#000000',
        contentColor: '#000000',
        minHeight: 32,
        inputHeight: 30,
        inputWidth: 200,
        padding: 0,
        borderWidth: 0,
        showBorder: false,
      };
    case 'date-range':
      return {
        label: '日期范围',
        format: 'YYYY-MM-DD',
        startDate: '',
        endDate: '',
        quickOptions: ['今天', '本周', '本月', '本年'],
        // 样式配置（来自002大屏）
        dynamicTime: {
          enabled: true,
          preset: 'custom'
        },
        backgroundOpacity: 0,
        borderColor: '#357be3',
        borderWidth: 0,
        inputBackgroundColor: '#dfdddd',
        inputBorderColor: '#ffffff',
        backgroundColor: 'transparent',
        labelFontSize: 12,
        contentFontSize: 12,
        borderOpacity: 0,
        inputBackgroundOpacity: 0,
        inputPadding: 0,
        inputPaddingIndependent: false,
        inputPaddingTop: 0,
        inputPaddingRight: 0,
        inputPaddingLeft: 0,
        inputPaddingBottom: 0,
        inputWidth: 120,
        inputHeight: 30,
        minHeight: 32,
        inputBorderWidth: 0,
        paddingIndependent: false,
        paddingLeft: 0,
        padding: 0,
      };
    case 'cascader':
      return {
        label: '级联选择',
        options: [
          {
            label: '浙江省',
            value: 'zhejiang',
            children: [
              { label: '杭州市', value: 'hangzhou' },
              { label: '宁波市', value: 'ningbo' },
            ],
          },
          {
            label: '江苏省',
            value: 'jiangsu',
            children: [
              { label: '南京市', value: 'nanjing' },
              { label: '苏州市', value: 'suzhou' },
            ],
          },
        ],
        placeholder: '请选择',
        changeOnSelect: false,
      };
    case 'switch':
      return {
        label: '开关',
        defaultValue: false,
        activeText: '启用',
        inactiveText: '禁用',
        activeColor: '#3b82f6',
        inactiveColor: '#d1d5db',
      };
    case 'slider':
      return {
        label: '滑块',
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 50,
        showValue: true,
        showInput: false,
        color: '#3b82f6',
      };
    case 'ranking':
      return {
        dataSource: { type: 'table', tableConfig: { tableId: '', xAxisField: '', yAxisFields: [] } },
        nameField: '',
        valueField: '',
        imageField: '',
        sortOrder: 'desc',
        displayCount: 10,
        showRank: true,
        rankPrefix: '',
        autoScroll: false,
        scrollSpeed: 30,
        rankStyle: { fontSize: 14, color: '#6b7280', opacity: 1, fontWeight: 600, width: 40, topCount: 3, topColors: ['#ef4444', '#f97316', '#eab308'] },
        imageStyle: { show: true, width: 40, height: 40, borderRadius: 4, borderWidth: 0, borderColor: '#e5e7eb' },
        nameStyle: { fontSize: 14, color: '#111827', opacity: 1, fontWeight: 400, maxWidth: 200 },
        valueStyle: { fontSize: 14, color: '#111827', opacity: 1, fontWeight: 600, align: 'right', decimals: 0, prefix: '', suffix: '' },
        progressBarStyle: { show: true, height: 6, backgroundColor: '#e5e7eb', backgroundOpacity: 1, barColor: '#3b82f6', barOpacity: 1, borderRadius: 3, gradient: false, gradientColors: ['#3b82f6', '#8b5cf6'] },
        rowStyle: { height: 48, gap: 4, padding: 8, backgroundColor: '#ffffff', backgroundOpacity: 1, borderBottom: true, borderBottomColor: '#f3f4f6', borderBottomOpacity: 1 },
        containerStyle: { backgroundColor: '#ffffff', backgroundOpacity: 1, borderRadius: 8, padding: 12, borderWidth: 0, borderColor: '#e5e7eb', borderOpacity: 1 },
      };
    default:
      return { content: '组件', fontSize: 14, fontWeight: 400, fontFamily: 'Inter, PingFang SC, Microsoft YaHei, sans-serif', color: '#374151', align: 'left' as const };
  }
}

function getDefaultSize(type: ComponentType): Size {
  switch (type) {
    case 'bar-chart':
    case 'line-chart':
    case 'radar-chart':
    case 'area-chart':
    case 'stacked-bar-chart':
      return { width: 480, height: 320 };
    case 'table':
      return { width: 520, height: 280 };
    case 'search':
      return { width: 280, height: 40 };
    case 'select':
      return { width: 200, height: 40 };
    case 'text':
      return { width: 240, height: 40 };
    case 'date':
      return { width: 200, height: 40 };
    case 'button':
      return { width: 120, height: 40 };
    case 'tabs':
      return { width: 360, height: 200 };
    case 'container':
      return { width: 400, height: 300 };
    case 'image':
      return { width: 300, height: 200 };
    case 'gauge-chart':
    case 'donut-chart':
    case 'pie-chart':
    case 'rose-chart':
      return { width: 300, height: 250 };
    case 'number-card':
      return { width: 240, height: 120 };
    case 'progress':
      return { width: 300, height: 40 };
    case 'scroll-list':
      return { width: 300, height: 400 };
    case 'metric-group':
      return { width: 600, height: 200 };
    case 'border-decoration':
      return { width: 400, height: 300 };
    case 'divider':
      return { width: 400, height: 2 };
    case 'icon':
      return { width: 64, height: 64 };
    case 'title-bar':
      return { width: 400, height: 60 };
    case 'filter':
    case 'date-range':
      return { width: 240, height: 32 };
    case 'cascader':
      return { width: 240, height: 40 };
    case 'switch':
      return { width: 120, height: 40 };
    case 'slider':
      return { width: 300, height: 40 };
    case 'ranking':
      return { width: 300, height: 400 };
    default:
      return { width: 200, height: 100 };
  }
}

const COMPONENT_NAMES: Record<ComponentType, string> = {
  'bar-chart': '柱状图',
  'line-chart': '折线图',
  'radar-chart': '雷达图',
  'area-chart': '面积图',
  'gauge-chart': '仪表盘',
  'donut-chart': '环形图',
  'pie-chart': '饼图',
  'stacked-bar-chart': '堆叠柱状图',
  'rose-chart': '玫瑰图',
  'number-card': '数字翻牌器',
  'progress': '进度条',
  'scroll-list': '滚动列表',
  'metric-group': '指标组',
  'border-decoration': '边框装饰',
  'divider': '分割线',
  'icon': '图标',
  'title-bar': '标题栏',
  'filter': '筛选器',
  'date-range': '日期范围',
  'ranking': '排行榜',
  'cascader': '级联选择',
  'switch': '开关',
  'slider': '滑块',
  table: '表格',
  search: '搜索框',
  select: '下拉框',
  text: '文本',
  date: '日期',
  button: '按钮',
  tabs: '多标签页',
  container: '容器',
  image: '图片',
};

const MAX_HISTORY = 50;

interface DesignerActions {
  // Core actions
  addComponent: (type: ComponentType, parentId?: string, parentTab?: number) => void;
  removeComponent: (id: string) => void;
  removeComponents: (ids: string[]) => void;
  selectComponent: (id: string | null) => void;
  selectComponents: (ids: string[]) => void;
  toggleSelectComponent: (id: string) => void;
  updateComponentPosition: (id: string, position: Position, record?: boolean) => void;
  updateComponentSize: (id: string, size: Size, record?: boolean) => void;
  updateComponentConfig: (id: string, config: Partial<ComponentConfig>) => void;
  updateChartStyle: (id: string, style: Partial<ChartStyle>) => void;
  updateAxisConfig: (id: string, config: Partial<AxisConfig>) => void;
  updatePageConfig: (config: Partial<PageConfig>) => void;
  setPageConfig: (config: PageConfig) => void;
  setComponents: (components: DesignerComponent[]) => void;
  setActivePanel: (panel: 'components' | 'layers' | null) => void;
  togglePageSettings: () => void;
  togglePreview: () => void;
  setGlobalFilter: (componentId: string, value: any) => void;
  clearGlobalFilter: (componentId: string) => void;
  clearAllFilters: () => void;
  setZoom: (zoom: number) => void;
  toggleComponentVisibility: (id: string) => void;
  duplicateComponent: (id: string) => void;
  duplicateComponents: (ids: string[]) => void;
  getSelectedComponent: () => DesignerComponent | null;
  
  // Tab child management
  addChildToTab: (parentId: string, tabIndex: number, childId: string) => void;
  removeChildFromTab: (parentId: string, tabIndex: number, childId: string) => void;
  setTabActiveTab: (tabId: string, activeTab: number) => void;
  addTab: (tabId: string) => void;
  removeTab: (tabId: string, tabIndex: number) => void;
  renameTab: (tabId: string, tabIndex: number, name: string) => void;
  updateTabsTitle: (tabId: string, title: string) => void;
  updateTabsTitlePosition: (tabId: string, position: 'top' | 'bottom' | 'left' | 'right') => void;
  updateTabsTitleMargin: (tabId: string, margin: { top: number; right: number; bottom: number; left: number }) => void;
  
  // Container child management
  addChildToContainer: (containerId: string, childId: string) => void;
  removeChildFromContainer: (containerId: string, childId: string) => void;
  
  // Layer management
  moveLayerUp: (id: string) => void;
  moveLayerDown: (id: string) => void;
  moveToFront: (id: string) => void;
  moveToBack: (id: string) => void;
  
  // Alignment
  alignLeft: () => void;
  alignRight: () => void;
  alignTop: () => void;
  alignBottom: () => void;
  alignCenterH: () => void;
  alignCenterV: () => void;
  distributeH: () => void;
  distributeV: () => void;
  
  // Group
  groupComponents: () => void;
  ungroupComponents: () => void;
  
  // History
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  recordHistory: () => void;
  
  // Clipboard
  copyComponents: () => void;
  pasteComponents: () => void;
}

const initialState: DesignerState = {
  components: [],
  selectedId: null,
  selectedIds: [],
  editingId: null,
  pageConfig: {
    width: 1920,
    height: 1080,
    backgroundType: 'color',
    backgroundColor: '#ffffff',
    backgroundImage: '',
    backgroundMode: 'stretch',
    backgroundOpacity: 1,
    showGrid: true,
    gridSize: 10,
    gridColor: '#d0d0d0',
    gridOpacity: 0.1,
    gridLineStyle: 'dashed',
    gridLineWidth: 1,
    componentSpacing: 8, // 默认组件间距 8px
  },
  activePanel: null,  // 默认隐藏所有面板
  showPageSettings: true,
  isPreview: false,
  zoom: 1,
  history: [],
  historyIndex: -1,
  isRestoring: false,
  globalFilters: {},
};

// Clipboard storage (module-level)
let clipboard: DesignerComponent[] = [];

export const useDesignerStore = create<DesignerState & DesignerActions>((set, get) => ({
  ...initialState,

  // ===== History Management =====
  recordHistory: () => {
    const state = get();
    if (state.isRestoring) return;
    
    const entry: HistoryEntry = {
      components: JSON.parse(JSON.stringify(state.components)),
      pageConfig: JSON.parse(JSON.stringify(state.pageConfig)),
    };
    
    // Remove any future history if we're not at the end
    const newHistory = state.history.slice(0, state.historyIndex + 1);
    newHistory.push(entry);
    
    // Limit history size
    if (newHistory.length > MAX_HISTORY) {
      newHistory.shift();
    }
    
    set({
      history: newHistory,
      historyIndex: newHistory.length - 1,
    });
    
    // 自动保存到 localStorage
    const dashboardId = window.location.pathname.split('/').pop();
    if (dashboardId) {
      const saveData = {
        components: state.components,
        pageConfig: state.pageConfig,
        timestamp: Date.now(),
      };
      localStorage.setItem(`dashboard_${dashboardId}`, JSON.stringify(saveData));
    }
  },

  undo: () => {
    const state = get();
    if (state.historyIndex <= 0) return;
    
    const newIndex = state.historyIndex - 1;
    const entry = state.history[newIndex];
    if (!entry) return;
    
    set({
      components: JSON.parse(JSON.stringify(entry.components)),
      pageConfig: JSON.parse(JSON.stringify(entry.pageConfig)),
      historyIndex: newIndex,
      isRestoring: true,
      selectedId: null,
      selectedIds: [],
    });
    
    // Reset isRestoring after state update
    setTimeout(() => set({ isRestoring: false }), 0);
  },

  redo: () => {
    const state = get();
    if (state.historyIndex >= state.history.length - 1) return;
    
    const newIndex = state.historyIndex + 1;
    const entry = state.history[newIndex];
    if (!entry) return;
    
    set({
      components: JSON.parse(JSON.stringify(entry.components)),
      pageConfig: JSON.parse(JSON.stringify(entry.pageConfig)),
      historyIndex: newIndex,
      isRestoring: true,
      selectedId: null,
      selectedIds: [],
    });
    
    setTimeout(() => set({ isRestoring: false }), 0);
  },

  canUndo: () => {
    const state = get();
    return state.historyIndex > 0;
  },

  canRedo: () => {
    const state = get();
    return state.historyIndex < state.history.length - 1;
  },

  // ===== Component Management =====
  addComponent: (type: ComponentType, parentId?: string, parentTab?: number) => {
    const id = generateId();
    const existingCount = get().components.filter((c) => c.type === type).length;
    const name = `${COMPONENT_NAMES[type]}${existingCount > 0 ? ` ${existingCount + 1}` : ''}`;
    const lightBgTypes: ComponentType[] = ['select', 'text', 'date', 'search', 'date-range', 'filter'];
    const isLightBgType = lightBgTypes.includes(type);
    const defaultStyle: ChartStyle = isLightBgType
      ? { ...DEFAULT_CHART_STYLE, backgroundColor: '#f5f5f7', padding: 0, borderWidth: 0, backgroundOpacity: 0, borderOpacity: 0 }
      : { ...DEFAULT_CHART_STYLE };

    // 计算画布中心位置作为默认位置
    const canvasWidth = 1920;
    const canvasHeight = 1080;
    const defaultSize = getDefaultSize(type);
    
    // 新组件始终添加到顶层，不设置 parentId
    // 只有明确传入 parentId 时才设置为子组件
    let centerX = (canvasWidth - defaultSize.width) / 2;
    let centerY = (canvasHeight - defaultSize.height) / 2;
    
    // 如果没有指定 parentId，确保组件在顶层
    // 如果指定了 parentId，则使用传入的参数
    const finalParentId = parentId || undefined;
    const finalParentTab = parentTab;

    // 文本类组件默认不应用悬停效果，避免编辑后出现阴影
    const noHoverTypes: ComponentType[] = ['text', 'date', 'button', 'search', 'select'];
    const componentStyle = noHoverTypes.includes(type)
      ? { ...defaultStyle, hoverEffect: 'none' as const }
      : defaultStyle;

    const newComponent: DesignerComponent = {
      id,
      type,
      position: { x: centerX, y: centerY },
      size: defaultSize,
      config: getDefaultConfig(type),
      chartStyle: componentStyle,
      axisConfig: { ...DEFAULT_AXIS_CONFIG },
      visible: true,
      locked: false,
      name,
      ...(finalParentId && { parentId: finalParentId }),
      ...(finalParentTab !== undefined && { parentTab: finalParentTab }),
    };
    
    // 如果是图表组件，自动关联所有已存在的交互组件（筛选器/日期范围）
    const chartTypes: ComponentType[] = ['bar-chart', 'line-chart', 'radar-chart', 'area-chart', 'stacked-bar-chart', 'pie-chart', 'donut-chart', 'rose-chart', 'table', 'number-card', 'progress', 'scroll-list', 'metric-group'];
    const interactiveTypes: ComponentType[] = ['filter', 'date-range'];
    
    let updatedComponents = [...get().components, newComponent];
    
    if (chartTypes.includes(type)) {
      // 找到所有已存在的交互组件，把新组件ID加到它们的 linkedComponents 中
      updatedComponents = updatedComponents.map(comp => {
        if (interactiveTypes.includes(comp.type)) {
          const config = comp.config as any;
          const currentLinked = config.linkedComponents || [];
          if (!currentLinked.includes(id)) {
            return {
              ...comp,
              config: {
                ...config,
                linkedComponents: [...currentLinked, id]
              }
            };
          }
        }
        return comp;
      });
    }
    
    set((state) => ({
      components: updatedComponents,
      selectedId: id,
      selectedIds: [id],
    }));
    
    get().recordHistory();
  },

  removeComponent: (id: string) => {
    set((state) => ({
      components: state.components.filter((c) => c.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
      selectedIds: state.selectedIds.filter(sid => sid !== id),
    }));
    get().recordHistory();
  },

  removeComponents: (ids: string[]) => {
    const idSet = new Set(ids);
    set((state) => ({
      components: state.components.filter((c) => !idSet.has(c.id)),
      selectedId: state.selectedId && idSet.has(state.selectedId) ? null : state.selectedId,
      selectedIds: state.selectedIds.filter(sid => !idSet.has(sid)),
    }));
    get().recordHistory();
  },

  selectComponent: (id: string | null) => {
    set({ 
      selectedId: id,
      selectedIds: id ? [id] : [],
    });
  },

  selectComponents: (ids: string[]) => {
    set({
      selectedId: ids.length === 1 ? ids[0] : null,
      selectedIds: ids,
    });
  },

  toggleSelectComponent: (id: string) => {
    const state = get();
    const isSelected = state.selectedIds.includes(id);
    
    if (isSelected) {
      const newIds = state.selectedIds.filter(sid => sid !== id);
      set({
        selectedId: newIds.length === 1 ? newIds[0] : null,
        selectedIds: newIds,
      });
    } else {
      const newIds = [...state.selectedIds, id];
      set({
        selectedId: null,
        selectedIds: newIds,
      });
    }
  },

  updateComponentPosition: (id: string, position: Position, record = true) => {
    set((state) => ({
      components: state.components.map((c) =>
        c.id === id ? { ...c, position } : c
      ),
    }));
    if (record) get().recordHistory();
  },

  updateComponentSize: (id: string, size: Size, record = true) => {
    set((state) => ({
      components: state.components.map((c) =>
        c.id === id ? { ...c, size } : c
      ),
    }));
    if (record) get().recordHistory();
  },

  updateComponentConfig: (id: string, config: Partial<ComponentConfig>) => {
    set((state) => ({
      components: state.components.map((c) =>
        c.id === id ? { ...c, config: { ...c.config, ...config } as ComponentConfig } : c
      ),
    }));
    get().recordHistory();
  },

  updateChartStyle: (id: string, style: Partial<ChartStyle>) => {
    set((state) => ({
      components: state.components.map((c) =>
        c.id === id ? { ...c, chartStyle: { ...c.chartStyle, ...style } } : c
      ),
    }));
    get().recordHistory();
  },

  updateAxisConfig: (id: string, config: Partial<AxisConfig>) => {
    set((state) => ({
      components: state.components.map((c) =>
        c.id === id ? { ...c, axisConfig: { ...c.axisConfig, ...config } } : c
      ),
    }));
    get().recordHistory();
  },

  updatePageConfig: (config: Partial<PageConfig>) => {
    set((state) => ({
      pageConfig: { ...state.pageConfig, ...config },
    }));
    get().recordHistory();
  },

  setPageConfig: (config: PageConfig) => {
    set({ pageConfig: config });
    get().recordHistory();
  },

  setComponents: (components: DesignerComponent[]) => {
    set({ components });
    get().recordHistory();
  },

  setActivePanel: (panel: 'components' | 'layers' | null) => {
    set((state) => ({
      activePanel: state.activePanel === panel ? null : panel,
      showPageSettings: false,
    }));
  },

  togglePageSettings: () => {
    set((state) => ({
      showPageSettings: !state.showPageSettings,
      selectedId: null,
      selectedIds: [],
    }));
  },

  togglePreview: () => {
    set((state) => ({ isPreview: !state.isPreview }));
  },

  setGlobalFilter: (componentId: string, value: any) => {
    set((state) => ({
      globalFilters: {
        ...state.globalFilters,
        [componentId]: value,
      },
    }));
  },

  clearGlobalFilter: (componentId: string) => {
    set((state) => {
      const newFilters = { ...state.globalFilters };
      delete newFilters[componentId];
      return { globalFilters: newFilters };
    });
  },

  clearAllFilters: () => {
    set({ globalFilters: {} });
  },

  setZoom: (zoom: number) => {
    set({ zoom: Math.max(0.1, Math.min(2, zoom)) });
  },

  toggleComponentVisibility: (id: string) => {
    set((state) => ({
      components: state.components.map((c) =>
        c.id === id ? { ...c, visible: !c.visible } : c
      ),
    }));
    get().recordHistory();
  },

  duplicateComponent: (id: string) => {
    const comp = get().components.find((c) => c.id === id);
    if (!comp) return;
    const newId = generateId();
    const newComp: DesignerComponent = {
      ...JSON.parse(JSON.stringify(comp)),
      id: newId,
      name: `${comp.name} 副本`,
      position: { x: comp.position.x + 20, y: comp.position.y + 20 },
    };
    set((state) => ({
      components: [...state.components, newComp],
      selectedId: newId,
      selectedIds: [newId],
    }));
    get().recordHistory();
  },

  duplicateComponents: (ids: string[]) => {
    const state = get();
    const newComponents: DesignerComponent[] = [];
    const newIds: string[] = [];
    
    for (const id of ids) {
      const comp = state.components.find((c) => c.id === id);
      if (!comp) continue;
      
      const newId = generateId();
      const newComp: DesignerComponent = {
        ...JSON.parse(JSON.stringify(comp)),
        id: newId,
        name: `${comp.name} 副本`,
        position: { x: comp.position.x + 20, y: comp.position.y + 20 },
      };
      newComponents.push(newComp);
      newIds.push(newId);
    }
    
    set((state) => ({
      components: [...state.components, ...newComponents],
      selectedId: newIds.length === 1 ? newIds[0] : null,
      selectedIds: newIds,
    }));
    get().recordHistory();
  },

  getSelectedComponent: () => {
    const state = get();
    return state.components.find((c) => c.id === state.selectedId) || null;
  },

  // ===== Tab Child Management =====
  addChildToTab: (parentId: string, tabIndex: number, childId: string) => {
    set((state) => ({
      components: state.components.map((c) => {
        if (c.id === childId) {
          return { ...c, parentId, parentTab: tabIndex };
        }
        if (c.id === parentId && c.type === 'tabs') {
          const config = c.config as TabsConfig;
          const newTabs = [...config.tabs];
          if (newTabs[tabIndex]) {
            const children = newTabs[tabIndex].children || [];
            if (!children.includes(childId)) {
              newTabs[tabIndex] = { ...newTabs[tabIndex], children: [...children, childId] };
            }
          }
          return { ...c, config: { ...config, tabs: newTabs } as ComponentConfig };
        }
        return c;
      }),
    }));
    get().recordHistory();
  },

  removeChildFromTab: (parentId: string, tabIndex: number, childId: string) => {
    set((state) => ({
      components: state.components.map((c) => {
        if (c.id === childId) {
          return { ...c, parentId: undefined, parentTab: undefined };
        }
        if (c.id === parentId && c.type === 'tabs') {
          const config = c.config as TabsConfig;
          const newTabs = [...config.tabs];
          if (newTabs[tabIndex]) {
            const children = newTabs[tabIndex].children || [];
            newTabs[tabIndex] = { ...newTabs[tabIndex], children: children.filter(id => id !== childId) };
          }
          return { ...c, config: { ...config, tabs: newTabs } as ComponentConfig };
        }
        return c;
      }),
    }));
    get().recordHistory();
  },

  setTabActiveTab: (tabId: string, activeTab: number) => {
    set((state) => ({
      components: state.components.map((c) => {
        if (c.id === tabId && c.type === 'tabs') {
          const config = c.config as TabsConfig;
          return { ...c, config: { ...config, activeTab } as ComponentConfig };
        }
        return c;
      }),
    }));
  },

  addTab: (tabId: string) => {
    set((state) => ({
      components: state.components.map((c) => {
        if (c.id === tabId && c.type === 'tabs') {
          const config = c.config as TabsConfig;
          const newTabName = `标签${config.tabs.length + 1}`;
          const newTabs = [...config.tabs, { name: newTabName, children: [] }];
          return { ...c, config: { ...config, tabs: newTabs } as ComponentConfig };
        }
        return c;
      }),
    }));
    get().recordHistory();
  },

  removeTab: (tabId: string, tabIndex: number) => {
    set((state) => {
      const tabComp = state.components.find((c) => c.id === tabId && c.type === 'tabs');
      if (!tabComp) return state;
      const config = tabComp.config as TabsConfig;
      if (config.tabs.length <= 1) return state;

      const removedTab = config.tabs[tabIndex];
      const childIdsToRemove = removedTab?.children || [];

      return {
        components: state.components
          .filter((c) => !childIdsToRemove.includes(c.id))
          .map((c) => {
            if (c.id === tabId && c.type === 'tabs') {
              const newTabs = config.tabs.filter((_, i) => i !== tabIndex);
              const newActiveTab = config.activeTab >= newTabs.length ? newTabs.length - 1 : config.activeTab;
              return { ...c, config: { ...config, tabs: newTabs, activeTab: Math.max(0, newActiveTab) } as ComponentConfig };
            }
            // Update parentTab index for remaining children of this tab
            if (c.parentId === tabId && c.parentTab !== undefined && c.parentTab > tabIndex) {
              return { ...c, parentTab: c.parentTab - 1 };
            }
            return c;
          }),
      };
    });
    get().recordHistory();
  },

  renameTab: (tabId: string, tabIndex: number, name: string) => {
    set((state) => ({
      components: state.components.map((c) => {
        if (c.id === tabId && c.type === 'tabs') {
          const config = c.config as TabsConfig;
          const newTabs = [...config.tabs];
          if (newTabs[tabIndex]) {
            newTabs[tabIndex] = { ...newTabs[tabIndex], name };
          }
          return { ...c, config: { ...config, tabs: newTabs } as ComponentConfig };
        }
        return c;
      }),
    }));
    get().recordHistory();
  },

  updateTabsTitle: (tabId: string, title: string) => {
    set((state) => ({
      components: state.components.map((c) => {
        if (c.id === tabId && c.type === 'tabs') {
          const config = c.config as TabsConfig;
          return { ...c, config: { ...config, title } as ComponentConfig };
        }
        return c;
      }),
    }));
    get().recordHistory();
  },

  updateTabsTitlePosition: (tabId: string, position: 'top' | 'bottom' | 'left' | 'right') => {
    set((state) => ({
      components: state.components.map((c) => {
        if (c.id === tabId && c.type === 'tabs') {
          const config = c.config as TabsConfig;
          return { ...c, config: { ...config, titlePosition: position } as ComponentConfig };
        }
        return c;
      }),
    }));
    get().recordHistory();
  },

  updateTabsTitleMargin: (tabId: string, margin: { top: number; right: number; bottom: number; left: number }) => {
    set((state) => ({
      components: state.components.map((c) => {
        if (c.id === tabId && c.type === 'tabs') {
          const config = c.config as TabsConfig;
          return { ...c, config: { ...config, titleMargin: margin } as ComponentConfig };
        }
        return c;
      }),
    }));
    get().recordHistory();
  },

  // ===== Container Child Management =====
  addChildToContainer: (containerId: string, childId: string) => {
    set((state) => ({
      components: state.components.map((c) => {
        if (c.id === childId) {
          return { ...c, parentId: containerId, parentTab: undefined };
        }
        if (c.id === containerId && c.type === 'container') {
          const config = c.config as ContainerConfig;
          if (!config.children.includes(childId)) {
            return { ...c, config: { ...config, children: [...config.children, childId] } as ComponentConfig };
          }
        }
        return c;
      }),
    }));
    get().recordHistory();
  },

  removeChildFromContainer: (containerId: string, childId: string) => {
    set((state) => ({
      components: state.components.map((c) => {
        if (c.id === childId) {
          return { ...c, parentId: undefined, parentTab: undefined };
        }
        if (c.id === containerId && c.type === 'container') {
          const config = c.config as ContainerConfig;
          return { ...c, config: { ...config, children: config.children.filter(id => id !== childId) } as ComponentConfig };
        }
        return c;
      }),
    }));
    get().recordHistory();
  },

  // ===== Layer Management =====
  moveLayerUp: (id: string) => {
    set((state) => {
      const index = state.components.findIndex(c => c.id === id);
      if (index === -1 || index >= state.components.length - 1) return state;
      
      const newComponents = [...state.components];
      [newComponents[index], newComponents[index + 1]] = [newComponents[index + 1], newComponents[index]];
      return { components: newComponents };
    });
    get().recordHistory();
  },

  moveLayerDown: (id: string) => {
    set((state) => {
      const index = state.components.findIndex(c => c.id === id);
      if (index <= 0) return state;
      
      const newComponents = [...state.components];
      [newComponents[index], newComponents[index - 1]] = [newComponents[index - 1], newComponents[index]];
      return { components: newComponents };
    });
    get().recordHistory();
  },

  moveToFront: (id: string) => {
    set((state) => {
      const index = state.components.findIndex(c => c.id === id);
      if (index === -1 || index === state.components.length - 1) return state;
      
      const newComponents = [...state.components];
      const [comp] = newComponents.splice(index, 1);
      newComponents.push(comp);
      return { components: newComponents };
    });
    get().recordHistory();
  },

  moveToBack: (id: string) => {
    set((state) => {
      const index = state.components.findIndex(c => c.id === id);
      if (index <= 0) return state;
      
      const newComponents = [...state.components];
      const [comp] = newComponents.splice(index, 1);
      newComponents.unshift(comp);
      return { components: newComponents };
    });
    get().recordHistory();
  },

  // ===== Alignment =====
  alignLeft: () => {
    const state = get();
    const ids = state.selectedIds.length > 1 ? state.selectedIds : [];
    if (ids.length < 2) return;
    
    const selectedComps = state.components.filter(c => ids.includes(c.id));
    const minX = Math.min(...selectedComps.map(c => c.position.x));
    
    set((state) => ({
      components: state.components.map(c => 
        ids.includes(c.id) ? { ...c, position: { ...c.position, x: minX } } : c
      ),
    }));
    get().recordHistory();
  },

  alignRight: () => {
    const state = get();
    const ids = state.selectedIds.length > 1 ? state.selectedIds : [];
    if (ids.length < 2) return;
    
    const selectedComps = state.components.filter(c => ids.includes(c.id));
    const maxRight = Math.max(...selectedComps.map(c => c.position.x + c.size.width));
    
    set((state) => ({
      components: state.components.map(c => 
        ids.includes(c.id) ? { ...c, position: { ...c.position, x: maxRight - c.size.width } } : c
      ),
    }));
    get().recordHistory();
  },

  alignTop: () => {
    const state = get();
    const ids = state.selectedIds.length > 1 ? state.selectedIds : [];
    if (ids.length < 2) return;
    
    const selectedComps = state.components.filter(c => ids.includes(c.id));
    const minY = Math.min(...selectedComps.map(c => c.position.y));
    
    set((state) => ({
      components: state.components.map(c => 
        ids.includes(c.id) ? { ...c, position: { ...c.position, y: minY } } : c
      ),
    }));
    get().recordHistory();
  },

  alignBottom: () => {
    const state = get();
    const ids = state.selectedIds.length > 1 ? state.selectedIds : [];
    if (ids.length < 2) return;
    
    const selectedComps = state.components.filter(c => ids.includes(c.id));
    const maxBottom = Math.max(...selectedComps.map(c => c.position.y + c.size.height));
    
    set((state) => ({
      components: state.components.map(c => 
        ids.includes(c.id) ? { ...c, position: { ...c.position, y: maxBottom - c.size.height } } : c
      ),
    }));
    get().recordHistory();
  },

  alignCenterH: () => {
    const state = get();
    const ids = state.selectedIds.length > 1 ? state.selectedIds : [];
    if (ids.length < 2) return;
    
    const selectedComps = state.components.filter(c => ids.includes(c.id));
    const minX = Math.min(...selectedComps.map(c => c.position.x));
    const maxRight = Math.max(...selectedComps.map(c => c.position.x + c.size.width));
    const centerX = (minX + maxRight) / 2;
    
    set((state) => ({
      components: state.components.map(c => 
        ids.includes(c.id) ? { ...c, position: { ...c.position, x: centerX - c.size.width / 2 } } : c
      ),
    }));
    get().recordHistory();
  },

  alignCenterV: () => {
    const state = get();
    const ids = state.selectedIds.length > 1 ? state.selectedIds : [];
    if (ids.length < 2) return;
    
    const selectedComps = state.components.filter(c => ids.includes(c.id));
    const minY = Math.min(...selectedComps.map(c => c.position.y));
    const maxBottom = Math.max(...selectedComps.map(c => c.position.y + c.size.height));
    const centerY = (minY + maxBottom) / 2;
    
    set((state) => ({
      components: state.components.map(c => 
        ids.includes(c.id) ? { ...c, position: { ...c.position, y: centerY - c.size.height / 2 } } : c
      ),
    }));
    get().recordHistory();
  },

  distributeH: () => {
    const state = get();
    const ids = state.selectedIds.length > 2 ? state.selectedIds : [];
    if (ids.length < 3) return;
    
    const selectedComps = state.components.filter(c => ids.includes(c.id));
    const sorted = [...selectedComps].sort((a, b) => a.position.x - b.position.x);
    
    const minX = sorted[0].position.x;
    const maxRight = sorted[sorted.length - 1].position.x + sorted[sorted.length - 1].size.width;
    const totalWidth = sorted.reduce((sum, c) => sum + c.size.width, 0);
    const gap = (maxRight - minX - totalWidth) / (sorted.length - 1);
    
    let currentX = minX;
    const updates: { id: string; x: number }[] = [];
    for (const comp of sorted) {
      updates.push({ id: comp.id, x: currentX });
      currentX += comp.size.width + gap;
    }
    
    set((state) => ({
      components: state.components.map(c => {
        const update = updates.find(u => u.id === c.id);
        return update ? { ...c, position: { ...c.position, x: update.x } } : c;
      }),
    }));
    get().recordHistory();
  },

  distributeV: () => {
    const state = get();
    const ids = state.selectedIds.length > 2 ? state.selectedIds : [];
    if (ids.length < 3) return;
    
    const selectedComps = state.components.filter(c => ids.includes(c.id));
    const sorted = [...selectedComps].sort((a, b) => a.position.y - b.position.y);
    
    const minY = sorted[0].position.y;
    const maxBottom = sorted[sorted.length - 1].position.y + sorted[sorted.length - 1].size.height;
    const totalHeight = sorted.reduce((sum, c) => sum + c.size.height, 0);
    const gap = (maxBottom - minY - totalHeight) / (sorted.length - 1);
    
    let currentY = minY;
    const updates: { id: string; y: number }[] = [];
    for (const comp of sorted) {
      updates.push({ id: comp.id, y: currentY });
      currentY += comp.size.height + gap;
    }
    
    set((state) => ({
      components: state.components.map(c => {
        const update = updates.find(u => u.id === c.id);
        return update ? { ...c, position: { ...c.position, y: update.y } } : c;
      }),
    }));
    get().recordHistory();
  },

  // ===== Group =====
  groupComponents: () => {
    const state = get();
    const ids = state.selectedIds.length > 1 ? state.selectedIds : [];
    if (ids.length < 2) return;
    
    const selectedComps = state.components.filter(c => ids.includes(c.id));
    const groupId = generateId();
    
    set((state) => ({
      components: state.components.map(c => 
        ids.includes(c.id) ? { ...c, groupId } : c
      ),
    }));
    get().recordHistory();
  },

  ungroupComponents: () => {
    const state = get();
    const ids = state.selectedIds.length > 0 ? state.selectedIds : [];
    if (ids.length === 0) return;
    
    const selectedComps = state.components.filter(c => ids.includes(c.id));
    const groupId = selectedComps[0]?.groupId;
    if (!groupId) return;
    
    set((state) => ({
      components: state.components.map(c => 
        c.groupId === groupId ? { ...c, groupId: undefined } : c
      ),
    }));
    get().recordHistory();
  },

  // ===== Clipboard =====
  copyComponents: () => {
    const state = get();
    const ids = state.selectedIds.length > 0 ? state.selectedIds : (state.selectedId ? [state.selectedId] : []);
    if (ids.length === 0) return;
    
    clipboard = state.components
      .filter(c => ids.includes(c.id))
      .map(c => JSON.parse(JSON.stringify(c)));
  },

  pasteComponents: () => {
    if (clipboard.length === 0) return;
    
    const newComponents: DesignerComponent[] = [];
    const newIds: string[] = [];
    
    for (const comp of clipboard) {
      const newId = generateId();
      const newComp: DesignerComponent = {
        ...JSON.parse(JSON.stringify(comp)),
        id: newId,
        position: { x: comp.position.x + 30, y: comp.position.y + 30 },
      };
      newComponents.push(newComp);
      newIds.push(newId);
    }
    
    set((state) => ({
      components: [...state.components, ...newComponents],
      selectedId: newIds.length === 1 ? newIds[0] : null,
      selectedIds: newIds,
    }));
    get().recordHistory();
  },

  getClipboard: () => clipboard,
}));
