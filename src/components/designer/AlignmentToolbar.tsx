'use client';

import { useDesignerStore } from '@/store/designer-store';
import {
  AlignLeft,
  AlignRight,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyEnd,
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignHorizontalSpaceBetween,
  AlignVerticalSpaceBetween,
  Group,
  Ungroup,
} from 'lucide-react';

export function AlignmentToolbar() {
  const selectedIds = useDesignerStore((s) => s.selectedIds);
  const components = useDesignerStore((s) => s.components);
  const alignLeft = useDesignerStore((s) => s.alignLeft);
  const alignRight = useDesignerStore((s) => s.alignRight);
  const alignTop = useDesignerStore((s) => s.alignTop);
  const alignBottom = useDesignerStore((s) => s.alignBottom);
  const alignCenterH = useDesignerStore((s) => s.alignCenterH);
  const alignCenterV = useDesignerStore((s) => s.alignCenterV);
  const distributeH = useDesignerStore((s) => s.distributeH);
  const distributeV = useDesignerStore((s) => s.distributeV);
  const groupComponents = useDesignerStore((s) => s.groupComponents);
  const ungroupComponents = useDesignerStore((s) => s.ungroupComponents);

  const selectedComps = components.filter((c) => selectedIds.includes(c.id));
  const hasMultipleSelected = selectedIds.length > 1;
  const hasThreeOrMoreSelected = selectedIds.length > 2;
  
  // Check if all selected components are in the same group
  const groupIds = new Set(selectedComps.map((c) => c.groupId).filter(Boolean));
  const allInSameGroup = groupIds.size === 1 && selectedComps.every((c) => c.groupId);

  if (!hasMultipleSelected) return null;

  return (
    <div className="flex items-center gap-1 px-2 py-1 bg-white border border-gray-200 rounded-lg shadow-sm">
      {/* Alignment buttons */}
      <div className="flex items-center gap-0.5 border-r border-gray-200 pr-2 mr-2">
        <button
          onClick={alignLeft}
          className="p-1.5 rounded hover:bg-gray-100 transition-colors"
          title="左对齐"
        >
          <AlignLeft size={16} />
        </button>
        <button
          onClick={alignCenterH}
          className="p-1.5 rounded hover:bg-gray-100 transition-colors"
          title="水平居中"
        >
          <AlignCenterHorizontal size={16} />
        </button>
        <button
          onClick={alignRight}
          className="p-1.5 rounded hover:bg-gray-100 transition-colors"
          title="右对齐"
        >
          <AlignRight size={16} />
        </button>
      </div>

      <div className="flex items-center gap-0.5 border-r border-gray-200 pr-2 mr-2">
        <button
          onClick={alignTop}
          className="p-1.5 rounded hover:bg-gray-100 transition-colors"
          title="上对齐"
        >
          <AlignVerticalJustifyStart size={16} />
        </button>
        <button
          onClick={alignCenterV}
          className="p-1.5 rounded hover:bg-gray-100 transition-colors"
          title="垂直居中"
        >
          <AlignCenterVertical size={16} />
        </button>
        <button
          onClick={alignBottom}
          className="p-1.5 rounded hover:bg-gray-100 transition-colors"
          title="下对齐"
        >
          <AlignVerticalJustifyEnd size={16} />
        </button>
      </div>

      {/* Distribute buttons */}
      {hasThreeOrMoreSelected && (
        <div className="flex items-center gap-0.5 border-r border-gray-200 pr-2 mr-2">
          <button
            onClick={distributeH}
            className="p-1.5 rounded hover:bg-gray-100 transition-colors"
            title="水平平均分布"
          >
            <AlignHorizontalSpaceBetween size={16} />
          </button>
          <button
            onClick={distributeV}
            className="p-1.5 rounded hover:bg-gray-100 transition-colors"
            title="垂直平均分布"
          >
            <AlignVerticalSpaceBetween size={16} />
          </button>
        </div>
      )}

      {/* Group buttons */}
      <div className="flex items-center gap-0.5">
        <button
          onClick={() => {
            if (allInSameGroup) {
              ungroupComponents();
            } else {
              groupComponents();
            }
          }}
          className={`p-1.5 rounded transition-colors ${
            allInSameGroup 
              ? 'bg-blue-100 text-blue-600 hover:bg-blue-200' 
              : 'hover:bg-gray-100'
          }`}
          title={allInSameGroup ? '取消编组' : '编组'}
        >
          {allInSameGroup ? <Ungroup size={16} /> : <Group size={16} />}
        </button>
      </div>

      {/* Selection count */}
      <div className="ml-2 text-xs text-gray-500 border-l border-gray-200 pl-2">
        {selectedIds.length} 个组件
      </div>
    </div>
  );
}
