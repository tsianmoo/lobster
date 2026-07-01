# AGENTS.md

## 项目概览
DataVision - 可视化数据分析设计器，支持拖拽式组件配置与多端适配的大屏搭建工具。

## 技术栈
- **Framework**: Next.js 16 (App Router)
- **Core**: React 19 + TypeScript 5
- **UI**: shadcn/ui + Tailwind CSS 4
- **Charts**: Recharts
- **State**: Zustand
- **Icons**: Lucide React

## 目录结构
```
src/
├── app/
│   ├── page.tsx              # 首页（大屏列表）
│   ├── designer/[id]/page.tsx # 设计器主页面
│   ├── layout.tsx            # 根布局
│   └── globals.css           # 全局样式 + 白色主题
├── components/
│   ├── ui/                   # shadcn/ui 组件库
│   ├── designer/
│   │   ├── Toolbar.tsx       # 顶部工具栏（撤销/重做、面板切换、缩放、预览、全屏、保存）
│   │   ├── ComponentPanel.tsx # 左侧组件库面板（图表组件 + 基础组件）
│   │   ├── Canvas.tsx        # 中间画布（拖拽、缩放、选中、调整大小、标签页拖入检测）
│   │   ├── PropertyPanel.tsx # 右侧属性面板（页面设置 / 组件属性编辑 / 图片上传）
│   │   ├── ChartRenderer.tsx # 图表渲染器（柱状图、折线图、雷达图、面积图、仪表盘、环形图）
│   │   └── UIComponentRenderer.tsx # UI组件渲染器（表格、搜索框、下拉框、标签页、图片等）
│   └── home/
│       ├── Sidebar.tsx       # 首页侧边栏
│       └── DashboardCard.tsx # 大屏卡片（含缩略图预览）
├── store/
│   └── designer-store.ts     # Zustand 状态管理（组件CRUD、页面配置、标签页子组件管理）
└── types/
    └── designer.ts           # 类型定义（组件类型、配置接口、页面配置）
```

## 核心功能
1. **页面属性设置**: 尺寸(默认1920x1080)、背景(纯色/图片)、透明度、背景模式(平铺/拉伸)
2. **组件库**: 柱状图、折线图、雷达图、面积图、仪表盘、环形图、表格、搜索框、下拉框、文本、日期、按钮、标签页、图片
3. **图表编辑**: 样式/背景/文字/坐标轴/显示状态/数据源等完整配置
4. **拖拽交互**: 8px网格对齐、四角调整大小、Delete键删除、复制/隐藏/显示、磁吸对齐
5. **标签页容器**: 支持将组件拖入标签页内，子组件支持点击选中、属性配置、拖拽移动、调整大小，可拖出标签页回到画布
6. **图片组件**: 支持上传本地图片或添加图片链接，可配置跳转链接
7. **界面布局**: 全屏按钮、编辑工具栏、组件库面板、属性设置面板、预览模式
8. **白色主题**: 专业简洁的白色系界面设计，适合数据展示场景

## 开发命令
```bash
pnpm dev          # 启动开发服务器
pnpm build        # 构建生产版本
pnpm start        # 启动生产服务器
pnpm ts-check     # TypeScript 类型检查
pnpm lint         # ESLint 检查
```
