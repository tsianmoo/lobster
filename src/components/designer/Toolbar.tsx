'use client';

import { useDesignerStore } from '@/store/designer-store';
import {
  Layers,
  Cog,
  Maximize2,
  Eye,
  Save,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  BarChart3,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  ArrowUpToLine,
  ArrowDownToLine,
  Copy,
  Trash2,
  AlignLeft,
  AlignRight,
  AlignStartVertical,
  AlignEndVertical,
  AlignCenterHorizontal,
  AlignCenterVertical,
} from 'lucide-react';

interface ToolbarProps {
  onSave?: () => void;
  onBack?: () => void;
}

export function Toolbar({ onSave, onBack }: ToolbarProps = {}) {
  const {
    activePanel,
    setActivePanel,
    showPageSettings,
    togglePageSettings,
    isPreview,
    togglePreview,
    zoom,
    setZoom,
    selectedId,
    selectedIds,
    undo,
    redo,
    canUndo,
    canRedo,
    moveLayerUp,
    moveLayerDown,
    moveToFront,
    moveToBack,
    duplicateComponent,
    removeComponent,
    alignLeft,
    alignRight,
    alignTop,
    alignBottom,
    alignCenterH,
    alignCenterV,
  } = useDesignerStore();

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const hasSelection = selectedIds.length > 0;
  const hasMultipleSelection = selectedIds.length > 1;

  return (
    <div
      className="flex items-center justify-between h-11 px-3 border-b shrink-0"
      style={{ background: '#ffffff', borderColor: '#e5e7eb' }}
    >
      {/* Left section */}
      <div className="flex items-center gap-2">
        {onBack && (
          <button
            onClick={onBack}
            className="designer-btn designer-btn-ghost !h-8 !px-2"
            title="返回首页"
          >
            <ArrowLeft size={14} />
          </button>
        )}
        <div className="flex items-center gap-2 mr-4">
          <BarChart3 size={18} className="text-blue-500" />
          <span className="text-sm font-semibold text-gray-800 tracking-tight">
            DataVision
          </span>
        </div>

        <div className="flex items-center gap-0.5" style={{ borderRight: '1px solid #e5e7eb', paddingRight: '8px' }}>
          <button
            onClick={undo}
            disabled={!canUndo()}
            className="designer-btn designer-btn-ghost !h-8 !px-2 disabled:opacity-30 disabled:cursor-not-allowed"
            title="撤销 (Ctrl+Z)"
          >
            <Undo2 size={14} />
          </button>
          <button
            onClick={redo}
            disabled={!canRedo()}
            className="designer-btn designer-btn-ghost !h-8 !px-2 disabled:opacity-30 disabled:cursor-not-allowed"
            title="重做 (Ctrl+Y)"
          >
            <Redo2 size={14} />
          </button>
        </div>

        {/* Component library toggle */}
        <div className="flex items-center gap-0.5 ml-2">
          <button
            onClick={() => setActivePanel(activePanel === 'components' ? null : 'components')}
            className={`designer-btn !h-8 !px-3 ${
              activePanel === 'components' && !isPreview
                ? 'designer-btn-primary'
                : 'designer-btn-ghost'
            }`}
          >
            <Layers size={14} />
            <span>组件</span>
          </button>
        </div>
      </div>

      {/* Center - Zoom controls and component actions */}
      <div className="flex items-center gap-2">
        {/* Zoom controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoom(zoom - 0.1)}
            className="designer-btn designer-btn-ghost !h-7 !px-2"
            title="缩小"
          >
            <ZoomOut size={14} />
          </button>
          <span className="text-xs text-gray-500 w-12 text-center font-mono">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom(zoom + 0.1)}
            className="designer-btn designer-btn-ghost !h-7 !px-2"
            title="放大"
          >
            <ZoomIn size={14} />
          </button>
        </div>

        {/* Component actions - only show when component is selected */}
        {hasSelection && (
          <>
            <div className="w-px h-6 bg-gray-200 mx-2" />
            
            {/* Layer controls */}
            <div className="flex items-center gap-0.5" style={{ borderRight: '1px solid #e5e7eb', paddingRight: '8px' }}>
              <button
                onClick={() => selectedId && moveLayerUp(selectedId)}
                className="designer-btn designer-btn-ghost !h-8 !px-2"
                title="上移一层"
              >
                <ArrowUp size={14} />
              </button>
              <button
                onClick={() => selectedId && moveLayerDown(selectedId)}
                className="designer-btn designer-btn-ghost !h-8 !px-2"
                title="下移一层"
              >
                <ArrowDown size={14} />
              </button>
              <button
                onClick={() => selectedId && moveToFront(selectedId)}
                className="designer-btn designer-btn-ghost !h-8 !px-2"
                title="移至顶层"
              >
                <ArrowUpToLine size={14} />
              </button>
              <button
                onClick={() => selectedId && moveToBack(selectedId)}
                className="designer-btn designer-btn-ghost !h-8 !px-2"
                title="移至底层"
              >
                <ArrowDownToLine size={14} />
              </button>
            </div>

            {/* Copy and delete */}
            <div className="flex items-center gap-0.5" style={{ borderRight: '1px solid #e5e7eb', paddingRight: '8px' }}>
              <button
                onClick={() => selectedId && duplicateComponent(selectedId)}
                className="designer-btn designer-btn-ghost !h-8 !px-2"
                title="复制组件"
              >
                <Copy size={14} />
              </button>
              <button
                onClick={() => selectedId && removeComponent(selectedId)}
                className="designer-btn designer-btn-ghost !h-8 !px-2 text-red-500 hover:text-red-600"
                title="删除组件"
              >
                <Trash2 size={14} />
              </button>
            </div>

            {/* Alignment controls - only show when multiple components selected */}
            {hasMultipleSelection && (
              <div className="flex items-center gap-0.5">
                <button
                  onClick={alignLeft}
                  className="designer-btn designer-btn-ghost !h-8 !px-2"
                  title="左对齐"
                >
                  <AlignLeft size={14} />
                </button>
                <button
                  onClick={alignCenterH}
                  className="designer-btn designer-btn-ghost !h-8 !px-2"
                  title="水平居中"
                >
                  <AlignCenterHorizontal size={14} />
                </button>
                <button
                  onClick={alignRight}
                  className="designer-btn designer-btn-ghost !h-8 !px-2"
                  title="右对齐"
                >
                  <AlignRight size={14} />
                </button>
                <button
                  onClick={alignTop}
                  className="designer-btn designer-btn-ghost !h-8 !px-2"
                  title="顶部对齐"
                >
                  <AlignStartVertical size={14} />
                </button>
                <button
                  onClick={alignCenterV}
                  className="designer-btn designer-btn-ghost !h-8 !px-2"
                  title="垂直居中"
                >
                  <AlignCenterVertical size={14} />
                </button>
                <button
                  onClick={alignBottom}
                  className="designer-btn designer-btn-ghost !h-8 !px-2"
                  title="底部对齐"
                >
                  <AlignEndVertical size={14} />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Right section */}
      <div className="flex items-center gap-2">
        {/* Page settings gear - before preview */}
        <button
          onClick={togglePageSettings}
          className={`designer-btn !h-8 !px-2 ${
            showPageSettings && !selectedId && !isPreview
              ? 'designer-btn-primary'
              : 'designer-btn-ghost'
          }`}
          title="页面设置"
        >
          <Cog size={15} />
        </button>

        <button
          onClick={togglePreview}
          className={`designer-btn !h-8 !px-3 ${
            isPreview ? 'designer-btn-primary' : 'designer-btn-ghost'
          }`}
        >
          <Eye size={14} />
          <span>{isPreview ? '编辑' : '预览'}</span>
        </button>
        <button className="designer-btn designer-btn-ghost !h-8 !px-2" title="全屏" onClick={handleFullscreen}>
          <Maximize2 size={14} />
        </button>
        <button className="designer-btn designer-btn-primary !h-8 !px-4" onClick={onSave}>
          <Save size={14} />
          <span>保存</span>
        </button>
      </div>
    </div>
  );
}
