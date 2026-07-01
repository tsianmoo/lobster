'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  ChevronDown,
  ChevronRight,
  Monitor,
  Database,
} from 'lucide-react';

interface SidebarProps {
  activeItem: string;
  onItemClick: (item: string) => void;
}

export function Sidebar({ activeItem, onItemClick }: SidebarProps) {
  const router = useRouter();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    '大屏管理': true,
    '数据管理': true,
  });

  const menuItems = [
    {
      label: '大屏管理',
      icon: LayoutDashboard,
      children: [
        { label: '大屏列表', key: 'dashboards', icon: Monitor },
      ],
    },
    {
      label: '数据管理',
      icon: Database,
      children: [
        { label: '数据表', key: 'data-tables', icon: Database },
      ],
    },
  ];

  const toggleExpand = (label: string) => {
    setExpanded((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const handleItemClick = (key: string) => {
    onItemClick(key);
    if (key === 'dashboards') {
      router.push('/');
    } else if (key === 'data-tables') {
      router.push('/data');
    }
  };

  return (
    <aside className="w-56 h-full bg-white border-r border-gray-200 flex flex-col">
      <div className="h-14 flex items-center px-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
            <Monitor className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-semibold text-gray-800">DataVision</span>
        </div>
      </div>

      <nav className="flex-1 py-2 overflow-y-auto">
        {menuItems.map((item) => (
          <div key={item.label}>
            <button
              onClick={() => toggleExpand(item.label)}
              className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-50 transition-colors"
            >
              {expanded[item.label] ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
              <item.icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>

            {expanded[item.label] && (
              <div className="ml-3">
                {item.children.map((child) => {
                  const ChildIcon = child.icon;
                  const isActive = activeItem === child.key;
                  return (
                    <button
                      key={child.key}
                      onClick={() => handleItemClick(child.key)}
                      className={`w-full flex items-center gap-2 px-4 py-2 text-sm transition-colors ${
                        isActive
                          ? 'text-blue-600 bg-blue-50 border-r-2 border-blue-500'
                          : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                      }`}
                    >
                      <ChildIcon className="w-3.5 h-3.5" />
                      <span>{child.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </nav>
    </aside>
  );
}
