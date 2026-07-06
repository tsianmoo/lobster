'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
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
        
        // 检查 localStorage 是否有更新的数据
        const localData = localStorage.getItem(`dashboard_${dashboardId}`);
        if (localData) {
          try {
            const parsed = JSON.parse(localData);
            // 如果本地数据比服务器数据新，使用本地数据
            if (parsed.timestamp > new Date(dashboard.updatedAt).getTime()) {
              setPageConfig(parsed.pageConfig);
              setComponents(parsed.components || []);
              setZoom(1);
              return;
            }
          } catch (e) {
            console.error('Failed to parse local data:', e);
          }
        }
        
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
      // Capture at minimal size for fast thumbnail generation
      const dataUrl = await toJpeg(canvasElement, {
        quality: 0.3,
        pixelRatio: 0.25, // Use quarter resolution for faster generation
        skipFonts: true,
        fontEmbedCSS: '',
        skipAutoScale: true,
        canvasWidth: 320, // Limit canvas size
        canvasHeight: 180,
      });
      return dataUrl;
    } catch (err) {
      console.error('Failed to generate thumbnail:', err);
      return ''; // Return empty string on error to allow save to continue
    }
  }, []);

  const [isSaving, setIsSaving] = useState(false);
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const saveLockRef = useRef<boolean>(false);

  const handleSave = async () => {
    // 防止重复保存
    if (isSaving || saveLockRef.current) {
      console.log('Save already in progress, skipping...');
      return;
    }

    console.log('Starting manual save...');
    setIsSaving(true);
    saveLockRef.current = true;

    // 暂停自动保存
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }

    try {
      // 直接保存，不生成缩略图，确保快速响应
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10秒超时

      const res = await fetch(`/api/dashboards/${dashboardId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageConfig,
          components,
          thumbnail: '', // 不生成缩略图
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }

      const data = await res.json();
      
      if (data.success) {
        console.log('Save successful');
        alert('保存成功');
      } else {
        throw new Error(data.error || '保存失败');
      }
    } catch (err) {
      console.error('Save failed:', err);
      
      if (err instanceof Error) {
        if (err.name === 'AbortError') {
          alert('保存超时，请检查网络连接');
        } else {
          alert('保存失败: ' + err.message);
        }
      } else {
        alert('保存失败: 网络错误');
      }
    } finally {
      setIsSaving(false);
      saveLockRef.current = false;
    }
  };

  const handleBack = () => {
    router.push('/');
  };

  // 自动保存：监听 components 和 pageConfig 的变化
  const [saveTimer, setSaveTimer] = useState<NodeJS.Timeout | null>(null);
  const [lastSaved, setLastSaved] = useState<number>(0);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);

  // 初始加载完成后标记为非初始状态
  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => setIsInitialLoad(false), 500);
      return () => clearTimeout(timer);
    }
  }, [loading]);

  // 自动保存逻辑（防抖 3 秒，避免频繁保存）
  useEffect(() => {
    // 如果手动保存正在进行，暂停自动保存
    if (isInitialLoad || loading || !autoSaveEnabled || isSaving || saveLockRef.current) return;

    // 清除之前的定时器
    if (saveTimer) {
      clearTimeout(saveTimer);
    }

    // 设置新的定时器（3 秒防抖）
    const timer = setTimeout(async () => {
      // 再次检查锁状态
      if (saveLockRef.current) return;
      
      saveLockRef.current = true;
      
      try {
        // 先保存到 localStorage（快速）
        const saveData = {
          components,
          pageConfig,
          timestamp: Date.now(),
        };
        localStorage.setItem(`dashboard_${dashboardId}`, JSON.stringify(saveData));
        
        // 异步保存到服务器（不阻塞 UI）
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10秒超时
        
        fetch(`/api/dashboards/${dashboardId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pageConfig,
            components,
            thumbnail: '', // 不生成缩略图，手动保存时再生成
          }),
          signal: controller.signal,
        })
          .then(res => res.json())
          .then(data => {
            if (data.success) {
              setLastSaved(Date.now());
            }
          })
          .catch(err => {
            console.error('Auto-save failed:', err);
          })
          .finally(() => {
            clearTimeout(timeoutId);
            saveLockRef.current = false;
          });
      } catch (err) {
        console.error('Auto-save failed:', err);
        saveLockRef.current = false;
      }
    }, 3000); // 3 秒防抖

    setSaveTimer(timer);

    return () => {
      clearTimeout(timer);
    };
  }, [components, pageConfig, dashboardId, isInitialLoad, loading, autoSaveEnabled, isSaving]);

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
  // 右侧面板始终显示（非预览模式下）
  const showRightPanel = !isPreview && !isMultiSelect;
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

          {/* 配置面板 - 固定在右侧 */}
          {showRightPanel && (
            <div className="fixed top-12 right-0 bottom-0 z-40 shadow-2xl" style={{ width: '288px' }}>
              <PropertyPanel />
            </div>
          )}
        </>
      )}
    </div>
  );
}
