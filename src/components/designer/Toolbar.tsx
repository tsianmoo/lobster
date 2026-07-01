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
    undo,
    redo,
    canUndo,
    canRedo,
  } = useDesignerStore();

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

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

      {/* Center - Zoom controls */}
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
