'use client';

import { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface CollapsibleSectionProps {
  title: string;
  icon?: React.ReactNode;
  defaultExpanded?: boolean;
  sectionId: string; // 用于记住展开状态
  children: React.ReactNode;
}

export function CollapsibleSection({ title, icon, defaultExpanded = false, sectionId, children }: CollapsibleSectionProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  // 从 localStorage 恢复展开状态
  useEffect(() => {
    const savedState = localStorage.getItem(`panel-section-${sectionId}`);
    if (savedState !== null) {
      setIsExpanded(savedState === 'true');
    } else {
      setIsExpanded(defaultExpanded);
    }
  }, [sectionId, defaultExpanded]);

  // 保存展开状态到 localStorage
  const toggleExpanded = () => {
    const newState = !isExpanded;
    setIsExpanded(newState);
    localStorage.setItem(`panel-section-${sectionId}`, String(newState));
  };

  return (
    <div className="panel-section mt-5 first:mt-0">
      <button
        className="w-full flex items-center justify-between mb-2 hover:bg-gray-50 -mx-2 px-2 py-1 rounded transition-colors"
        onClick={toggleExpanded}
      >
        <div className="flex items-center gap-1.5">
          {icon}
          <span className="panel-section-title-lg">{title}</span>
        </div>
        {isExpanded ? (
          <ChevronDown size={14} className="text-gray-400" />
        ) : (
          <ChevronRight size={14} className="text-gray-400" />
        )}
      </button>
      {isExpanded && (
        <div className="space-y-1.5">
          {children}
        </div>
      )}
    </div>
  );
}
