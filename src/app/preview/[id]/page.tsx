'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Canvas } from '@/components/designer/Canvas';
import { useDesignerStore } from '@/store/designer-store';
import type { PageConfig, DesignerComponent } from '@/types/designer';

interface DashboardData {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  createdAt: string;
  updatedAt: string;
  pageConfig: PageConfig;
  components: DesignerComponent[];
}

export default function PreviewPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [scale, setScale] = useState({ x: 1, y: 1 });
  const containerRef = useRef<HTMLDivElement>(null);

  const { setPageConfig, setComponents, togglePreview, pageConfig } = useDesignerStore();

  // 加载大屏数据
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await fetch(`/api/dashboards/${id}`);
        const data = await res.json();
        if (data.success) {
          const dashboard: DashboardData = data.data;
          setPageConfig(dashboard.pageConfig);
          setComponents(dashboard.components || []);
          // 进入预览模式
          if (!useDesignerStore.getState().isPreview) {
            togglePreview();
          }
        } else {
          setError('大屏不存在或已被删除');
        }
      } catch {
        setError('加载大屏数据失败');
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, [id, setPageConfig, setComponents, togglePreview]);

  // 计算缩放比例 - X/Y 独立缩放以填满整个视口
  const calculateScale = useCallback(() => {
    if (!pageConfig || !containerRef.current) return;
    
    const canvasWidth = pageConfig.width || 1920;
    const canvasHeight = pageConfig.height || 1080;
    
    // 获取容器实际大小
    const rect = containerRef.current.getBoundingClientRect();
    
    // X/Y 独立缩放，确保画布完全填满视口
    const scaleX = rect.width / canvasWidth;
    const scaleY = rect.height / canvasHeight;
    
    setScale({ x: scaleX, y: scaleY });
  }, [pageConfig]);

  // 监听窗口大小变化
  useEffect(() => {
    // 初始计算
    calculateScale();
    
    // 监听窗口 resize
    window.addEventListener('resize', calculateScale);
    
    // ResizeObserver 监听容器大小变化
    let resizeObserver: ResizeObserver | null = null;
    if (containerRef.current) {
      resizeObserver = new ResizeObserver(() => {
        calculateScale();
      });
      resizeObserver.observe(containerRef.current);
    }
    
    return () => {
      window.removeEventListener('resize', calculateScale);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, [calculateScale]);

  // Esc 键返回
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        router.back();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router]);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <div className="text-sm text-gray-400">加载中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <div className="text-sm text-red-500">{error}</div>
      </div>
    );
  }

  const canvasWidth = pageConfig?.width || 1920;
  const canvasHeight = pageConfig?.height || 1080;

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 bg-black overflow-hidden"
      style={{ width: '100vw', height: '100vh' }}
    >
      <div
        style={{
          width: canvasWidth,
          height: canvasHeight,
          transform: `scale(${scale.x}, ${scale.y})`,
          transformOrigin: 'top left',
          position: 'absolute',
          top: 0,
          left: 0,
        }}
      >
        <Canvas />
      </div>
    </div>
  );
}
