'use client';

import { useRef, useState, useCallback, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useDesignerStore } from '@/store/designer-store';
import { ChartRenderer } from './ChartRenderer';
import { UIComponentRenderer } from './UIComponentRenderer';
import { Trash2, Copy, Lock, Database, X } from 'lucide-react';
import { DataSourcePanel } from './DataSourcePanel';
import type { DesignerComponent, Position, Size, TabsConfig, ContainerConfig } from '@/types/designer';

type ResizeDir = 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'e' | 'w' | null;

// Helper to convert border radius to CSS value
function getBorderRadiusValue(value: number | { topLeft: number; topRight: number; bottomLeft: number; bottomRight: number }): string {
  if (typeof value === 'number') {
    return `${value}px`;
  }
  return `${value.topLeft}px ${value.topRight}px ${value.bottomRight}px ${value.bottomLeft}px`;
}

// Helper to convert padding to CSS value
function getPaddingValue(value: number | { top: number; right: number; bottom: number; left: number }): string {
  if (typeof value === 'number') {
    return `${value}px`;
  }
  return `${value.top}px ${value.right}px ${value.bottom}px ${value.left}px`;
}

interface SnapLine {
  type: 'horizontal' | 'vertical';
  position: number; // px offset on canvas
  start: number;    // perpendicular start
  end: number;      // perpendicular end
}

interface SnapResult {
  lines: SnapLine[];
  offsetX: number;  // snap correction for x
  offsetY: number;  // snap correction for y
}

interface DistanceLine {
  type: 'horizontal' | 'vertical';
  // The line showing the gap
  x1: number; y1: number;
  x2: number; y2: number;
  // Label position
  labelX: number; labelY: number;
  // Distance value in px
  distance: number;
}

const SNAP_THRESHOLD = 6;

function calcSnap(
  currentRect: { x: number; y: number; w: number; h: number },
  otherRects: { x: number; y: number; w: number; h: number }[],
  canvasW: number,
  canvasH: number,
  snapThreshold: number = SNAP_THRESHOLD
): SnapResult {
  const lines: SnapLine[] = [];
  let offsetX = 0;
  let offsetY = 0;
  let minDx = SNAP_THRESHOLD + 1;
  let minDy = SNAP_THRESHOLD + 1;

  // Current edges & center
  const cL = currentRect.x;
  const cR = currentRect.x + currentRect.w;
  const cT = currentRect.y;
  const cB = currentRect.y + currentRect.h;
  const cCX = currentRect.x + currentRect.w / 2;
  const cCY = currentRect.y + currentRect.h / 2;

  // Reference points: other components + canvas edges + canvas center
  const refXs: { val: number; y1: number; y2: number; source: 'other' | 'canvas' }[] = [];
  const refYs: { val: number; x1: number; x2: number; source: 'other' | 'canvas' }[] = [];

  // Canvas references
  refXs.push({ val: 0, y1: 0, y2: canvasH, source: 'canvas' });
  refXs.push({ val: canvasW / 2, y1: 0, y2: canvasH, source: 'canvas' });
  refXs.push({ val: canvasW, y1: 0, y2: canvasH, source: 'canvas' });
  refYs.push({ val: 0, x1: 0, x2: canvasW, source: 'canvas' });
  refYs.push({ val: canvasH / 2, x1: 0, x2: canvasW, source: 'canvas' });
  refYs.push({ val: canvasH, x1: 0, x2: canvasW, source: 'canvas' });

  for (const r of otherRects) {
    const rL = r.x;
    const rR = r.x + r.w;
    const rT = r.y;
    const rB = r.y + r.h;
    const rCX = r.x + r.w / 2;
    const rCY = r.y + r.h / 2;

    refXs.push({ val: rL, y1: rT, y2: rB, source: 'other' });
    refXs.push({ val: rR, y1: rT, y2: rB, source: 'other' });
    refXs.push({ val: rCX, y1: rT, y2: rB, source: 'other' });

    refYs.push({ val: rT, x1: rL, x2: rR, source: 'other' });
    refYs.push({ val: rB, x1: rL, x2: rR, source: 'other' });
    refYs.push({ val: rCY, x1: rL, x2: rR, source: 'other' });
  }

  // Check vertical snap (X axis)
  const xChecks = [
    { cur: cL,  refs: refXs },
    { cur: cR,  refs: refXs },
    { cur: cCX, refs: refXs },
  ];

  for (const check of xChecks) {
    for (const ref of check.refs) {
      const d = ref.val - check.cur;
      if (Math.abs(d) < minDx) {
        minDx = Math.abs(d);
        offsetX = d;
      }
    }
  }

  // Check horizontal snap (Y axis)
  const yChecks = [
    { cur: cT,  refs: refYs },
    { cur: cB,  refs: refYs },
    { cur: cCY, refs: refYs },
  ];

  for (const check of yChecks) {
    for (const ref of check.refs) {
      const d = ref.val - check.cur;
      if (Math.abs(d) < minDy) {
        minDy = Math.abs(d);
        offsetY = d;
      }
    }
  }

  // Apply snap and generate lines
  if (minDx <= SNAP_THRESHOLD) {
    const snappedX = cL + offsetX;
    const snappedR = snappedX + currentRect.w;
    const snappedCX = snappedX + currentRect.w / 2;
    // Find which reference matched
    for (const ref of refXs) {
      const matches = [snappedX, snappedR, snappedCX].some(v => Math.abs(v - ref.val) < 1);
      if (matches) {
        // Calculate line extent
        const ys = [cT + offsetY, cB + offsetY];
        if (ref.source === 'other') {
          ys.push(ref.y1, ref.y2);
        }
        lines.push({
          type: 'vertical',
          position: ref.val,
          start: Math.min(...ys),
          end: Math.max(...ys),
        });
      }
    }
  } else {
    offsetX = 0;
  }

  if (minDy <= SNAP_THRESHOLD) {
    const snappedY = cT + offsetY;
    const snappedB = snappedY + currentRect.h;
    const snappedCY = snappedY + currentRect.h / 2;
    for (const ref of refYs) {
      const matches = [snappedY, snappedB, snappedCY].some(v => Math.abs(v - ref.val) < 1);
      if (matches) {
        const xs = [cL + offsetX, cR + offsetX];
        if (ref.source === 'other') {
          xs.push(ref.x1, ref.x2);
        }
        lines.push({
          type: 'horizontal',
          position: ref.val,
          start: Math.min(...xs),
          end: Math.max(...xs),
        });
      }
    }
  } else {
    offsetY = 0;
  }

  return { lines, offsetX, offsetY };
}

/**
 * Calculate distance indicators between the current component and all other components.
 * Shows horizontal gap when components overlap vertically, and vertical gap when they overlap horizontally.
 */
function calcDistances(
  currentRect: { x: number; y: number; w: number; h: number },
  otherRects: { x: number; y: number; w: number; h: number }[],
  canvasW: number,
  canvasH: number,
): DistanceLine[] {
  const distances: DistanceLine[] = [];
  const { x: cx, y: cy, w: cw, h: ch } = currentRect;
  const cBottom = cy + ch;
  const cRight = cx + cw;
  const cCenterY = cy + ch / 2;
  const cCenterX = cx + cw / 2;

  // Distance to canvas edges
  // Left edge
  if (cx > 0 && cx < 500) {
    distances.push({
      type: 'horizontal',
      x1: 0, y1: cCenterY,
      x2: cx, y2: cCenterY,
      labelX: cx / 2,
      labelY: cCenterY - 8,
      distance: Math.round(cx),
    });
  }

  // Right edge
  if (canvasW - cRight > 0 && canvasW - cRight < 500) {
    distances.push({
      type: 'horizontal',
      x1: cRight, y1: cCenterY,
      x2: canvasW, y2: cCenterY,
      labelX: (cRight + canvasW) / 2,
      labelY: cCenterY - 8,
      distance: Math.round(canvasW - cRight),
    });
  }

  // Top edge
  if (cy > 0 && cy < 500) {
    distances.push({
      type: 'vertical',
      x1: cCenterX, y1: 0,
      x2: cCenterX, y2: cy,
      labelX: cCenterX + 8,
      labelY: cy / 2,
      distance: Math.round(cy),
    });
  }

  // Bottom edge
  if (canvasH - cBottom > 0 && canvasH - cBottom < 500) {
    distances.push({
      type: 'vertical',
      x1: cCenterX, y1: cBottom,
      x2: cCenterX, y2: canvasH,
      labelX: cCenterX + 8,
      labelY: (cBottom + canvasH) / 2,
      distance: Math.round(canvasH - cBottom),
    });
  }

  for (const r of otherRects) {
    const rBottom = r.y + r.h;
    const rRight = r.x + r.w;
    const rCenterY = r.y + r.h / 2;
    const rCenterX = r.x + r.w / 2;

    // Check vertical overlap (for horizontal distance)
    const vOverlap = cy < rBottom && cBottom > r.y;
    // Check horizontal overlap (for vertical distance)
    const hOverlap = cx < rRight && cRight > r.x;

    // Horizontal distance (left/right gap)
    if (vOverlap) {
      let gap = 0;
      let lineX1 = 0, lineX2 = 0;
      const lineY = (Math.max(cy, r.y) + Math.min(cBottom, rBottom)) / 2;

      if (cRight <= r.x) {
        // Current is to the left of other
        gap = r.x - cRight;
        lineX1 = cRight;
        lineX2 = r.x;
      } else if (rRight <= cx) {
        // Current is to the right of other
        gap = cx - rRight;
        lineX1 = rRight;
        lineX2 = cx;
      }

      if (gap > 0 && gap < 500) {
        distances.push({
          type: 'horizontal',
          x1: lineX1, y1: lineY,
          x2: lineX2, y2: lineY,
          labelX: (lineX1 + lineX2) / 2,
          labelY: lineY - 8,
          distance: Math.round(gap),
        });
      }
    }

    // Vertical distance (top/bottom gap)
    if (hOverlap) {
      let gap = 0;
      let lineY1 = 0, lineY2 = 0;
      const lineX = (Math.max(cx, r.x) + Math.min(cRight, rRight)) / 2;

      if (cBottom <= r.y) {
        // Current is above other
        gap = r.y - cBottom;
        lineY1 = cBottom;
        lineY2 = r.y;
      } else if (rBottom <= cy) {
        // Current is below other
        gap = cy - rBottom;
        lineY1 = rBottom;
        lineY2 = cy;
      }

      if (gap > 0 && gap < 500) {
        distances.push({
          type: 'vertical',
          x1: lineX, y1: lineY1,
          x2: lineX, y2: lineY2,
          labelX: lineX + 8,
          labelY: (lineY1 + lineY2) / 2,
          distance: Math.round(gap),
        });
      }
    }
  }

  return distances;
}

