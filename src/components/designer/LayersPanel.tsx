'use client';

import { useDesignerStore } from '@/store/designer-store';
import {
  ChevronUp,
  ChevronDown,
  ChevronsUp,
  ChevronsDown,
  Lock,
  Layers,
} from 'lucide-react';
import type { DesignerComponent } from '@/types/designer';

export function LayersPanel() {
  const components = useDesignerStore((s) => s.components);
  const selectedId = useDesignerStore((s) => s.selectedId);
  const selectedIds = useDesignerStore((s) => s.selectedIds);
  const selectComponent = useDesignerStore((s) => s.selectComponent);
  const moveLayerUp = useDesignerStore((s) => s.moveLayerUp);
  const moveLayerDown = useDesignerStore((s) => s.moveLayerDown);
  const moveToFront = useDesignerStore((s) => s.moveToFront);
  const moveToBack = useDesignerStore((s) => s.moveToBack);

  // Only show top-level components (not tab children)
  const topLevelComponents = components.filter((c) => !c.parentId);

  const handleSelect = (id: string, e: React.MouseEvent) => {
    if (e.shiftKey) {
      // Multi-select with Shift
      useDesignerStore.getState().toggleSelectComponent(id);
    } else {
      selectComponent(id);
    }
  };

  return (
    <div
      className="w-full h-full border-r flex flex-col overflow-hidden"
      style={{ background: '#ffffff', borderColor: '#e5e7eb' }}
    >
      <div className="panel-section !pb-2">
        <div className="flex items-center gap-2 mb-2">
          <Layers size={14} className="text-blue-500" />
          <span className="text-xs font-semibold text-gray-700">图层</span>
        </div>
        <div className="text-[10px] text-gray-500">
          共 {topLevelComponents.length} 个组件
        </div>
      </div>

      <div className="flex-1 overflow-y-auto designer-scrollbar">
        {topLevelComponents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-gray-400">
            <Layers size={24} className="mb-2 opacity-30" />
            <div className="text-xs">暂无组件</div>
          </div>
        ) : (
          <div className="py-2">
            {/* Render in reverse order (top layer first) */}
            {[...topLevelComponents].reverse().map((comp) => (
              <LayerItem
                key={comp.id}
                component={comp}
                isSelected={selectedId === comp.id || selectedIds.includes(comp.id)}
                onSelect={(e) => handleSelect(comp.id, e)}
                onMoveUp={() => moveLayerUp(comp.id)}
                onMoveDown={() => moveLayerDown(comp.id)}
                onMoveToFront={() => moveToFront(comp.id)}
                onMoveToBack={() => moveToBack(comp.id)}
                isFirst={comp === topLevelComponents[0]}
                isLast={comp === topLevelComponents[topLevelComponents.length - 1]}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface LayerItemProps {
  component: DesignerComponent;
  isSelected: boolean;
  onSelect: (e: React.MouseEvent) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onMoveToFront: () => void;
  onMoveToBack: () => void;
  isFirst: boolean;
  isLast: boolean;
}

function LayerItem({
  component,
  isSelected,
  onSelect,
  onMoveUp,
  onMoveDown,
  onMoveToFront,
  onMoveToBack,
  isFirst,
  isLast,
}: LayerItemProps) {
  const getTypeIcon = (type: string) => {
    const icons: Record<string, string> = {
      'bar-chart': '📊',
      'line-chart': '📈',
      'radar-chart': '🎯',
      'area-chart': '📉',
      'gauge-chart': '⏱️',
      'donut-chart': '🍩',
      table: '📋',
      search: '🔍',
      select: '📑',
      text: '📝',
      date: '📅',
      button: '🔘',
      tabs: '🗂️',
      image: '🖼️',
    };
    return icons[type] || '📦';
  };

  return (
    <div
      className="group flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors hover:bg-gray-50"
      style={{
        background: isSelected ? '#eff6ff' : 'transparent',
        borderLeft: isSelected ? '2px solid #3b82f6' : '2px solid transparent',
      }}
      onClick={onSelect}
    >
      {/* Type icon */}
      <span className="text-sm flex-shrink-0">{getTypeIcon(component.type)}</span>

      {/* Component name */}
      <div className="flex-1 min-w-0">
        <div
          className="text-xs truncate"
          style={{
            color: '#1f2937',
            fontWeight: isSelected ? 500 : 400,
          }}
        >
          {component.name}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        {/* Move up */}
        {!isLast && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onMoveUp();
            }}
            className="p-1 rounded hover:bg-gray-200 transition-colors"
            title="上移一层"
          >
            <ChevronUp size={12} className="text-gray-500" />
          </button>
        )}

        {/* Move down */}
        {!isFirst && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onMoveDown();
            }}
            className="p-1 rounded hover:bg-gray-200 transition-colors"
            title="下移一层"
          >
            <ChevronDown size={12} className="text-gray-500" />
          </button>
        )}

        {/* Move to front */}
        {!isLast && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onMoveToFront();
            }}
            className="p-1 rounded hover:bg-gray-200 transition-colors"
            title="移到最前"
          >
            <ChevronsUp size={12} className="text-gray-500" />
          </button>
        )}

        {/* Move to back */}
        {!isFirst && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onMoveToBack();
            }}
            className="p-1 rounded hover:bg-gray-200 transition-colors"
            title="移到最后"
          >
            <ChevronsDown size={12} className="text-gray-500" />
          </button>
        )}
      </div>

      {/* Locked indicator */}
      {component.locked && (
        <Lock size={12} className="text-gray-400 flex-shrink-0" />
      )}
    </div>
  );
}
