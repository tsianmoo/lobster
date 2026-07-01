'use client';

import { useEffect, useRef } from 'react';
import {
  Copy,
  Clipboard,
  Trash2,
  ChevronUp,
  ChevronDown,
  ChevronsUp,
  ChevronsDown,
  Lock,
  Unlock,
} from 'lucide-react';

export interface ContextMenuItem {
  label: string;
  icon?: React.ReactNode;
  action: () => void;
  disabled?: boolean;
  divider?: boolean;
}

interface ContextMenuProps {
  x: number;
  y: number;
  items: ContextMenuItem[];
  onClose: () => void;
}

export function ContextMenu({ x, y, items, onClose }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  // Adjust position to keep menu within viewport
  useEffect(() => {
    if (menuRef.current) {
      const rect = menuRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      if (rect.right > viewportWidth) {
        menuRef.current.style.left = `${x - rect.width}px`;
      }
      if (rect.bottom > viewportHeight) {
        menuRef.current.style.top = `${y - rect.height}px`;
      }
    }
  }, [x, y]);

  return (
    <div
      ref={menuRef}
      className="fixed z-[9999] min-w-[180px] rounded-lg shadow-xl border overflow-hidden"
      style={{
        left: x,
        top: y,
        background: '#ffffff',
        borderColor: '#e5e7eb',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {items.map((item, index) => {
        if (item.divider) {
          return (
            <div
              key={index}
              className="h-px my-1"
              style={{ background: '#e5e7eb' }}
            />
          );
        }

        return (
          <button
            key={index}
            onClick={() => {
              if (!item.disabled) {
                item.action();
                onClose();
              }
            }}
            disabled={item.disabled}
            className="w-full flex items-center gap-3 px-4 py-2 text-left text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              color: '#1f2937',
            }}
            onMouseEnter={(e) => {
              if (!item.disabled) {
                e.currentTarget.style.background = '#f3f4f6';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
          >
            {item.icon && <span className="flex-shrink-0">{item.icon}</span>}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// Helper to create context menu items for a component
export function getComponentContextMenuItems(
  componentId: string | null,
  isLocked: boolean,
  actions: {
    onCopy: () => void;
    onPaste: () => void;
    onDuplicate: () => void;
    onDelete: () => void;
    onToggleLock: () => void;
    onMoveUp: () => void;
    onMoveDown: () => void;
    onMoveToFront: () => void;
    onMoveToBack: () => void;
  },
  hasClipboard: boolean,
  isFirst: boolean,
  isLast: boolean,
): ContextMenuItem[] {
  const items: ContextMenuItem[] = [];

  if (componentId) {
    items.push({
      label: '复制',
      icon: <Copy size={14} />,
      action: actions.onCopy,
    });
    items.push({
      label: '粘贴',
      icon: <Clipboard size={14} />,
      action: actions.onPaste,
      disabled: !hasClipboard,
    });
    items.push({
      label: '复制为副本',
      icon: <Copy size={14} />,
      action: actions.onDuplicate,
    });
    items.push({
      label: '删除',
      icon: <Trash2 size={14} />,
      action: actions.onDelete,
      divider: true,
    });
    items.push({
      label: isLocked ? '解锁' : '锁定',
      icon: isLocked ? <Unlock size={14} /> : <Lock size={14} />,
      action: actions.onToggleLock,
      divider: true,
    });
    items.push({
      label: '上移一层',
      icon: <ChevronUp size={14} />,
      action: actions.onMoveUp,
      disabled: isLast,
    });
    items.push({
      label: '下移一层',
      icon: <ChevronDown size={14} />,
      action: actions.onMoveDown,
      disabled: isFirst,
    });
    items.push({
      label: '移到最前',
      icon: <ChevronsUp size={14} />,
      action: actions.onMoveToFront,
      disabled: isLast,
    });
    items.push({
      label: '移到最后',
      icon: <ChevronsDown size={14} />,
      action: actions.onMoveToBack,
      disabled: isFirst,
    });
  } else {
    // Canvas context menu
    items.push({
      label: '粘贴',
      icon: <Clipboard size={14} />,
      action: actions.onPaste,
      disabled: !hasClipboard,
    });
  }

  return items;
}