export function Canvas() {
  const {
    components,
    selectedId,
    selectedIds,
    selectComponent,
    selectComponents,
    toggleSelectComponent,
    updateComponentPosition,
    updateComponentSize,
    removeComponent,
    removeComponents,
    duplicateComponent,
    toggleComponentVisibility,
    pageConfig,
    isPreview,
    zoom,
    setActivePanel,
    togglePageSettings,
    addChildToTab,
    removeChildFromTab,
    addChildToContainer,
    removeChildFromContainer,
  } = useDesignerStore();

  const canvasRef = useRef<HTMLDivElement>(null);
  // Track double-click on grouped components
  const lastClickRef = useRef<{ time: number; compId: string }>({ time: 0, compId: '' });
  const [dragState, setDragState] = useState<{
    componentId: string;
    startX: number;
    startY: number;
    startPos: Position;
    // Store initial positions of all selected components for multi-drag
    allStartPositions?: Map<string, Position>;
  } | null>(null);
  const [resizeState, setResizeState] = useState<{
    componentId: string;
    dir: ResizeDir;
    startX: number;
    startY: number;
    startSize: Size;
    startPos: Position;
    childrenInitialState?: Array<{
      id: string;
      position: Position;
      size: Size;
    }>;
  } | null>(null);
  const [snapLines, setSnapLines] = useState<SnapLine[]>([]);
  const [distanceLines, setDistanceLines] = useState<DistanceLine[]>([]);
  // Offset for rendering snap lines (when dragging tab children, lines are in relative coords)
  const [snapLineOffset, setSnapLineOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Drag-over-tab visual feedback state
  const [dragOverTabId, setDragOverTabId] = useState<string | null>(null);
  const [isDraggingOutOfTab, setIsDraggingOutOfTab] = useState(false);
  // Drag-over-container visual feedback state
  const [dragOverContainerId, setDragOverContainerId] = useState<string | null>(null);
  const [isDraggingOutOfContainer, setIsDraggingOutOfContainer] = useState(false);

  // Canvas panning state
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0, startOffsetX: 0, startOffsetY: 0 });
  const [spaceHeld, setSpaceHeld] = useState(false);

  // Other components' rects for snap calculation
  const otherRects = useMemo(() => {
    if (selectedIds.length === 0 && !selectedId) return [];
    
    // Get the primary selected component
    const primarySelectedId = selectedIds.length > 0 ? selectedIds[0] : selectedId;
    const selectedComp = components.find(c => c.id === primarySelectedId);
    if (!selectedComp) return [];

    // If selected component is inside a parent (tab or container), only include siblings in the same parent
    // Use RELATIVE coordinates (relative to parent content area)
    if (selectedComp.parentId) {
      const parentComp = components.find(c => c.id === selectedComp.parentId);
      if (!parentComp) return [];
      
      // For tabs: filter by parentTab
      if (parentComp.type === 'tabs') {
        return components
          .filter(c => 
            !selectedIds.includes(c.id) && 
            c.id !== selectedId &&
            c.visible && 
            c.parentId === selectedComp.parentId && 
            c.parentTab === selectedComp.parentTab
          )
          .map(c => ({
            x: c.position.x,
            y: c.position.y,
            w: c.size.width,
            h: c.size.height,
          }));
      }
      
      // For containers: only filter by parentId (no parentTab)
      if (parentComp.type === 'container') {
        return components
          .filter(c => 
            !selectedIds.includes(c.id) && 
            c.id !== selectedId &&
            c.visible && 
            c.parentId === selectedComp.parentId
          )
          .map(c => ({
            x: c.position.x,
            y: c.position.y,
            w: c.size.width,
            h: c.size.height,
          }));
      }
    }

    // For top-level components, include other top-level components
    // Use ABSOLUTE coordinates
    return components
      .filter(c => !selectedIds.includes(c.id) && c.id !== selectedId && c.visible && !c.parentId)
      .map(c => ({
        x: c.position.x,
        y: c.position.y,
        w: c.size.width,
        h: c.size.height,
      }));
  }, [components, selectedId, selectedIds]);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent, compId: string) => {
      if (isPreview) return;
      e.stopPropagation();
      e.preventDefault(); // 防止拖动时选中文本
      // Get latest components from store to avoid stale closure
      const latestComponents = useDesignerStore.getState().components;
      const comp = latestComponents.find((c) => c.id === compId);
      if (!comp || comp.locked) return;

      // Shift+Click for multi-select
      if (e.shiftKey) {
        toggleSelectComponent(compId);
        useDesignerStore.setState({ editingId: null });
      } else {
        if (comp.groupId) {
          // Get all group member IDs
          const groupIds = latestComponents
            .filter(c => c.groupId === comp.groupId)
            .map(c => c.id);
          
          // Check if the entire group is already selected
          const isGroupFullySelected = groupIds.every(id => selectedIds.includes(id));
          
          if (isGroupFullySelected) {
            // Click on already selected group: select whole group
            selectComponents(groupIds);
          } else {
            // First click on group: select the whole group
            selectComponents(groupIds);
          }
        } else {
          // Single click: select component and show its config panel
          selectComponent(compId);
        }
        useDesignerStore.setState({ editingId: compId });
      }
      
      // Store initial positions of ALL selected components for multi-drag
      const currentSelectedIds = comp.groupId
        ? latestComponents.filter(c => c.groupId === comp.groupId).map(c => c.id)
        : selectedIds.includes(compId)
          ? selectedIds
          : [compId];
      const allStartPositions = new Map<string, Position>();
      for (const id of currentSelectedIds) {
        const c = latestComponents.find(cc => cc.id === id);
        if (c) allStartPositions.set(id, { ...c.position });
      }

      setDragState({
        componentId: compId,
        startX: e.clientX,
        startY: e.clientY,
        startPos: { ...comp.position },
        allStartPositions,
      });
    },
    [isPreview, selectComponent, selectComponents, toggleSelectComponent, selectedIds]
  );

  const handleResizeStart = useCallback(
    (e: React.MouseEvent, compId: string, dir: ResizeDir) => {
      if (isPreview) return;
      e.stopPropagation();
      e.preventDefault();
      const comp = components.find((c) => c.id === compId);
      if (!comp) return;

      // 如果是容器组件，记录子组件的初始状态
      let childrenInitialState: Array<{
        id: string;
        position: Position;
        size: Size;
      }> | undefined;
      
      if (comp.type === 'container') {
        const containerChildren = components.filter(c => c.parentId === compId);
        childrenInitialState = containerChildren.map(child => ({
          id: child.id,
          position: { ...child.position },
          size: { ...child.size },
        }));
      }

      setResizeState({
        componentId: compId,
        dir,
        startX: e.clientX,
        startY: e.clientY,
        startSize: { ...comp.size },
        startPos: { ...comp.position },
        childrenInitialState,
      });
    },
    [components, isPreview]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (dragState) {
        // 在进入 requestAnimationFrame 之前捕获所有需要的值
        // 因为事件对象在异步回调中可能被回收
        const altKey = e.altKey;
        const clientX = e.clientX;
        const clientY = e.clientY;
        
        // 使用 requestAnimationFrame 优化拖拽性能
        requestAnimationFrame(() => {
          const dx = (clientX - dragState.startX) / zoom;
          const dy = (clientY - dragState.startY) / zoom;
          const comp = components.find(c => c.id === dragState.componentId);
          if (!comp) return;

          // Check if component is inside a tab
          const isInsideTab = !!comp.parentId && components.find(c => c.id === comp.parentId)?.type === 'tabs';
          let parentTab: DesignerComponent | undefined;
          let tabBounds = { x: 0, y: 0, w: pageConfig.width, h: pageConfig.height };
          
          if (isInsideTab) {
            parentTab = components.find(c => c.id === comp.parentId);
            if (parentTab) {
              tabBounds = {
                x: 0, // Relative to tab content area
                y: 0,
                w: parentTab.size.width,
                h: parentTab.size.height - 32, // Exclude tab header
              };
            }
          }

          // Check if component is inside a container
          const isInsideContainer = !!comp.parentId && components.find(c => c.id === comp.parentId)?.type === 'container';
          let parentContainer: DesignerComponent | undefined;
          
          if (isInsideContainer) {
            parentContainer = components.find(c => c.id === comp.parentId);
            if (parentContainer) {
              const containerConfig = parentContainer.config as ContainerConfig;
              const titleHeight = containerConfig.showTitle ? containerConfig.titleHeight : 0;
              const padding = containerConfig.padding || 0;
              tabBounds = {
                x: padding, // Left padding
                y: padding, // Top padding
                w: parentContainer.size.width - padding, // Right padding
                h: parentContainer.size.height - titleHeight - padding, // Bottom padding
              };
            }
          }

          // Calculate new position in the component's coordinate system
          const gridSize = pageConfig.componentSpacing || 8;
          
          // 按住 Alt 键时跳过网格对齐，允许自由微调
          // 使用外部捕获的 altKey 变量，而不是 e.altKey
          const isAltPressed = altKey;
          let newX, newY;
          
          if (isAltPressed) {
            // Alt 键按下：直接使用鼠标位置，不吸附网格
            newX = dragState.startPos.x + dx;
            newY = dragState.startPos.y + dy;
          } else {
            // 正常模式：吸附到网格
            newX = Math.round((dragState.startPos.x + dx) / gridSize) * gridSize;
            newY = Math.round((dragState.startPos.y + dy) / gridSize) * gridSize;
          }

          // 容器内组件拖拽时不限制范围，允许拖出容器
          // 松手时再判断是否需要移出容器
          if (!isInsideContainer) {
            // Constrain within bounds (only for top-level and tab children)
            newX = Math.max(tabBounds.x, Math.min(newX, tabBounds.w - comp.size.width));
            newY = Math.max(tabBounds.y, Math.min(newY, tabBounds.h - comp.size.height));
          }

          // 按住 Alt 键时禁用磁吸，允许自由微调
          
          // Snap calculation (in component's coordinate system)
          if (!isAltPressed) {
            const snap = calcSnap(
              { x: newX, y: newY, w: comp.size.width, h: comp.size.height },
              otherRects,
              tabBounds.w,
              tabBounds.h,
              gridSize
            );
            newX = Math.round((newX + snap.offsetX) / gridSize) * gridSize;
            newY = Math.round((newY + snap.offsetY) / gridSize) * gridSize;
            setSnapLines(snap.lines);
          } else {
            // Alt 键按下时清除磁吸线
            setSnapLines([]);
          }

          // Re-constrain after snap (only for non-container children)
          if (!isInsideContainer) {
            newX = Math.max(tabBounds.x, Math.min(newX, tabBounds.w - comp.size.width));
            newY = Math.max(tabBounds.y, Math.min(newY, tabBounds.h - comp.size.height));
          }

          setDistanceLines(calcDistances(
            { x: newX, y: newY, w: comp.size.width, h: comp.size.height },
            otherRects,
            tabBounds.w,
            tabBounds.h,
          ));
          // If inside tab, offset snap/distance lines to absolute coords for rendering
          if (isInsideTab && parentTab) {
            const offset = { x: parentTab.position.x, y: parentTab.position.y + 32 };
            setSnapLineOffset(offset);
            // Also offset distance lines
            setDistanceLines(prev => prev.map(dl => ({
              ...dl,
              x1: dl.x1 + offset.x,
              y1: dl.y1 + offset.y,
              x2: dl.x2 + offset.x,
              y2: dl.y2 + offset.y,
              labelX: dl.labelX + offset.x,
              labelY: dl.labelY + offset.y,
            })));
          } else if (isInsideContainer && parentContainer) {
            // If inside container, offset snap/distance lines to absolute coords for rendering
            const containerConfig = parentContainer.config as ContainerConfig;
            const titleHeight = containerConfig.showTitle ? containerConfig.titleHeight : 0;
            const offset = { x: parentContainer.position.x, y: parentContainer.position.y + titleHeight };
            setSnapLineOffset(offset);
            // Also offset distance lines
            setDistanceLines(prev => prev.map(dl => ({
              ...dl,
              x1: dl.x1 + offset.x,
              y1: dl.y1 + offset.y,
              x2: dl.x2 + offset.x,
              y2: dl.y2 + offset.y,
              labelX: dl.labelX + offset.x,
              labelY: dl.labelY + offset.y,
            })));
          } else {
            setSnapLineOffset({ x: 0, y: 0 });
          }

          // Store position (relative for tab children, absolute for root)
          updateComponentPosition(dragState.componentId, { x: newX, y: newY });

          // Move all other selected components together using saved initial positions
          const deltaX = newX - dragState.startPos.x;
          const deltaY = newY - dragState.startPos.y;
          if (selectedIds.length > 1 && (deltaX !== 0 || deltaY !== 0) && dragState.allStartPositions) {
            for (const id of selectedIds) {
              if (id === dragState.componentId) continue;
              const otherComp = components.find(c => c.id === id);
              if (!otherComp) continue;
              
              // Only move if it's in the same tab (or both are top-level)
              if (otherComp.parentId === comp.parentId && otherComp.parentTab === comp.parentTab) {
                // Use saved initial position to avoid accumulating drift
                const startPos = dragState.allStartPositions.get(id);
                if (startPos) {
                  const newOtherX = startPos.x + deltaX;
                  const newOtherY = startPos.y + deltaY;
                  updateComponentPosition(id, { x: newOtherX, y: newOtherY });
                }
              }
            }
          }

          // Drag-over-tab and drag-over-container visual feedback (only for top-level components)
          if (!isInsideTab && !isInsideContainer) {
            const absX = newX;
            const absY = newY;
            const draggedCenter = {
            x: absX + comp.size.width / 2,
            y: absY + comp.size.height / 2,
          };

          let overTabId: string | null = null;
          let overContainerId: string | null = null;
          
          // Check tabs
          for (const tabComp of components.filter(c => c.type === 'tabs' && c.id !== comp.id)) {
            const tabRect = {
              x: tabComp.position.x,
              y: tabComp.position.y + 32,
              w: tabComp.size.width,
              h: tabComp.size.height - 32,
            };
            if (
              draggedCenter.x >= tabRect.x &&
              draggedCenter.x <= tabRect.x + tabRect.w &&
              draggedCenter.y >= tabRect.y &&
              draggedCenter.y <= tabRect.y + tabRect.h
            ) {
              overTabId = tabComp.id;
              break;
            }
          }
          
          // Check containers
          if (!overTabId) {
            for (const containerComp of components.filter(c => c.type === 'container' && c.id !== comp.id)) {
              const containerConfig = containerComp.config as ContainerConfig;
              const titleHeight = containerConfig.showTitle ? containerConfig.titleHeight : 0;
              const containerRect = {
                x: containerComp.position.x,
                y: containerComp.position.y + titleHeight,
                w: containerComp.size.width,
                h: containerComp.size.height - titleHeight,
              };
              if (
                draggedCenter.x >= containerRect.x &&
                draggedCenter.x <= containerRect.x + containerRect.w &&
                draggedCenter.y >= containerRect.y &&
                draggedCenter.y <= containerRect.y + containerRect.h
              ) {
                overContainerId = containerComp.id;
                break;
              }
            }
          }
          
          setDragOverTabId(overTabId);
          setDragOverContainerId(overContainerId);
          setIsDraggingOutOfTab(false);
          setIsDraggingOutOfContainer(false);
        } else {
          // For components inside a tab, check if dragging out
          if (parentTab) {
            const parentTabRect = {
              x: parentTab.position.x,
              y: parentTab.position.y + 32,
              w: parentTab.size.width,
              h: parentTab.size.height - 32,
            };
            // Convert relative position to absolute for boundary check
            const absX = newX + parentTab.position.x;
            const absY = newY + parentTab.position.y + 32;
            const isOutsideParent =
              absX + comp.size.width <= parentTabRect.x ||
              absX >= parentTabRect.x + parentTabRect.w ||
              absY + comp.size.height <= parentTabRect.y ||
              absY >= parentTabRect.y + parentTabRect.h;
            setIsDraggingOutOfTab(isOutsideParent);
          }
          setDragOverTabId(null);
          
          // For components inside a container, check if dragging out
          if (parentContainer) {
            const containerConfig = parentContainer.config as ContainerConfig;
            const titleHeight = containerConfig.showTitle ? containerConfig.titleHeight : 0;
            const parentContainerRect = {
              x: parentContainer.position.x,
              y: parentContainer.position.y + titleHeight,
              w: parentContainer.size.width,
              h: parentContainer.size.height - titleHeight,
            };
            // Convert relative position to absolute for boundary check
            const absX = newX + parentContainer.position.x;
            const absY = newY + parentContainer.position.y + titleHeight;
            const isOutsideParent =
              absX + comp.size.width <= parentContainerRect.x ||
              absX >= parentContainerRect.x + parentContainerRect.w ||
              absY + comp.size.height <= parentContainerRect.y ||
              absY >= parentContainerRect.y + parentContainerRect.h;
            setIsDraggingOutOfContainer(isOutsideParent);
          }
          setDragOverContainerId(null);
        }
        }); // 闭合 requestAnimationFrame
      }
      if (resizeState) {
        const dx = (e.clientX - resizeState.startX) / zoom;
        const dy = (e.clientY - resizeState.startY) / zoom;
        const { dir, startSize, startPos, componentId } = resizeState;
        const gridSize = pageConfig.componentSpacing || 8;
        let newW = startSize.width;
        let newH = startSize.height;
        let newX = startPos.x;
        let newY = startPos.y;

        // Edge handles
        if (dir === 'e') {
          newW = Math.max(60, Math.round((startSize.width + dx) / gridSize) * gridSize);
        } else if (dir === 'w') {
          newW = Math.max(60, Math.round((startSize.width - dx) / gridSize) * gridSize);
          newX = startPos.x + startSize.width - newW;
        } else if (dir === 's') {
          newH = Math.max(30, Math.round((startSize.height + dy) / gridSize) * gridSize);
        } else if (dir === 'n') {
          newH = Math.max(30, Math.round((startSize.height - dy) / gridSize) * gridSize);
          newY = startPos.y + startSize.height - newH;
        }
        // Corner handles
        else if (dir === 'se') {
          newW = Math.max(60, Math.round((startSize.width + dx) / gridSize) * gridSize);
          newH = Math.max(30, Math.round((startSize.height + dy) / gridSize) * gridSize);
        } else if (dir === 'sw') {
          newW = Math.max(60, Math.round((startSize.width - dx) / gridSize) * gridSize);
          newH = Math.max(30, Math.round((startSize.height + dy) / gridSize) * gridSize);
          newX = startPos.x + startSize.width - newW;
        } else if (dir === 'ne') {
          newW = Math.max(60, Math.round((startSize.width + dx) / gridSize) * gridSize);
          newH = Math.max(30, Math.round((startSize.height - dy) / gridSize) * gridSize);
          newY = startPos.y + startSize.height - newH;
        } else if (dir === 'nw') {
          newW = Math.max(60, Math.round((startSize.width - dx) / gridSize) * gridSize);
          newH = Math.max(30, Math.round((startSize.height - dy) / gridSize) * gridSize);
          newX = startPos.x + startSize.width - newW;
          newY = startPos.y + startSize.height - newH;
        }

        // Snap during resize
        const comp = components.find(c => c.id === componentId);
        if (comp) {
          // 检查组件是否在容器内
          const isInsideContainer = !!comp.parentId && components.find(c => c.id === comp.parentId)?.type === 'container';
          let parentContainer: DesignerComponent | undefined;
          let containerPadding = 0;
          let resizeBounds = { w: pageConfig.width, h: pageConfig.height };
          
          if (isInsideContainer) {
            parentContainer = components.find(c => c.id === comp.parentId);
            if (parentContainer) {
              const containerConfig = parentContainer.config as ContainerConfig;
              const titleHeight = containerConfig.showTitle ? containerConfig.titleHeight : 0;
              containerPadding = containerConfig.padding || 0;
              resizeBounds = {
                w: parentContainer.size.width - containerPadding,
                h: parentContainer.size.height - titleHeight - containerPadding,
              };
            }
          }
          
          // 构建 snap 参考矩形（包含容器边界）
          const snapRects = [...otherRects];
          if (isInsideContainer && parentContainer) {
            // 添加容器边界作为 snap 参考（考虑 padding）
            snapRects.push(
              { x: containerPadding, y: containerPadding, w: resizeBounds.w - containerPadding, h: 0 }, // 上边
              { x: containerPadding, y: resizeBounds.h - containerPadding, w: resizeBounds.w - containerPadding, h: 0 }, // 下边
              { x: containerPadding, y: containerPadding, w: 0, h: resizeBounds.h - containerPadding * 2 }, // 左边
              { x: resizeBounds.w - containerPadding, y: containerPadding, w: 0, h: resizeBounds.h - containerPadding * 2 }, // 右边
            );
          }
          
          const snap = calcSnap(
            { x: newX, y: newY, w: newW, h: newH },
            snapRects,
            resizeBounds.w,
            resizeBounds.h,
            pageConfig.componentSpacing
          );
          // Apply snap corrections
          if (dir === 'e' || dir === 'se' || dir === 'ne') {
            newW = Math.max(60, newW + snap.offsetX);
          } else if (dir === 'w' || dir === 'sw' || dir === 'nw') {
            const correctedW = Math.max(60, newW - snap.offsetX);
            newX = newX + (newW - correctedW);
            newW = correctedW;
          }
          if (dir === 's' || dir === 'se' || dir === 'sw') {
            newH = Math.max(30, newH + snap.offsetY);
          } else if (dir === 'n' || dir === 'ne' || dir === 'nw') {
            const correctedH = Math.max(30, newH - snap.offsetY);
            newY = newY + (newH - correctedH);
            newH = correctedH;
          }
          setSnapLines(snap.lines);
          
          // 容器内组件 resize 时，计算与容器边界的距离线
          if (isInsideContainer && parentContainer) {
            const distanceLines: DistanceLine[] = [];
            const rect = { x: newX, y: newY, w: newW, h: newH };
            const bounds = {
              left: containerPadding,
              right: resizeBounds.w - containerPadding,
              top: containerPadding,
              bottom: resizeBounds.h - containerPadding,
            };
            
            // 左边距离
            const distLeft = rect.x - bounds.left;
            if (distLeft > 0) {
              distanceLines.push({
                type: 'horizontal',
                x1: bounds.left,
                y1: rect.y + rect.h / 2,
                x2: rect.x,
                y2: rect.y + rect.h / 2,
                distance: distLeft,
                labelX: (bounds.left + rect.x) / 2,
                labelY: rect.y + rect.h / 2,
              });
            }
            // 右边距离
            const distRight = bounds.right - (rect.x + rect.w);
            if (distRight > 0) {
              distanceLines.push({
                type: 'horizontal',
                x1: rect.x + rect.w,
                y1: rect.y + rect.h / 2,
                x2: bounds.right,
                y2: rect.y + rect.h / 2,
                distance: distRight,
                labelX: (rect.x + rect.w + bounds.right) / 2,
                labelY: rect.y + rect.h / 2,
              });
            }
            // 上边距离
            const distTop = rect.y - bounds.top;
            if (distTop > 0) {
              distanceLines.push({
                type: 'vertical',
                x1: rect.x + rect.w / 2,
                y1: bounds.top,
                x2: rect.x + rect.w / 2,
                y2: rect.y,
                distance: distTop,
                labelX: rect.x + rect.w / 2,
                labelY: (bounds.top + rect.y) / 2,
              });
            }
            // 下边距离
            const distBottom = bounds.bottom - (rect.y + rect.h);
            if (distBottom > 0) {
              distanceLines.push({
                type: 'vertical',
                x1: rect.x + rect.w / 2,
                y1: rect.y + rect.h,
                x2: rect.x + rect.w / 2,
                y2: bounds.bottom,
                distance: distBottom,
                labelX: rect.x + rect.w / 2,
                labelY: (rect.y + rect.h + bounds.bottom) / 2,
              });
            }
            
            // 偏移到绝对坐标
            const containerConfig = parentContainer.config as ContainerConfig;
            const titleHeight = containerConfig.showTitle ? containerConfig.titleHeight : 0;
            const offset = { x: parentContainer.position.x, y: parentContainer.position.y + titleHeight };
            setDistanceLines(distanceLines.map(dl => ({
              ...dl,
              x1: dl.x1 + offset.x,
              y1: dl.y1 + offset.y,
              x2: dl.x2 + offset.x,
              y2: dl.y2 + offset.y,
              labelX: dl.labelX + offset.x,
              labelY: dl.labelY + offset.y,
            })));
          } else {
            setDistanceLines(calcDistances(
              { x: newX, y: newY, w: newW, h: newH },
              otherRects,
              pageConfig.width,
              pageConfig.height,
            ));
          }
          
          // 容器内组件约束：不能超过内边距
          if (isInsideContainer && parentContainer) {
            const maxRight = resizeBounds.w - containerPadding;
            const maxBottom = resizeBounds.h - containerPadding;
            
            // 约束右边界
            if (newX + newW > maxRight) {
              if (dir === 'e' || dir === 'ne' || dir === 'se') {
                newW = maxRight - newX;
              }
            }
            // 约束下边界
            if (newY + newH > maxBottom) {
              if (dir === 's' || dir === 'se' || dir === 'sw') {
                newH = maxBottom - newY;
              }
            }
            // 约束左边界
            if (newX < containerPadding) {
              if (dir === 'w' || dir === 'nw' || dir === 'sw') {
                const correctedW = newW - (containerPadding - newX);
                newX = containerPadding;
                newW = Math.max(16, correctedW);
              }
            }
            // 约束上边界
            if (newY < containerPadding) {
              if (dir === 'n' || dir === 'ne' || dir === 'nw') {
                const correctedH = newH - (containerPadding - newY);
                newY = containerPadding;
                newH = Math.max(16, correctedH);
              }
            }
          }
        }

        updateComponentSize(componentId, { width: newW, height: newH });
        if (dir === 'w' || dir === 'n' || dir === 'nw' || dir === 'ne' || dir === 'sw') {
          updateComponentPosition(componentId, { x: newX, y: newY });
        }

        // 如果是容器组件，按比例缩放内部子组件（基于初始状态）
        if (resizeState.childrenInitialState) {
          const scaleX = newW / resizeState.startSize.width;
          const scaleY = newH / resizeState.startSize.height;
          
          resizeState.childrenInitialState.forEach(childState => {
            const newChildX = Math.round(childState.position.x * scaleX / 8) * 8;
            const newChildY = Math.round(childState.position.y * scaleY / 8) * 8;
            const newChildW = Math.max(16, Math.round(childState.size.width * scaleX / 8) * 8);
            const newChildH = Math.max(16, Math.round(childState.size.height * scaleY / 8) * 8);
            
            updateComponentPosition(childState.id, { x: newChildX, y: newChildY });
            updateComponentSize(childState.id, { width: newChildW, height: newChildH });
          });
        }
      }
    },
    [dragState, resizeState, zoom, components, otherRects, pageConfig, updateComponentPosition, updateComponentSize, selectedIds]
  );

  const handleMouseUp = useCallback(() => {
    // Check if component is dropped onto a tab or container component
    // Only run drop logic if the component was actually dragged (moved more than 5px)
    if (dragState && dragState.componentId) {
      // Get the latest component state from store
      const latestComponents = useDesignerStore.getState().components;
      const draggedComp = latestComponents.find(c => c.id === dragState.componentId);
      
      if (draggedComp) {
        // Check if component was actually moved (not just clicked)
        const wasDragged = Math.abs(draggedComp.position.x - dragState.startPos.x) > 5 || 
                          Math.abs(draggedComp.position.y - dragState.startPos.y) > 5;
        
        if (wasDragged) {
          // If component is inside a parent (tab or container), check if it's still within bounds
          if (draggedComp.parentId) {
            const parentComp = latestComponents.find(c => c.id === draggedComp.parentId);
            if (parentComp && parentComp.type === 'tabs') {
              // For tab children, position is relative to tab content area
              const isStillInsideParent = 
                draggedComp.position.x >= 0 &&
                draggedComp.position.x <= parentComp.size.width - draggedComp.size.width &&
                draggedComp.position.y >= 0 &&
                draggedComp.position.y <= parentComp.size.height - 32 - draggedComp.size.height;
              
              if (isStillInsideParent) {
                useDesignerStore.getState().recordHistory();
              } else {
                // Component was dragged out of parent tab bounds
                const absX = draggedComp.position.x + parentComp.position.x;
                const absY = draggedComp.position.y + parentComp.position.y + 32;
                
                const draggedRect = { x: absX, y: absY, w: draggedComp.size.width, h: draggedComp.size.height };
                const draggedCenter = { x: draggedRect.x + draggedRect.w / 2, y: draggedRect.y + draggedRect.h / 2 };
                
                // Check if dropped into another tab
                let dropped = false;
                for (const tabComp of latestComponents.filter(c => c.type === 'tabs' && c.id !== dragState.componentId && c.id !== draggedComp.parentId)) {
                  const tabConfig = tabComp.config as TabsConfig;
                  const tabContentRect = { x: tabComp.position.x, y: tabComp.position.y + 32, w: tabComp.size.width, h: tabComp.size.height - 32 };
                  if (draggedCenter.x >= tabContentRect.x && draggedCenter.x <= tabContentRect.x + tabContentRect.w &&
                      draggedCenter.y >= tabContentRect.y && draggedCenter.y <= tabContentRect.y + tabContentRect.h) {
                    const relativeX = Math.max(0, Math.min(draggedRect.x - tabContentRect.x, tabContentRect.w - draggedComp.size.width));
                    const relativeY = Math.max(0, Math.min(draggedRect.y - tabContentRect.y, tabContentRect.h - draggedComp.size.height));
                    removeChildFromTab(draggedComp.parentId, draggedComp.parentTab ?? 0, dragState.componentId);
                    addChildToTab(tabComp.id, tabConfig.activeTab, dragState.componentId);
                    updateComponentPosition(dragState.componentId, { x: relativeX, y: relativeY });
                    dropped = true;
                    break;
                  }
                }
                
                // Check if dropped into a container
                if (!dropped) {
                  for (const containerComp of latestComponents.filter(c => c.type === 'container' && c.id !== dragState.componentId && c.id !== draggedComp.parentId)) {
                    const containerConfig = containerComp.config as ContainerConfig;
                    const titleHeight = containerConfig.showTitle ? containerConfig.titleHeight : 0;
                    const containerRect = { x: containerComp.position.x, y: containerComp.position.y + titleHeight, w: containerComp.size.width, h: containerComp.size.height - titleHeight };
                    if (draggedCenter.x >= containerRect.x && draggedCenter.x <= containerRect.x + containerRect.w &&
                        draggedCenter.y >= containerRect.y && draggedCenter.y <= containerRect.y + containerRect.h) {
                      const relativeX = Math.max(0, Math.min(draggedRect.x - containerRect.x, containerRect.w - draggedComp.size.width));
                      const relativeY = Math.max(0, Math.min(draggedRect.y - containerRect.y, containerRect.h - draggedComp.size.height));
                      removeChildFromTab(draggedComp.parentId, draggedComp.parentTab ?? 0, dragState.componentId);
                      addChildToContainer(containerComp.id, dragState.componentId);
                      updateComponentPosition(dragState.componentId, { x: relativeX, y: relativeY });
                      dropped = true;
                      break;
                    }
                  }
                }
                
                if (!dropped) {
                  removeChildFromTab(draggedComp.parentId, draggedComp.parentTab ?? 0, dragState.componentId);
                  updateComponentPosition(dragState.componentId, { x: absX, y: absY });
                }
              }
            } else if (parentComp && parentComp.type === 'container') {
              // For container children, position is relative to container content area
              const containerConfig = parentComp.config as ContainerConfig;
              const titleHeight = containerConfig.showTitle ? containerConfig.titleHeight : 0;
              const isStillInsideParent = 
                draggedComp.position.x >= 0 &&
                draggedComp.position.x <= parentComp.size.width - draggedComp.size.width &&
                draggedComp.position.y >= 0 &&
                draggedComp.position.y <= parentComp.size.height - titleHeight - draggedComp.size.height;
              
              if (isStillInsideParent) {
                useDesignerStore.getState().recordHistory();
              } else {
                // Component was dragged out of parent container bounds
                const absX = draggedComp.position.x + parentComp.position.x;
                const absY = draggedComp.position.y + parentComp.position.y + titleHeight;
                
                const draggedRect = { x: absX, y: absY, w: draggedComp.size.width, h: draggedComp.size.height };
                
                // 判断组件是否完全在容器外（整个矩形都在容器外）
                const containerRect = { 
                  x: parentComp.position.x, 
                  y: parentComp.position.y + titleHeight, 
                  w: parentComp.size.width, 
                  h: parentComp.size.height - titleHeight 
                };
                
                // 检查组件是否完全在容器外
                const isCompletelyOutside = 
                  draggedRect.x + draggedRect.w <= containerRect.x || // 左边界外
                  draggedRect.x >= containerRect.x + containerRect.w || // 右边界外
                  draggedRect.y + draggedRect.h <= containerRect.y || // 上边界外
                  draggedRect.y >= containerRect.y + containerRect.h; // 下边界外
                
                if (isCompletelyOutside) {
                  // 完全在容器外，移出容器
                  removeChildFromContainer(draggedComp.parentId, dragState.componentId);
                  updateComponentPosition(dragState.componentId, { x: absX, y: absY });
                } else {
                  // 部分在容器内，移回容器内
                  const relativeX = Math.max(0, Math.min(draggedComp.position.x, parentComp.size.width - draggedComp.size.width));
                  const relativeY = Math.max(0, Math.min(draggedComp.position.y, parentComp.size.height - titleHeight - draggedComp.size.height));
                  updateComponentPosition(dragState.componentId, { x: relativeX, y: relativeY });
                }
              }
            } else {
              // Parent not found or unknown type, just make top-level
              useDesignerStore.getState().recordHistory();
            }
          } else {
            // Component is a top-level component, check if dropped into a tab or container
            const absX = draggedComp.position.x;
            const absY = draggedComp.position.y;
            
            const draggedRect = { x: absX, y: absY, w: draggedComp.size.width, h: draggedComp.size.height };
            const draggedCenter = { x: draggedRect.x + draggedRect.w / 2, y: draggedRect.y + draggedRect.h / 2 };
            
            // Check tabs first
            let dropped = false;
            for (const tabComp of latestComponents.filter(c => c.type === 'tabs' && c.id !== dragState.componentId)) {
              const tabConfig = tabComp.config as TabsConfig;
              const tabContentRect = { x: tabComp.position.x, y: tabComp.position.y + 32, w: tabComp.size.width, h: tabComp.size.height - 32 };
              if (draggedCenter.x >= tabContentRect.x && draggedCenter.x <= tabContentRect.x + tabContentRect.w &&
                  draggedCenter.y >= tabContentRect.y && draggedCenter.y <= tabContentRect.y + tabContentRect.h) {
                const relativeX = Math.max(0, Math.min(draggedRect.x - tabContentRect.x, tabContentRect.w - draggedComp.size.width));
                const relativeY = Math.max(0, Math.min(draggedRect.y - tabContentRect.y, tabContentRect.h - draggedComp.size.height));
                addChildToTab(tabComp.id, tabConfig.activeTab, dragState.componentId);
                updateComponentPosition(dragState.componentId, { x: relativeX, y: relativeY });
                dropped = true;
                break;
              }
            }
            
            // Then check containers
            if (!dropped) {
              for (const containerComp of latestComponents.filter(c => c.type === 'container' && c.id !== dragState.componentId)) {
                const containerConfig = containerComp.config as ContainerConfig;
                const titleHeight = containerConfig.showTitle ? containerConfig.titleHeight : 0;
                const containerRect = { x: containerComp.position.x, y: containerComp.position.y + titleHeight, w: containerComp.size.width, h: containerComp.size.height - titleHeight };
                
                // 检查组件是否完全在容器内
                const isCompletelyInside = 
                  draggedRect.x >= containerRect.x && // 左边界内
                  draggedRect.x + draggedRect.w <= containerRect.x + containerRect.w && // 右边界内
                  draggedRect.y >= containerRect.y && // 上边界内
                  draggedRect.y + draggedRect.h <= containerRect.y + containerRect.h; // 下边界内
                
                if (isCompletelyInside) {
                  const relativeX = Math.max(0, Math.min(draggedRect.x - containerRect.x, containerRect.w - draggedComp.size.width));
                  const relativeY = Math.max(0, Math.min(draggedRect.y - containerRect.y, containerRect.h - draggedComp.size.height));
                  addChildToContainer(containerComp.id, dragState.componentId);
                  updateComponentPosition(dragState.componentId, { x: relativeX, y: relativeY });
                  dropped = true;
                  break;
                }
              }
            }
            
            if (!dropped) {
              useDesignerStore.getState().recordHistory();
            }
          }
        }
      }
    }

    setDragState(null);
    setResizeState(null);
    setSnapLines([]);
    setDistanceLines([]);
    setDragOverTabId(null);
    setIsDraggingOutOfTab(false);
    setDragOverContainerId(null);
    setIsDraggingOutOfContainer(false);
  }, [dragState, components, addChildToTab, removeChildFromTab, addChildToContainer, removeChildFromContainer, updateComponentPosition]);

  // Clear snap/distance lines when drag/resize ends
  useEffect(() => {
    if (!dragState && !resizeState) {
      setSnapLines([]);
      setDistanceLines([]);
    }
  }, [dragState, resizeState]);

  useEffect(() => {
    if (dragState || resizeState) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      // 拖动时禁用全局文本选择
      document.body.style.userSelect = 'none';
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
        document.body.style.userSelect = '';
      };
    }
  }, [dragState, resizeState, handleMouseMove, handleMouseUp]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (isPreview) return;
      
      const target = e.target as HTMLElement;
      const isInputFocused = target.closest('input, textarea, select') || target.isContentEditable;
      
      // Delete/Backspace - remove selected components
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (!isInputFocused) {
          if (selectedIds.length > 0) {
            removeComponents(selectedIds);
          } else if (selectedId) {
            removeComponent(selectedId);
          }
        }
      }
      
      // Escape - deselect
      if (e.key === 'Escape') {
        selectComponent(null);
        setActivePanel(null);
      }
      
      // Space key for panning mode
      if (e.key === ' ' && !isInputFocused) {
        e.preventDefault();
        setSpaceHeld(true);
      }
      
      // Ctrl/Cmd shortcuts
      if (e.ctrlKey || e.metaKey) {
        // Undo: Ctrl+Z
        if (e.key === 'z' && !e.shiftKey) {
          e.preventDefault();
          useDesignerStore.getState().undo();
        }
        // Redo: Ctrl+Y or Ctrl+Shift+Z
        else if (e.key === 'y' || (e.key === 'z' && e.shiftKey)) {
          e.preventDefault();
          useDesignerStore.getState().redo();
        }
        // Copy: Ctrl+C
        else if (e.key === 'c' && !isInputFocused) {
          e.preventDefault();
          useDesignerStore.getState().copyComponents();
        }
        // Paste: Ctrl+V
        else if (e.key === 'v' && !isInputFocused) {
          e.preventDefault();
          useDesignerStore.getState().pasteComponents();
        }
        // Duplicate: Ctrl+D
        else if (e.key === 'd' && !isInputFocused) {
          e.preventDefault();
          if (selectedIds.length > 0) {
            useDesignerStore.getState().duplicateComponents(selectedIds);
          } else if (selectedId) {
            duplicateComponent(selectedId);
          }
        }
        // Select All: Ctrl+A
        else if (e.key === 'a' && !isInputFocused) {
          e.preventDefault();
          const allIds = useDesignerStore.getState().components
            .filter(c => !c.parentId && c.visible)
            .map(c => c.id);
          useDesignerStore.getState().selectComponents(allIds);
        }
      }
      
      // Arrow keys - fine adjustment (1px, or 10px with Shift)
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && !isInputFocused) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const ids = selectedIds.length > 0 ? selectedIds : (selectedId ? [selectedId] : []);
        const componentSpacing = pageConfig.componentSpacing || 8;
        
        for (const id of ids) {
          const comp = components.find(c => c.id === id);
          if (!comp) continue;
          
          let newX = comp.position.x;
          let newY = comp.position.y;
          
          if (e.key === 'ArrowUp') newY -= step;
          else if (e.key === 'ArrowDown') newY += step;
          else if (e.key === 'ArrowLeft') newX -= step;
          else if (e.key === 'ArrowRight') newX += step;
          
          // Constrain to canvas bounds
          newX = Math.max(0, Math.min(newX, pageConfig.width - comp.size.width));
          newY = Math.max(0, Math.min(newY, pageConfig.height - comp.size.height));
          
          // Calculate snap with configurable spacing
          const otherRects = components
            .filter(c => c.id !== id && c.visible)
            .map(c => ({
              x: c.position.x,
              y: c.position.y,
              w: c.size.width,
              h: c.size.height,
            }));
          
          // 键盘方向键微调时始终禁用磁吸，允许精确控制
          // 按住 Alt 键时也禁用磁吸（保持一致性）
          const disableSnap = true; // 方向键始终禁用磁吸
          
          if (!disableSnap) {
            const snap = calcSnap(
              { x: newX, y: newY, w: comp.size.width, h: comp.size.height },
              otherRects,
              pageConfig.width,
              pageConfig.height,
              componentSpacing
            );
            
            // Apply snap correction
            newX += snap.offsetX;
            newY += snap.offsetY;
            
            // Update snap lines and distance lines for visual feedback
            setSnapLines(snap.lines);
            const distances = calcDistances(
              { x: newX, y: newY, w: comp.size.width, h: comp.size.height },
              otherRects,
              pageConfig.width,
              pageConfig.height
            );
            setDistanceLines(distances);
          } else {
            // Alt 键按下时清除磁吸线
            setSnapLines([]);
            setDistanceLines([]);
          }
          
          // Re-constrain after snap
          newX = Math.max(0, Math.min(newX, pageConfig.width - comp.size.width));
          newY = Math.max(0, Math.min(newY, pageConfig.height - comp.size.height));
          
          updateComponentPosition(id, { x: newX, y: newY });
        }
        
        useDesignerStore.getState().recordHistory();
      }
    },
    [selectedId, selectedIds, isPreview, components, pageConfig, removeComponent, removeComponents, selectComponent, setActivePanel, duplicateComponent, updateComponentPosition]
  );

  const handleKeyUp = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === ' ') {
        setSpaceHeld(false);
        setIsPanning(false);
      }
    },
    []
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  // Canvas panning handlers
  const handleCanvasMouseDown = useCallback(
    (e: React.MouseEvent) => {
      // Disable all interactions in preview mode
      if (isPreview) return;

      // Middle mouse button or space+left click for panning
      if (e.button === 1 || (e.button === 0 && spaceHeld)) {
        e.preventDefault();
        setIsPanning(true);
        setPanStart({
          x: e.clientX,
          y: e.clientY,
          startOffsetX: panOffset.x,
          startOffsetY: panOffset.y,
        });
        return;
      }

      // Left click on canvas background for panning
      if (e.button === 0) {
        const target = e.target as HTMLElement;
        const isCanvasBackground =
          target === canvasRef.current ||
          target.classList.contains('canvas-inner') ||
          target.classList.contains('canvas-artboard') ||
          target.classList.contains('grid-overlay');

        if (isCanvasBackground) {
          e.preventDefault();
          setIsPanning(true);
          setPanStart({
            x: e.clientX,
            y: e.clientY,
            startOffsetX: panOffset.x,
            startOffsetY: panOffset.y,
          });
        }
      }
    },
    [spaceHeld, panOffset, isPreview]
  );

  const handleCanvasMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (isPreview) return;
      if (isPanning) {
        const dx = e.clientX - panStart.x;
        const dy = e.clientY - panStart.y;
        setPanOffset({
          x: panStart.startOffsetX + dx,
          y: panStart.startOffsetY + dy,
        });
      }
    },
    [isPanning, panStart, isPreview]
  );

  const handleCanvasMouseUp = useCallback(
    (e: React.MouseEvent) => {
      if (isPreview) return;
      if (isPanning) {
        // Check if it was just a click (no movement)
        const dx = Math.abs(e.clientX - panStart.x);
        const dy = Math.abs(e.clientY - panStart.y);
        const isClick = dx < 3 && dy < 3;

        if (isClick) {
          // Deselect and close panels when clicking on canvas background
          selectComponent(null);
          setActivePanel(null);
          useDesignerStore.setState({ editingId: null });
          // Clear snap lines when clicking on canvas
          setSnapLines([]);
          setDistanceLines([]);
          if (useDesignerStore.getState().showPageSettings) {
            togglePageSettings();
          }
        }
        setIsPanning(false);
      }
    },
    [isPanning, panStart, selectComponent, setActivePanel, togglePageSettings, isPreview]
  );

  const canvasStyle: React.CSSProperties = {
    width: pageConfig.width,
    height: pageConfig.height,
    transform: isPreview ? 'none' : `scale(${zoom})`,
    transformOrigin: 'top left',
    position: 'relative',
    overflow: 'hidden',
  };

  // 背景样式单独处理，不应用到整个容器
  const backgroundStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
    opacity: pageConfig.backgroundOpacity,
  };

  if (pageConfig.backgroundType === 'color') {
    backgroundStyle.backgroundColor = pageConfig.backgroundColor;
  } else if (pageConfig.backgroundType === 'image' && pageConfig.backgroundImage) {
    backgroundStyle.backgroundImage = `url(${pageConfig.backgroundImage})`;
    if (pageConfig.backgroundMode === 'stretch') {
      backgroundStyle.backgroundSize = 'cover';
      backgroundStyle.backgroundRepeat = 'no-repeat';
    } else if (pageConfig.backgroundMode === 'contain') {
      backgroundStyle.backgroundSize = 'contain';
      backgroundStyle.backgroundRepeat = 'no-repeat';
    } else {
      backgroundStyle.backgroundSize = 'auto';
      backgroundStyle.backgroundRepeat = 'repeat';
    }
  } else {
    backgroundStyle.backgroundColor = pageConfig.backgroundColor;
  }

  return (
    <div
      ref={canvasRef}
      className="flex-1 w-full min-w-0 overflow-auto designer-scrollbar relative"
      style={{
        background: isPreview ? (pageConfig.backgroundType === 'color' ? pageConfig.backgroundColor : '#ffffff') : '#e8ecf1',
        cursor: isPreview ? 'default' : isPanning ? 'grabbing' : 'grab',
        userSelect: dragState ? 'none' : 'auto',
      }}
      onMouseDown={handleCanvasMouseDown}
      onMouseMove={handleCanvasMouseMove}
      onMouseUp={handleCanvasMouseUp}
      onMouseLeave={handleCanvasMouseUp}
    >
      <div
        className="canvas-inner"
        style={{
          minWidth: isPreview ? '100%' : '100%',
          minHeight: isPreview ? '100%' : '100%',
          width: isPreview ? '100%' : 'fit-content',
          height: isPreview ? '100%' : 'auto',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: isPreview ? '0' : '40px',
          transform: isPreview ? 'none' : `translate(${panOffset.x}px, ${panOffset.y}px)`,
          transition: isPanning ? 'none' : 'transform 0.1s ease-out',
          background: isPreview ? 'transparent' : '#e8ecf1',
        }}
      >
        <div
          className={`canvas-artboard relative ${isPreview ? '' : 'shadow-2xl'}`}
          style={canvasStyle}
        >
          {/* Background layer - separate from components */}
          <div className="canvas-background absolute inset-0 pointer-events-none" style={backgroundStyle} />
          
          {/* Dynamic grid overlay */}
          {pageConfig.showGrid && !isPreview && (
            <div
              className="grid-overlay absolute inset-0 pointer-events-none z-0"
              style={{
                backgroundImage: pageConfig.gridLineStyle === 'dashed'
                  ? `repeating-linear-gradient(0deg, transparent, transparent ${pageConfig.gridSize - 1}px, ${pageConfig.gridColor} ${pageConfig.gridSize - 1}px, ${pageConfig.gridColor} ${pageConfig.gridSize}px), repeating-linear-gradient(90deg, transparent, transparent ${pageConfig.gridSize - 1}px, ${pageConfig.gridColor} ${pageConfig.gridSize - 1}px, ${pageConfig.gridColor} ${pageConfig.gridSize}px)`
                  : `linear-gradient(to right, ${pageConfig.gridColor} ${pageConfig.gridLineWidth}px, transparent ${pageConfig.gridLineWidth}px), linear-gradient(to bottom, ${pageConfig.gridColor} ${pageConfig.gridLineWidth}px, transparent ${pageConfig.gridLineWidth}px)`,
                backgroundSize: `${pageConfig.gridSize}px ${pageConfig.gridSize}px`,
                opacity: pageConfig.gridOpacity,
              }}
            />
          )}

          {/* Snap alignment guides */}
          {snapLines.length > 0 && !isPreview && (
            <svg
              className="absolute inset-0 pointer-events-none z-[200]"
              width={pageConfig.width}
              height={pageConfig.height}
            >
              {snapLines.map((line, i) => {
                const offsetX = snapLineOffset.x;
                const offsetY = snapLineOffset.y;
                return line.type === 'vertical' ? (
                  <line
                    key={`snap-${i}`}
                    x1={line.position + offsetX}
                    y1={line.start + offsetY}
                    x2={line.position + offsetX}
                    y2={line.end + offsetY}
                    stroke="#f43f5e"
                    strokeWidth={1}
                    strokeDasharray="4 2"
                  />
                ) : (
                  <line
                    key={`snap-${i}`}
                    x1={line.start + offsetX}
                    y1={line.position + offsetY}
                    x2={line.end + offsetX}
                    y2={line.position + offsetY}
                    stroke="#f43f5e"
                    strokeWidth={1}
                    strokeDasharray="4 2"
                  />
                );
              })}
            </svg>
          )}

          {/* Distance indicators between components */}
          {distanceLines.length > 0 && !isPreview && (
            <svg
              className="absolute inset-0 pointer-events-none z-[199]"
              width={pageConfig.width}
              height={pageConfig.height}
            >
              {distanceLines.map((dl, i) => (
                <g key={`dist-${i}`}>
                  {/* Distance line */}
                  <line
                    x1={dl.x1}
                    y1={dl.y1}
                    x2={dl.x2}
                    y2={dl.y2}
                    stroke="#3b82f6"
                    strokeWidth={1}
                    strokeDasharray="3 2"
                  />
                  {/* End ticks */}
                  {dl.type === 'horizontal' ? (
                    <>
                      <line x1={dl.x1} y1={dl.y1 - 4} x2={dl.x1} y2={dl.y1 + 4} stroke="#3b82f6" strokeWidth={1} />
                      <line x1={dl.x2} y1={dl.y2 - 4} x2={dl.x2} y2={dl.y2 + 4} stroke="#3b82f6" strokeWidth={1} />
                    </>
                  ) : (
                    <>
                      <line x1={dl.x1 - 4} y1={dl.y1} x2={dl.x1 + 4} y2={dl.y1} stroke="#3b82f6" strokeWidth={1} />
                      <line x1={dl.x2 - 4} y1={dl.y2} x2={dl.x2 + 4} y2={dl.y2} stroke="#3b82f6" strokeWidth={1} />
                    </>
                  )}
                  {/* Distance label */}
                  <rect
                    x={dl.labelX - 16}
                    y={dl.labelY - 8}
                    width={32}
                    height={16}
                    rx={3}
                    fill="#3b82f6"
                  />
                  <text
                    x={dl.labelX}
                    y={dl.labelY + 4}
                    textAnchor="middle"
                    fill="white"
                    fontSize={10}
                    fontWeight={500}
                  >
                    {dl.distance}
                  </text>
                </g>
              ))}
            </svg>
          )}

          {/* Drag-over-tab highlight overlay */}
          {dragOverTabId && !isPreview && (() => {
            const targetTab = components.find(c => c.id === dragOverTabId);
            if (!targetTab) return null;
            const TAB_HEADER_HEIGHT = 32;
            return (
              <div
                className="absolute pointer-events-none z-[150] transition-all duration-150"
                style={{
                  left: targetTab.position.x,
                  top: targetTab.position.y + TAB_HEADER_HEIGHT,
                  width: targetTab.size.width,
                  height: targetTab.size.height - TAB_HEADER_HEIGHT,
                  border: '2px dashed #3b82f6',
                  borderRadius: '4px',
                  backgroundColor: 'rgba(59, 130, 246, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    padding: '4px 12px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 500,
                    boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)',
                  }}
                >
                  拖入到此处
                </div>
              </div>
            );
          })()}

          {/* Drag-out-of-tab indicator overlay */}
          {isDraggingOutOfTab && dragState && !isPreview && (() => {
            const draggedComp = components.find(c => c.id === dragState.componentId);
            if (!draggedComp || !draggedComp.parentId) return null;
            const parentTab = components.find(c => c.id === draggedComp.parentId);
            if (!parentTab) return null;
            // Show a red dashed outline around the parent tab to indicate "leaving"
            return (
              <div
                className="absolute pointer-events-none z-[150] transition-all duration-150"
                style={{
                  left: parentTab.position.x - 2,
                  top: parentTab.position.y - 2,
                  width: parentTab.size.width + 4,
                  height: parentTab.size.height + 4,
                  border: '2px dashed #ef4444',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(239, 68, 68, 0.05)',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: -12,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: '#ef4444',
                    color: 'white',
                    padding: '2px 10px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontWeight: 500,
                    whiteSpace: 'nowrap',
                    boxShadow: '0 2px 8px rgba(239, 68, 68, 0.3)',
                  }}
                >
                  拖出标签页 → 回到画布
                </div>
              </div>
            );
          })()}

          {components.filter(c => !c.parentId).map((comp) => (
            <ComponentWrapper
              key={comp.id}
              component={comp}
              isSelected={comp.id === selectedId || selectedIds.includes(comp.id)}
              isPreview={isPreview}
              onMouseDown={handleMouseDown}
              onResizeStart={handleResizeStart}
              onRemove={removeComponent}
              onDuplicate={duplicateComponent}
              onToggleVisibility={toggleComponentVisibility}
              dragStatus={
                dragState?.componentId === comp.id
                  ? (dragOverTabId ? 'entering-tab' : isDraggingOutOfTab ? 'leaving-tab' : null)
                  : null
              }
            />
          ))}

          {/* Multi-select bounding box with resize handles */}
          {!isPreview && selectedIds.length > 1 && (() => {
            // Include ALL selected components (both top-level and tab children)
            const selectedComps = components.filter(c => selectedIds.includes(c.id));
            if (selectedComps.length < 2) return null;
            
            // Calculate absolute positions for all selected components
            const absRects = selectedComps.map(c => {
              if (c.parentId) {
                const parentComp = components.find(p => p.id === c.parentId);
                if (parentComp) {
                  if (parentComp.type === 'tabs') {
                    return {
                      x: c.position.x + parentComp.position.x,
                      y: c.position.y + parentComp.position.y + 32,
                      w: c.size.width,
                      h: c.size.height,
                    };
                  } else if (parentComp.type === 'container') {
                    const containerConfig = parentComp.config as ContainerConfig;
                    const titleHeight = containerConfig.showTitle ? containerConfig.titleHeight : 0;
                    return {
                      x: c.position.x + parentComp.position.x,
                      y: c.position.y + parentComp.position.y + titleHeight,
                      w: c.size.width,
                      h: c.size.height,
                    };
                  }
                }
              }
              return { x: c.position.x, y: c.position.y, w: c.size.width, h: c.size.height };
            });
            
            const minX = Math.min(...absRects.map(r => r.x));
            const minY = Math.min(...absRects.map(r => r.y));
            const maxX = Math.max(...absRects.map(r => r.x + r.w));
            const maxY = Math.max(...absRects.map(r => r.y + r.h));
            const bboxWidth = maxX - minX;
            const bboxHeight = maxY - minY;
            
            const handleGroupResize = (dir: string, e: React.MouseEvent) => {
              e.stopPropagation();
              const startX = e.clientX;
              const startY = e.clientY;
              const startWidth = bboxWidth;
              const startHeight = bboxHeight;
              const startMinX = minX;
              const startMinY = minY;
              
              // Get latest state from store to avoid stale closure
              const storeState = useDesignerStore.getState();
              const latestComponents = storeState.components;
              const latestSelectedIds = storeState.selectedIds;
              const latestSelectedComps = latestComponents.filter(c => latestSelectedIds.includes(c.id));
              
              // Pre-compute absolute positions and parent info for each component
              const compData = latestSelectedComps.map(c => {
                let absX = c.position.x;
                let absY = c.position.y;
                let parentComp: DesignerComponent | undefined;
                let offsetY = 0;
                
                if (c.parentId) {
                  parentComp = latestComponents.find(p => p.id === c.parentId);
                  if (parentComp) {
                    if (parentComp.type === 'tabs') {
                      offsetY = 32;
                    } else if (parentComp.type === 'container') {
                      const containerConfig = parentComp.config as ContainerConfig;
                      offsetY = containerConfig.showTitle ? containerConfig.titleHeight : 0;
                    }
                    absX = c.position.x + parentComp.position.x;
                    absY = c.position.y + parentComp.position.y + offsetY;
                  }
                }
                
                return {
                  comp: c,
                  absX,
                  absY,
                  parentComp,
                  offsetY,
                  startRelX: absX - startMinX,
                  startRelY: absY - startMinY,
                };
              });
              
              const handleMouseMove = (moveEvent: MouseEvent) => {
                const dx = (moveEvent.clientX - startX) / zoom;
                const dy = (moveEvent.clientY - startY) / zoom;
                
                let newWidth = startWidth;
                let newHeight = startHeight;
                let newMinX = startMinX;
                let newMinY = startMinY;
                
                if (dir.includes('e')) newWidth = Math.max(50, startWidth + dx);
                if (dir.includes('w')) {
                  newWidth = Math.max(50, startWidth - dx);
                  newMinX = startMinX + (startWidth - newWidth);
                }
                if (dir.includes('s')) newHeight = Math.max(30, startHeight + dy);
                if (dir.includes('n')) {
                  newHeight = Math.max(30, startHeight - dy);
                  newMinY = startMinY + (startHeight - newHeight);
                }
                
                const scaleX = newWidth / startWidth;
                const scaleY = newHeight / startHeight;
                
                // Scale each component proportionally
                for (const data of compData) {
                  const { comp, parentComp, startRelX, startRelY } = data;
                  
                  // Calculate new absolute position
                  const newAbsX = newMinX + startRelX * scaleX;
                  const newAbsY = newMinY + startRelY * scaleY;
                  const newCompWidth = comp.size.width * scaleX;
                  const newCompHeight = comp.size.height * scaleY;
                  
                  // Convert to relative position if inside tab
                  if (parentComp) {
                    const relX = newAbsX - parentComp.position.x;
                    const relY = newAbsY - parentComp.position.y - 32;
                    updateComponentPosition(comp.id, { x: relX, y: relY });
                  } else {
                    updateComponentPosition(comp.id, { x: newAbsX, y: newAbsY });
                  }
                  updateComponentSize(comp.id, { width: newCompWidth, height: newCompHeight });
                }
              };
              
              const handleMouseUp = () => {
                window.removeEventListener('mousemove', handleMouseMove);
                window.removeEventListener('mouseup', handleMouseUp);
              };
              
              window.addEventListener('mousemove', handleMouseMove);
              window.addEventListener('mouseup', handleMouseUp);
            };
            
            return (
              <div
                className="absolute"
                style={{
                  left: minX,
                  top: minY,
                  width: bboxWidth,
                  height: bboxHeight,
                  border: '2px dashed #3b82f6',
                  borderRadius: '4px',
                  zIndex: 99,
                  pointerEvents: 'none',
                }}
              >
                {/* Resize handles */}
                {(['nw', 'ne', 'sw', 'se'] as const).map((dir) => (
                  <div
                    key={dir}
                    className="absolute bg-white border-2 border-blue-500 rounded-full w-3 h-3"
                    style={{
                      cursor: `${dir}-resize`,
                      pointerEvents: 'auto',
                      ...(dir.includes('n') && { top: -6 }),
                      ...(dir.includes('s') && { bottom: -6 }),
                      ...(dir.includes('w') && { left: -6 }),
                      ...(dir.includes('e') && { right: -6 }),
                    }}
                    onMouseDown={(e) => handleGroupResize(dir, e)}
                  />
                ))}
              </div>
            );
          })()}

          {/* Render tab children as overlays in edit mode */}
          {!isPreview && components.filter(c => c.type === 'tabs').map((tabComp) => {
            const tabConfig = tabComp.config as TabsConfig;
            const activeTabIndex = tabConfig.activeTab;
            const tabChildren = components.filter(
              c => c.parentId === tabComp.id && c.parentTab === activeTabIndex && c.visible
            );
            const TAB_HEADER_HEIGHT = 32;
            return tabChildren.map((child) => (
              <ComponentWrapper
                key={child.id}
                component={child}
                isSelected={child.id === selectedId}
                isPreview={false}
                onMouseDown={handleMouseDown}
                onResizeStart={handleResizeStart}
                onRemove={removeComponent}
                onDuplicate={duplicateComponent}
                onToggleVisibility={toggleComponentVisibility}
                // Override position to be relative to tab
                positionOffset={{
                  x: tabComp.position.x,
                  y: tabComp.position.y + TAB_HEADER_HEIGHT,
                }}
                // Provide tab bounds for drag constraint
                containerBounds={{
                  x: tabComp.position.x,
                  y: tabComp.position.y + TAB_HEADER_HEIGHT,
                  w: tabComp.size.width,
                  h: tabComp.size.height - TAB_HEADER_HEIGHT,
                }}
                // Ensure tab children are always above the tab component
                zIndexOffset={100}
                dragStatus={
                  dragState?.componentId === child.id
                    ? (dragOverTabId ? 'entering-tab' : isDraggingOutOfTab ? 'leaving-tab' : null)
                    : null
                }
              />
            ));
          })}

          {/* Render container children as overlays */}
          {components.filter(c => c.type === 'container').map((containerComp) => {
            const containerConfig = containerComp.config as ContainerConfig;
            const titleHeight = containerConfig.showTitle ? containerConfig.titleHeight : 0;
            const containerChildren = components.filter(
              c => c.parentId === containerComp.id && c.visible
            );
            return containerChildren.map((child) => (
              <ComponentWrapper
                key={child.id}
                component={child}
                isSelected={!isPreview && child.id === selectedId}
                isPreview={isPreview}
                onMouseDown={handleMouseDown}
                onResizeStart={handleResizeStart}
                onRemove={removeComponent}
                onDuplicate={duplicateComponent}
                onToggleVisibility={toggleComponentVisibility}
                // Override position to be relative to container
                positionOffset={{
                  x: containerComp.position.x,
                  y: containerComp.position.y + titleHeight,
                }}
                // Provide container bounds for drag constraint (only in edit mode)
                containerBounds={!isPreview ? {
                  x: containerComp.position.x,
                  y: containerComp.position.y + titleHeight,
                  w: containerComp.size.width,
                  h: containerComp.size.height - titleHeight,
                } : undefined}
                // Ensure container children are always above the container component
                zIndexOffset={100}
                dragStatus={
                  !isPreview && dragState?.componentId === child.id
                    ? (dragOverContainerId ? 'entering-tab' : isDraggingOutOfContainer ? 'leaving-tab' : null)
                    : null
                }
              />
            ));
          })}

          {/* Drag-over-container highlight overlay */}
          {dragOverContainerId && !isPreview && (() => {
            const targetContainer = components.find(c => c.id === dragOverContainerId);
            if (!targetContainer) return null;
            const containerConfig = targetContainer.config as ContainerConfig;
            const titleHeight = containerConfig.showTitle ? containerConfig.titleHeight : 0;
            return (
              <div
                className="absolute pointer-events-none z-[150] transition-all duration-150"
                style={{
                  left: targetContainer.position.x,
                  top: targetContainer.position.y + titleHeight,
                  width: targetContainer.size.width,
                  height: targetContainer.size.height - titleHeight,
                  border: '2px dashed #3b82f6',
                  borderRadius: '4px',
                  backgroundColor: 'rgba(59, 130, 246, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    padding: '4px 12px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 500,
                    boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)',
                  }}
                >
                  拖入到容器
                </div>
              </div>
            );
          })()}

          {/* Drag-out-of-container indicator overlay */}
          {isDraggingOutOfContainer && dragState && !isPreview && (() => {
            const draggedComp = components.find(c => c.id === dragState.componentId);
            if (!draggedComp || !draggedComp.parentId) return null;
            const parentContainer = components.find(c => c.id === draggedComp.parentId && c.type === 'container');
            if (!parentContainer) return null;
            const containerConfig = parentContainer.config as ContainerConfig;
            const titleHeight = containerConfig.showTitle ? containerConfig.titleHeight : 0;
            return (
              <div
                className="absolute pointer-events-none z-[150] transition-all duration-150"
                style={{
                  left: parentContainer.position.x - 2,
                  top: parentContainer.position.y - 2,
                  width: parentContainer.size.width + 4,
                  height: parentContainer.size.height + 4,
                  border: '2px dashed #ef4444',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(239, 68, 68, 0.05)',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: -12,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: '#ef4444',
                    color: 'white',
                    padding: '2px 10px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontWeight: 500,
                    whiteSpace: 'nowrap',
                    boxShadow: '0 2px 8px rgba(239, 68, 68, 0.3)',
                  }}
                >
                  拖出容器 → 回到画布
                </div>
              </div>
            );
          })()}

          {components.filter(c => !c.parentId).length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-gray-500 text-sm mb-2">画布为空</div>
                <div className="text-gray-400 text-xs">从左侧组件库拖拽或点击添加组件</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface ComponentWrapperProps {
  component: DesignerComponent;
  isSelected: boolean;
  isPreview: boolean;
  onMouseDown: (e: React.MouseEvent, id: string) => void;
  onResizeStart: (e: React.MouseEvent, id: string, dir: ResizeDir) => void;
  onRemove: (id: string) => void;
  onDuplicate: (id: string) => void;
  onToggleVisibility: (id: string) => void;
  positionOffset?: { x: number; y: number };
  containerBounds?: { x: number; y: number; w: number; h: number };
  zIndexOffset?: number;
  dragStatus?: 'entering-tab' | 'leaving-tab' | null;
}

function ComponentWrapper({
  component,
  isSelected,
  isPreview,
  onMouseDown,
  onResizeStart,
  onRemove,
  onDuplicate,
  onToggleVisibility,
  positionOffset,
  zIndexOffset = 0,
  dragStatus = null,
}: ComponentWrapperProps) {
  const [isHovered, setIsHovered] = useState(false);
  
  // Determine drag visual feedback
  const isDragging = dragStatus !== null;
  const dragBorderColor = dragStatus === 'entering-tab' ? '#3b82f6' : dragStatus === 'leaving-tab' ? '#ef4444' : undefined;
  const dragShadow = dragStatus === 'entering-tab'
    ? '0 0 12px rgba(59, 130, 246, 0.5)'
    : dragStatus === 'leaving-tab'
    ? '0 0 12px rgba(239, 68, 68, 0.5)'
    : undefined;

  // 计算悬停样式 - 必须在早期返回之前调用
  const hoverStyles = useMemo(() => {
    if (!isHovered || isPreview || isDragging) return {};
    // 文本类组件不应用悬停效果，避免编辑后出现阴影
    const noHoverTypes = ['text', 'date', 'button', 'search', 'select'];
    if (noHoverTypes.includes(component.type)) return {};
    
    const effect = component.chartStyle.hoverEffect || 'none';
    const duration = component.chartStyle.transitionDuration || 300;
    
    switch (effect) {
      case 'scale':
        return {
          transform: `scale(${component.chartStyle.hoverScale || 1.02})`,
          transition: `transform ${duration}ms ease`,
        };
      case 'lift':
        return {
          boxShadow: '0 8px 16px rgba(0,0,0,0.12)',
          transition: `box-shadow ${duration}ms ease`,
        };
      case 'glow':
        return {
          boxShadow: `0 0 20px ${component.chartStyle.valueColor || '#3b82f6'}40`,
          transition: `box-shadow ${duration}ms ease`,
        };
      default:
        return {};
    }
  }, [isHovered, isPreview, isDragging, component.chartStyle]);
  
  const displayX = component.position.x + (positionOffset?.x ?? 0);
  const displayY = component.position.y + (positionOffset?.y ?? 0);
  
  // 早期返回 - 必须在所有 hooks 调用之后
  if (!component.visible && !isPreview) return null;

  return (
    <div
      className={`component-item absolute group ${isSelected ? 'selected' : ''} ${isDragging ? 'dragging' : ''}`}
      style={{
        left: displayX,
        top: displayY,
        width: (component.type === 'filter' || component.type === 'date-range' || component.type === 'date') ? 'auto' : component.size.width,
        height: (component.type === 'filter' || component.type === 'date-range' || component.type === 'date') ? 'auto' : component.size.height,
        cursor: isPreview ? 'default' : 'move',
        zIndex: (isSelected ? 100 : 1) + zIndexOffset,
        ...(isDragging && {
          outline: `2px solid ${dragBorderColor}`,
          outlineOffset: '2px',
          boxShadow: dragShadow,
          transition: 'outline 0.15s ease, box-shadow 0.15s ease',
        }),
        ...hoverStyles,
      }}
      onMouseEnter={() => !dragStatus && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseDown={(e) => {
        e.stopPropagation();
        !isPreview && onMouseDown(e, component.id);
      }}
    >
      {/* Component content */}
      <div
        className={`w-full h-full relative ${
          component.type === 'filter' || component.type === 'date-range' || component.type === 'select' || component.type === 'image' ? 'overflow-visible' : 'overflow-hidden'
        }`}
        style={{
          borderRadius: getBorderRadiusValue(component.chartStyle.borderRadius),
          padding: getPaddingValue(component.chartStyle.padding),
          border: component.chartStyle.borderWidth > 0
            ? `${component.chartStyle.borderWidth}px ${component.chartStyle.borderStyle} color-mix(in srgb, ${component.chartStyle.borderColor} ${Math.round(component.chartStyle.borderOpacity * 100)}%, transparent)`
            : undefined,
        }}
      >
        {/* Background color layer */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: component.chartStyle.backgroundColor,
            opacity: component.chartStyle.backgroundOpacity,
            borderRadius: getBorderRadiusValue(component.chartStyle.borderRadius),
          }}
        />
        {/* Background image layer */}
        {component.chartStyle.backgroundImage && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              borderRadius: getBorderRadiusValue(component.chartStyle.borderRadius),
              overflow: 'hidden',
            }}
          >
            <img
              src={component.chartStyle.backgroundImage}
              alt=""
              className="w-full h-full object-cover"
              style={{
                opacity: component.chartStyle.backgroundImageOpacity,
              }}
            />
          </div>
        )}
        {/* Component content */}
        <div className="relative w-full h-full" style={{ zIndex: 1 }}>
          {(component.type === 'bar-chart' ||
            component.type === 'line-chart' ||
            component.type === 'radar-chart' ||
            component.type === 'area-chart' ||
            component.type === 'gauge-chart' ||
            component.type === 'donut-chart' ||
            component.type === 'pie-chart' ||
            component.type === 'stacked-bar-chart' ||
            component.type === 'rose-chart') && (
            <ChartRenderer component={component} />
          )}
          {(component.type === 'table' ||
            component.type === 'search' ||
            component.type === 'select' ||
            component.type === 'text' ||
            component.type === 'date' ||
            component.type === 'button' ||
            component.type === 'tabs' ||
            component.type === 'image' ||
            component.type === 'number-card' ||
            component.type === 'progress' ||
            component.type === 'scroll-list' ||
            component.type === 'metric-group' ||
            component.type === 'border-decoration' ||
            component.type === 'divider' ||
            component.type === 'icon' ||
            component.type === 'title-bar' ||
            component.type === 'filter' ||
            component.type === 'date-range' ||
            component.type === 'cascader' ||
            component.type === 'switch' ||
            component.type === 'slider') && (
            <UIComponentRenderer component={component} />
          )}
        </div>
      </div>

      {/* Selection border & handles */}
      {isSelected && !isPreview && (
        <>
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              border: '2px solid #3b82f6',
              borderRadius: getBorderRadiusValue(component.chartStyle.borderRadius),
            }}
          />
          {/* Corner resize handles - 不渲染 filter、date 和 date-range 组件 */}
          {component.type !== 'filter' && component.type !== 'date' && component.type !== 'date-range' && (
            <>
              {(['nw', 'ne', 'sw', 'se'] as const).map((dir) => (
                <div
                  key={dir}
                  className={`resize-handle resize-handle-${dir}`}
                  onMouseDown={(e) => onResizeStart(e, component.id, dir)}
                />
              ))}
              {/* Edge resize handles */}
              {(['n', 's', 'e', 'w'] as const).map((dir) => (
                <div
                  key={dir}
                  className={`resize-edge resize-edge-${dir}`}
                  onMouseDown={(e) => onResizeStart(e, component.id, dir)}
                />
              ))}
            </>
          )}
          {/* Action toolbar - right side */}
          <div
            className="absolute top-0 -right-20 flex items-center gap-0.5 px-1 py-1 rounded"
            style={{ background: '#ffffff', border: '1px solid #e5e7eb' }}
          >
            <button
              className="p-1 rounded hover:bg-gray-100 transition-colors"
              title="复制"
              onClick={(e) => {
                e.stopPropagation();
                onDuplicate(component.id);
              }}
            >
              <Copy size={12} className="text-gray-500" />
            </button>
            <button
              className="p-1 rounded hover:bg-red-50 transition-colors"
              title="删除"
              onClick={(e) => {
                e.stopPropagation();
                onRemove(component.id);
              }}
            >
              <Trash2 size={12} className="text-red-500" />
            </button>
          </div>
          {/* Name label */}
          <div
            className="absolute -bottom-6 left-0 text-xs px-1.5 py-0.5 rounded"
            style={{ background: '#3b82f6', color: 'white', fontSize: '10px' }}
          >
            {component.name}
          </div>
        </>
      )}

      {/* Locked indicator */}
      {component.locked && !isPreview && (
        <div className="absolute top-1 right-1">
          <Lock size={12} className="text-gray-400" />
        </div>
      )}
    </div>
  );
}
