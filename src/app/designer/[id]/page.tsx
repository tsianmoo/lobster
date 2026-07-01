'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toJpeg } from 'html-to-image';
import { Toolbar } from '@/components/designer/Toolbar';
import { ComponentPanel } from '@/components/designer/ComponentPanel';
import { Canvas } from '@/components/designer/Canvas';
import { PropertyPanel } from '@/components/designer/PropertyPanel';
import { AlignmentToolbar } from '@/components/designer/AlignmentToolbar';
import { useDesignerStore } from '@/store/designer-store';

export default function DesignerPage() {
  const params = useParams();
  const router = useRouter();
  const dashboardId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { pageConfig, components, setPageConfig, setComponents, setZoom } =
    useDesignerStore();

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await fetch(`/api/dashboards/${dashboardId}`);
        const data = await res.json();

        if (!data.success) {
          setError('大屏不存在');
          return;
        }

        const dashboard = data.data;
        setPageConfig(dashboard.pageConfig);
        setComponents(dashboard.components || []);
        setZoom(1);
      } catch (err) {
        console.error('Failed to load dashboard:', err);
        setError('加载失败');
      } finally {
        setLoading(false);
      }
    };

    if (dashboardId) {
      loadDashboard();
    }
  }, [dashboardId, setPageConfig, setComponents, setZoom]);

  // Generate thumbnail from canvas
  const generateThumbnail = useCallback(async (): Promise<string> => {
    const canvasElement = document.querySelector('.canvas-artboard') as HTMLElement;
    if (!canvasElement) return '';

    try {
      // Capture at full size first, skip fonts to avoid CSS security errors
      const dataUrl = await toJpeg(canvasElement, {
        quality: 0.5,
        pixelRatio: 0.5, // Use half resolution for thumbnail
        skipFonts: true, // Skip font embedding to avoid cross-origin CSS errors
        fontEmbedCSS: '', // Disable font CSS embedding
        skipAutoScale: true, // Skip automatic scaling
      });
      return dataUrl;
    } catch (err) {
      console.error('Failed to generate thumbnail:', err);
      return '';
    }
  }, []);

  const handleSave = async () => {
    try {
      // Generate thumbnail before saving
      const thumbnail = await generateThumbnail();

      const res = await fetch(`/api/dashboards/${dashboardId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageConfig,
          components,
          thumbnail,
        }),
      });
      const data = await res.json();
      if (data.success) {
        alert('保存成功');
      }
    } catch (err) {
      console.error('Failed to save dashboard:', err);
      alert('保存失败');
    }
  };

  const handleBack = () => {
    router.push('/');
  };

  // 自动保存：监听 components 和 pageConfig 的变化
  const [saveTimer, setSaveTimer] = useState<NodeJS.Timeout | null>(null);
  const [lastSaved, setLastSaved] = useState<number>(0);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // 初始加载完成后标记为非初始状态
  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => setIsInitialLoad(false), 500);
      return () => clearTimeout(timer);
    }
  }, [loading]);

  // 自动保存逻辑（防抖 1 秒）
  useEffect(() => {
    if (isInitialLoad || loading) return;

    // 清除之前的定时器
    if (saveTimer) {
      clearTimeout(saveTimer);
    }

    // 设置新的定时器
    const timer = setTimeout(async () => {
      try {
        const thumbnail = await generateThumbnail();
        const res = await fetch(`/api/dashboards/${dashboardId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pageConfig,
            components,
            thumbnail,
          }),
        });
        const data = await res.json();
        if (data.success) {
          setLastSaved(Date.now());
        }
      } catch (err) {
        console.error('Auto-save failed:', err);
      }
    }, 1000);

    setSaveTimer(timer);

    return () => {
      clearTimeout(timer);
    };
  }, [components, pageConfig, dashboardId, isInitialLoad, loading]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#f0f2f5]">
        <div className="text-sm text-gray-500">加载中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#f0f2f5]">
        <div className="text-center">
          <div className="text-sm text-red-500 mb-4">{error}</div>
          <button
            onClick={handleBack}
            className="h-8 px-4 text-xs text-white bg-blue-600 hover:bg-blue-500 rounded-md transition-colors"
          >
            返回首页
          </button>
        </div>
      </div>
    );
  }

  return (
    <DesignerContent onSave={handleSave} onBack={handleBack} />
  );
}

function DesignerContent({
  onSave,
  onBack,
}: {
  onSave: () => void;
  onBack: () => void;
}) {
  const { activePanel, showPageSettings, selectedId, selectedIds, editingId, isPreview } = useDesignerStore();
  // 多选时隐藏右侧面板，只显示对齐工具栏
  const isMultiSelect = selectedIds.length > 1;
  // 右侧面板只在双击编辑组件或点击尺码按钮时显示
  const showRightPanel = !isPreview && !isMultiSelect && (editingId !== null || showPageSettings);
  const showAlignmentToolbar = !isPreview && isMultiSelect;

  // 预览模式进入浏览器全屏
  useEffect(() => {
    if (isPreview) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
  }, [isPreview]);

  // 监听全屏状态变化，同步退出预览模式
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && isPreview) {
        useDesignerStore.getState().togglePreview();
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [isPreview]);

  return (
    <div className="h-screen flex flex-col bg-[#f0f2f5] overflow-hidden">
      {/* 预览模式下隐藏工具栏 */}
      {!isPreview && <Toolbar onSave={onSave} onBack={onBack} />}

      <div className={`flex-1 flex overflow-hidden relative ${isPreview ? 'h-screen' : ''}`}>
        <Canvas />
        
        {/* 对齐工具栏 - 多选时显示 */}
        {showAlignmentToolbar && (
          <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50">
            <AlignmentToolbar />
          </div>
        )}
      </div>

      {/* 预览模式下不显示面板 */}
      {!isPreview && (
        <>
          {/* 组件库面板 - 弹窗模式，不影响页面布局 */}
          {activePanel === 'components' && (
            <div className="fixed top-12 left-0 bottom-0 z-40 shadow-2xl" style={{ width: '224px' }}>
              <ComponentPanel />
            </div>
          )}

          {/* 配置面板 - 弹窗模式，不影响页面布局 */}
          {showRightPanel && (editingId || showPageSettings) && (
            <div className="fixed top-12 right-0 bottom-0 z-40 shadow-2xl" style={{ width: '288px' }}>
              <PropertyPanel />
            </div>
          )}
        </>
      )}
    </div>
  );
}
