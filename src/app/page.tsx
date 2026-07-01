'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, RefreshCw, Home, X } from 'lucide-react';
import { Sidebar } from '@/components/home/Sidebar';
import { DashboardCard } from '@/components/home/DashboardCard';
import { Canvas } from '@/components/designer/Canvas';
import { useDesignerStore } from '@/store/designer-store';
import type { PageConfig, DesignerComponent } from '@/types/designer';

interface Dashboard {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  createdAt: string;
  updatedAt: string;
}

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

export default function HomePage() {
  const router = useRouter();
  const [dashboards, setDashboards] = useState<Dashboard[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [homeDashboardId, setHomeDashboardId] = useState<string | null>(null);
  const [homeDashboard, setHomeDashboard] = useState<DashboardData | null>(null);
  const [homeLoading, setHomeLoading] = useState(false);
  const [scale, setScale] = useState(1);

  const { setPageConfig, setComponents, togglePreview, pageConfig } = useDesignerStore();

  const fetchDashboards = async () => {
    try {
      const res = await fetch('/api/dashboards');
      const data = await res.json();
      if (data.success) {
        setDashboards(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch dashboards:', err);
    } finally {
      setLoading(false);
    }
  };

  // 加载默认首页仪表板数据
  const loadHomeDashboard = useCallback(async (dashboardId: string) => {
    setHomeLoading(true);
    try {
      const res = await fetch(`/api/dashboards/${dashboardId}`);
      const data = await res.json();
      if (data.success) {
        const dashboard: DashboardData = data.data;
        setHomeDashboard(dashboard);
        setPageConfig(dashboard.pageConfig);
        setComponents(dashboard.components || []);
        // 进入预览模式
        if (!useDesignerStore.getState().isPreview) {
          togglePreview();
        }
      }
    } catch (err) {
      console.error('Failed to load home dashboard:', err);
    } finally {
      setHomeLoading(false);
    }
  }, [setPageConfig, setComponents, togglePreview]);

  useEffect(() => {
    // 检查是否有默认首页
    const savedHomeId = localStorage.getItem('homeDashboardId');
    if (savedHomeId) {
      setHomeDashboardId(savedHomeId);
      loadHomeDashboard(savedHomeId);
    }
    fetchDashboards();
  }, [loadHomeDashboard]);

  // 计算缩放比例
  const calculateScale = useCallback(() => {
    if (!pageConfig) return;
    
    const canvasWidth = pageConfig.width || 1920;
    const canvasHeight = pageConfig.height || 1080;
    // 内容区域减去 header 高度 (56px)
    const containerWidth = window.innerWidth - 200; // 减去侧边栏宽度
    const containerHeight = window.innerHeight - 56; // 减去 header 高度
    
    const scaleX = containerWidth / canvasWidth;
    const scaleY = containerHeight / canvasHeight;
    const newScale = Math.min(scaleX, scaleY);
    
    setScale(newScale);
  }, [pageConfig]);

  // 监听窗口大小变化
  useEffect(() => {
    if (homeDashboard) {
      calculateScale();
      window.addEventListener('resize', calculateScale);
      return () => window.removeEventListener('resize', calculateScale);
    }
  }, [homeDashboard, calculateScale]);

  const handleCreate = async () => {
    setCreating(true);
    try {
      const res = await fetch('/api/dashboards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName || '未命名大屏',
          description: newDescription,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setShowCreateModal(false);
        setNewName('');
        setNewDescription('');
        router.push(`/designer/${data.data.id}`);
      }
    } catch (err) {
      console.error('Failed to create dashboard:', err);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个大屏吗？')) return;
    try {
      const res = await fetch(`/api/dashboards/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setDashboards((prev) => prev.filter((d) => d.id !== id));
        // 如果删除的是首页，清除首页设置
        if (homeDashboardId === id) {
          localStorage.removeItem('homeDashboardId');
          setHomeDashboardId(null);
          setHomeDashboard(null);
        }
      }
    } catch (err) {
      console.error('Failed to delete dashboard:', err);
    }
  };

  const handleEdit = (id: string) => {
    router.push(`/designer/${id}`);
  };

  const handlePreview = (id: string) => {
    window.open(`/preview/${id}`, '_blank');
  };

  const handleSetAsHome = (id: string) => {
    localStorage.setItem('homeDashboardId', id);
    setHomeDashboardId(id);
    loadHomeDashboard(id);
  };

  const handleRemoveHome = () => {
    localStorage.removeItem('homeDashboardId');
    setHomeDashboardId(null);
    setHomeDashboard(null);
  };

  const filteredDashboards = dashboards.filter(
    (d) =>
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const canvasWidth = pageConfig?.width || 1920;
  const canvasHeight = pageConfig?.height || 1080;

  return (
    <div className="h-screen flex bg-[#f0f2f5]">
      <Sidebar activeItem="home" onItemClick={() => {}} />

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 border-b border-gray-200 flex items-center justify-between px-6 bg-white">
          <div className="flex items-center gap-3">
            <h1 className="text-base font-medium text-gray-800">
              {homeDashboard ? homeDashboard.name : '首页'}
            </h1>
            {homeDashboard && (
              <button
                onClick={handleRemoveHome}
                className="h-6 px-2 flex items-center gap-1 text-[11px] text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                title="取消首页设置"
              >
                <X className="w-3 h-3" />
                取消首页
              </button>
            )}
          </div>

          {!homeDashboard && (
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索大屏..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-48 h-8 pl-8 pr-3 text-xs bg-white border border-gray-200 rounded-md text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <button
                onClick={fetchDashboards}
                className="h-8 px-3 flex items-center gap-1.5 text-xs text-gray-600 hover:text-gray-800 bg-white border border-gray-200 rounded-md hover:border-gray-300 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                刷新
              </button>

              <button
                onClick={() => setShowCreateModal(true)}
                className="h-8 px-3 flex items-center gap-1.5 text-xs text-white bg-blue-600 hover:bg-blue-500 rounded-md transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                添加大屏
              </button>
            </div>
          )}
        </header>

        <div className="flex-1 overflow-hidden">
          {homeDashboard ? (
            // 显示首页仪表板
            <div className="w-full h-full bg-black flex items-center justify-center overflow-hidden">
              {homeLoading ? (
                <div className="text-sm text-gray-400">加载中...</div>
              ) : (
                <div
                  style={{
                    width: canvasWidth,
                    height: canvasHeight,
                    transform: `scale(${scale})`,
                    transformOrigin: 'center center',
                  }}
                >
                  <Canvas />
                </div>
              )}
            </div>
          ) : (
            // 显示大屏列表
            <div className="h-full overflow-y-auto p-6">
              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="text-sm text-gray-500">加载中...</div>
                </div>
              ) : filteredDashboards.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64">
                  <div className="text-sm text-gray-500 mb-2">
                    {searchQuery ? '没有找到匹配的大屏' : '还没有创建任何大屏'}
                  </div>
                  {!searchQuery && (
                    <button
                      onClick={() => setShowCreateModal(true)}
                      className="mt-2 h-8 px-4 flex items-center gap-1.5 text-xs text-white bg-blue-600 hover:bg-blue-500 rounded-md transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      创建第一个大屏
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                  {filteredDashboards.map((dashboard) => (
                    <DashboardCard
                      key={dashboard.id}
                      id={dashboard.id}
                      name={dashboard.name}
                      description={dashboard.description}
                      thumbnail={dashboard.thumbnail}
                      updatedAt={dashboard.updatedAt}
                      onEdit={handleEdit}
                      onPreview={handlePreview}
                      onDelete={handleDelete}
                      onSetAsHome={handleSetAsHome}
                      isHome={homeDashboardId === dashboard.id}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-96 bg-white border border-gray-200 rounded-lg shadow-xl">
            <div className="px-5 py-4 border-b border-gray-200">
              <h2 className="text-sm font-medium text-gray-800">创建新大屏</h2>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">
                  大屏名称
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="请输入大屏名称"
                  className="w-full h-9 px-3 text-sm bg-white border border-gray-200 rounded-md text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1.5">
                  描述（可选）
                </label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="请输入大屏描述"
                  rows={3}
                  className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-md text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-blue-500 transition-colors resize-none"
                />
              </div>
            </div>

            <div className="px-5 py-3 border-t border-gray-200 flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setNewName('');
                  setNewDescription('');
                }}
                className="h-8 px-3 text-xs text-gray-600 hover:text-gray-800 bg-transparent border border-gray-200 rounded-md hover:border-gray-300 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleCreate}
                disabled={creating}
                className="h-8 px-3 text-xs text-white bg-blue-600 hover:bg-blue-500 rounded-md transition-colors disabled:opacity-50"
              >
                {creating ? '创建中...' : '创建并进入'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
