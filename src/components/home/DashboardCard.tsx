'use client';

import { Monitor, MoreVertical, Pencil, Trash2, Play, Home } from 'lucide-react';
import { useState } from 'react';

interface DashboardCardProps {
  id: string;
  name: string;
  description: string;
  thumbnail?: string;
  updatedAt: string;
  onEdit: (id: string) => void;
  onPreview: (id: string) => void;
  onDelete: (id: string) => void;
  onSetAsHome?: (id: string) => void;
  isHome?: boolean;
}

export function DashboardCard({
  id,
  name,
  description,
  thumbnail,
  updatedAt,
  onEdit,
  onPreview,
  onDelete,
  onSetAsHome,
  isHome,
}: DashboardCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="group relative bg-white border border-gray-200 rounded-lg overflow-hidden hover:border-blue-400 transition-all duration-200 shadow-sm">
      {/* Preview area - click to preview */}
      <div
        className="aspect-video bg-gray-100 flex items-center justify-center cursor-pointer relative overflow-hidden"
        onClick={() => onPreview(id)}
      >
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={name}
            className="w-full h-full object-cover"
          />
        ) : (
          <Monitor className="w-12 h-12 text-gray-300 group-hover:text-blue-400 transition-colors" />
        )}
        {/* Hover overlay with play icon */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
          <div className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
            <Play className="w-5 h-5 text-gray-800 ml-0.5" fill="currentColor" />
          </div>
        </div>
      </div>

      {/* Three-dot menu button - positioned at top-right corner */}
      <div className="absolute top-2 right-2 z-10">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu(!showMenu);
          }}
          className="p-1.5 rounded-md bg-white/80 backdrop-blur-sm border border-gray-200 hover:bg-gray-50 text-gray-500 hover:text-gray-700 transition-all opacity-0 group-hover:opacity-100"
        >
          <MoreVertical className="w-4 h-4" />
        </button>

        {showMenu && (
          <>
            <div
              className="fixed inset-0 z-20"
              onClick={() => setShowMenu(false)}
            />
            <div className="absolute right-0 top-full mt-1 w-28 bg-white border border-gray-200 rounded-md shadow-xl z-30">
              <button
                onClick={() => {
                  onPreview(id);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-600 hover:text-gray-800 hover:bg-gray-50 transition-colors"
              >
                <Play className="w-3 h-3" />
                预览
              </button>
              <button
                onClick={() => {
                  onEdit(id);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-600 hover:text-gray-800 hover:bg-gray-50 transition-colors"
              >
                <Pencil className="w-3 h-3" />
                编辑
              </button>
              {onSetAsHome && (
                <button
                  onClick={() => {
                    onSetAsHome(id);
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-600 hover:text-gray-800 hover:bg-gray-50 transition-colors"
                >
                  <Home className="w-3 h-3" />
                  {isHome ? '已是首页' : '添加到首页'}
                </button>
              )}
              <button
                onClick={() => {
                  onDelete(id);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-500 hover:text-red-600 hover:bg-gray-50 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                删除
              </button>
            </div>
          </>
        )}
      </div>

      {/* Content area */}
      <div className="p-3">
        <div className="flex items-center justify-between gap-2">
          <h3
            className="text-sm font-medium text-gray-800 truncate cursor-pointer hover:text-blue-600 transition-colors flex-1"
            onClick={() => onEdit(id)}
            title="点击进入编辑"
          >
            {name}
          </h3>
          <button
            onClick={() => onPreview(id)}
            className="shrink-0 h-6 px-2 flex items-center gap-1 text-[11px] text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded transition-colors"
            title="预览大屏"
          >
            <Play className="w-3 h-3" fill="currentColor" />
            预览
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-1 truncate">
          {description || '暂无描述'}
        </p>
        <p className="text-[10px] text-gray-400 mt-2">
          更新于 {formatDate(updatedAt)}
        </p>
      </div>
    </div>
  );
}
