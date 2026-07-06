'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, Database, Palette } from 'lucide-react';
import { ColorPicker } from '@/components/ui/color-picker';

interface RichTextEditorProps {
  value: string; // HTML content
  onChange: (html: string) => void;
  placeholder?: string;
  className?: string;
}

export function RichTextEditor({ value, onChange, placeholder = '输入文本...', className = '' }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const savedSelectionRef = useRef<Range | null>(null);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkTarget, setLinkTarget] = useState<'_blank' | '_self'>('_blank');
  const [showFieldModal, setShowFieldModal] = useState(false);
  const [fieldName, setFieldName] = useState('');
  const [showOpacityMenu, setShowOpacityMenu] = useState(false);
  const [currentTextColor, setCurrentTextColor] = useState('#000000');
  
  // 当前选中文本的样式状态
  const [currentFontSize, setCurrentFontSize] = useState('');
  const [currentFontFamily, setCurrentFontFamily] = useState('');
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);

  const fontSizes = [
    { label: '12px', value: '12px' },
    { label: '14px', value: '14px' },
    { label: '16px', value: '16px' },
    { label: '18px', value: '18px' },
    { label: '24px', value: '24px' },
    { label: '32px', value: '32px' },
    { label: '48px', value: '48px' },
    { label: '72px', value: '72px' },
    { label: '96px', value: '96px' },
    { label: '126px', value: '126px' },
  ];

  const fontFamilies = [
    { label: '默认', value: 'Inter, PingFang SC, Microsoft YaHei, sans-serif' },
    { label: '微软雅黑', value: 'Microsoft YaHei, sans-serif' },
    { label: '宋体', value: 'SimSun, serif' },
    { label: '黑体', value: 'SimHei, sans-serif' },
    { label: 'Arial', value: 'Arial, sans-serif' },
    { label: 'Times New Roman', value: 'Times New Roman, serif' },
    { label: 'Courier New', value: 'Courier New, monospace' },
  ];

  const colors = [
    '#000000', '#374151', '#6b7280', '#9ca3af', '#d1d5db', '#ffffff',
    '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e',
    '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1',
    '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e',
  ];

  // 初始化内容
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  // 保存当前选区到 ref（同步）
  const saveSelection = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      if (editorRef.current?.contains(range.commonAncestorContainer)) {
        savedSelectionRef.current = range.cloneRange();
      }
    }
  }, []);

  // 恢复选区
  const restoreSelection = useCallback(() => {
    if (savedSelectionRef.current) {
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(savedSelectionRef.current);
      }
    }
  }, []);

  // 阻止按钮点击导致焦点丢失（但允许 select 元素正常工作）
  const handleToolbarMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    // 如果是 select 或其子元素，不阻止默认行为
    if (target.tagName === 'SELECT' || target.closest('select')) {
      return;
    }
    e.preventDefault(); // 阻止焦点离开 contentEditable
    saveSelection();
  };

  const execCommand = (command: string, value?: string) => {
    // 先聚焦到编辑器
    editorRef.current?.focus();
    restoreSelection();
    document.execCommand(command, false, value);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  // 检测当前选中文本的样式
  const updateCurrentStyle = useCallback(() => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    
    const range = selection.getRangeAt(0);
    if (range.collapsed || !editorRef.current?.contains(range.commonAncestorContainer)) {
      return;
    }

    // 获取选中文本的父元素样式
    let node = range.commonAncestorContainer;
    if (node.nodeType === Node.TEXT_NODE) {
      node = node.parentElement!;
    }
    const element = node as HTMLElement;
    const computedStyle = window.getComputedStyle(element);

    // 更新字号
    const fontSize = computedStyle.fontSize;
    setCurrentFontSize(fontSize.replace('px', ''));

    // 更新字体
    const fontFamily = computedStyle.fontFamily;
    setCurrentFontFamily(fontFamily);

    // 更新粗体、斜体、下划线状态
    setIsBold(computedStyle.fontWeight === 'bold' || parseInt(computedStyle.fontWeight) >= 700);
    setIsItalic(computedStyle.fontStyle === 'italic');
    setIsUnderline(computedStyle.textDecoration.includes('underline'));
  }, []);

  // 应用样式到选中文本
  const applyStyleToSelection = (styleProp: string, styleValue: string) => {
    editorRef.current?.focus();
    restoreSelection();
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      if (!range.collapsed) {
        const span = document.createElement('span');
        span.style.setProperty(styleProp, styleValue);
        try {
          range.surroundContents(span);
          if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
          }
        } catch (e) {
          // 如果 surroundContents 失败（跨节点选择），用 extractContents + insertNode
          try {
            const extracted = range.extractContents();
            span.appendChild(extracted);
            range.insertNode(span);
            if (editorRef.current) {
              onChange(editorRef.current.innerHTML);
            }
          } catch (e2) {
            console.error('Failed to apply style:', e2);
          }
        }
      }
    }
  };

  const handleFontSizeSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const size = e.target.value;
    if (size) {
      applyStyleToSelection('font-size', size);
    }
    // 重置下拉框
    e.target.value = '';
  };

  const handleFontSizeInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const input = e.currentTarget;
      const size = input.value.trim();
      if (size) {
        const sizeWithUnit = size.endsWith('px') ? size : size + 'px';
        applyStyleToSelection('font-size', sizeWithUnit);
        input.value = '';
      }
    }
  };

  const handleFontFamilySelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const family = e.target.value;
    if (family) {
      applyStyleToSelection('font-family', family);
    }
    // 重置下拉框
    e.target.value = '';
  };

  const handleColorChange = (color: string) => {
    setCurrentTextColor(color);
    applyStyleToSelection('color', color);
  };

  const handleOpacityChange = (opacity: number) => {
    applyStyleToSelection('opacity', String(opacity));
    setShowOpacityMenu(false);
  };

  const handleInsertLink = () => {
    if (linkUrl) {
      editorRef.current?.focus();
      restoreSelection();
      const selection = window.getSelection();
      if (selection && selection.toString().length > 0) {
        document.execCommand('createLink', false, linkUrl);
        // 设置 target 属性
        const links = editorRef.current?.querySelectorAll('a');
        const lastLink = links?.[links.length - 1];
        if (lastLink) {
          lastLink.setAttribute('target', linkTarget);
        }
        if (editorRef.current) {
          onChange(editorRef.current.innerHTML);
        }
      }
      setShowLinkModal(false);
      setLinkUrl('');
    }
  };

  const handleInsertField = () => {
    if (fieldName) {
      editorRef.current?.focus();
      restoreSelection();
      const fieldHtml = `<span class="data-field" data-field="${fieldName}" style="background: #e0f2fe; padding: 2px 4px; border-radius: 3px; color: #0369a1;">{{${fieldName}}}</span>`;
      document.execCommand('insertHTML', false, fieldHtml);
      if (editorRef.current) {
        onChange(editorRef.current.innerHTML);
      }
      setShowFieldModal(false);
      setFieldName('');
    }
  };

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  return (
    <div className={`border border-gray-200 rounded-lg overflow-visible ${className}`}>
      {/* 工具栏 */}
      <div
        className="flex items-center gap-1 px-2 py-1.5 bg-gray-50 border-b border-gray-200 flex-wrap"
        onMouseDown={handleToolbarMouseDown}
      >
        {/* 字号 - 标签 + 下拉框 + 输入框 */}
        <div className="flex items-center gap-1">
          <span className="text-xs text-gray-600">字号</span>
          <select
            onChange={handleFontSizeSelect}
            className="text-xs border border-gray-200 rounded px-1.5 py-1 bg-white cursor-pointer min-w-[60px]"
            value={currentFontSize}
            title="选择字号"
          >
            <option value="">{currentFontSize ? `${currentFontSize}px` : '字号'}</option>
            {fontSizes.map((size) => (
              <option key={size.value} value={size.value}>
                {size.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="px"
            onKeyDown={handleFontSizeInput}
            className="text-xs border border-gray-200 rounded px-1.5 py-1 bg-white w-12"
            title="输入字号后回车"
          />
        </div>

        {/* 字体 - 标签 + 下拉框 */}
        <div className="flex items-center gap-1">
          <span className="text-xs text-gray-600">字体</span>
          <select
            onChange={handleFontFamilySelect}
            className="text-xs border border-gray-200 rounded px-1.5 py-1 bg-white cursor-pointer min-w-[80px]"
            value={currentFontFamily}
            title="选择字体"
          >
            <option value="">{currentFontFamily ? currentFontFamily.split(',')[0].trim() : '字体'}</option>
            {fontFamilies.map((font) => (
              <option key={font.value} value={font.value} style={{ fontFamily: font.value }}>
                {font.label}
              </option>
            ))}
          </select>
        </div>

        <div className="w-px h-4 bg-gray-300 mx-0.5" />

        <button
          type="button"
          onClick={() => execCommand('bold')}
          className={`p-1.5 rounded transition-colors ${isBold ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-200'}`}
          title="粗体"
        >
          <Bold size={14} />
        </button>
        <button
          type="button"
          onClick={() => execCommand('italic')}
          className={`p-1.5 rounded transition-colors ${isItalic ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-200'}`}
          title="斜体"
        >
          <Italic size={14} />
        </button>
        <button
          type="button"
          onClick={() => execCommand('underline')}
          className={`p-1.5 rounded transition-colors ${isUnderline ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-200'}`}
          title="下划线"
        >
          <Underline size={14} />
        </button>

        <div className="w-px h-4 bg-gray-300 mx-0.5" />

        <button
          type="button"
          onClick={() => execCommand('justifyLeft')}
          className="p-1.5 rounded hover:bg-gray-200 transition-colors"
          title="左对齐"
        >
          <AlignLeft size={14} />
        </button>
        <button
          type="button"
          onClick={() => execCommand('justifyCenter')}
          className="p-1.5 rounded hover:bg-gray-200 transition-colors"
          title="居中对齐"
        >
          <AlignCenter size={14} />
        </button>
        <button
          type="button"
          onClick={() => execCommand('justifyRight')}
          className="p-1.5 rounded hover:bg-gray-200 transition-colors"
          title="右对齐"
        >
          <AlignRight size={14} />
        </button>

        <div className="w-px h-4 bg-gray-300 mx-0.5" />

        {/* 文字颜色 */}
        <div className="relative">
          <ColorPicker
            value={currentTextColor}
            onChange={(color) => handleColorChange(color)}
            label="颜色"
            showOpacity={false}
            className="w-[80px]"
          />
        </div>

        {/* 文字透明度 */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowOpacityMenu(!showOpacityMenu)}
            className="p-1.5 rounded hover:bg-gray-200 transition-colors text-xs"
            title="文字透明度"
          >
            透明
          </button>
          {showOpacityMenu && (
            <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded shadow-lg z-50 min-w-[80px]">
              {[100, 80, 60, 40, 20, 0].map((opacity) => (
                <button
                  key={opacity}
                  type="button"
                  onClick={() => handleOpacityChange(opacity / 100)}
                  className="w-full px-3 py-1.5 text-left text-xs hover:bg-gray-100 transition-colors"
                >
                  {opacity}%
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="w-px h-4 bg-gray-300 mx-0.5" />

        <button
          type="button"
          onClick={() => {
            saveSelection();
            setShowLinkModal(true);
          }}
          className="p-1.5 rounded hover:bg-gray-200 transition-colors"
          title="插入链接"
        >
          <Link size={14} />
        </button>

        <button
          type="button"
          onClick={() => {
            saveSelection();
            setShowFieldModal(true);
          }}
          className="p-1.5 rounded hover:bg-gray-200 transition-colors"
          title="插入数据字段"
        >
          <Database size={14} />
        </button>
      </div>

      {/* 编辑区域 */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        onMouseUp={(e) => { e.stopPropagation(); saveSelection(); updateCurrentStyle(); }}
        onMouseDown={(e) => e.stopPropagation()}
        onKeyUp={(e) => { saveSelection(); updateCurrentStyle(); }}
        className="p-3 min-h-[200px] max-h-[400px] overflow-y-auto outline-none cursor-text"
        style={{ lineHeight: 1.2, cursor: 'text' }}
        data-placeholder={placeholder}
      />

      {/* 链接弹窗 */}
      {showLinkModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-[10000]" onClick={() => setShowLinkModal(false)}>
          <div className="bg-white rounded-lg p-4 w-80 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="text-sm font-medium mb-3">插入链接</div>
            <div className="space-y-2">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">链接地址</label>
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded outline-none focus:border-blue-400"
                  autoFocus
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">打开方式</label>
                <select
                  value={linkTarget}
                  onChange={(e) => setLinkTarget(e.target.value as '_blank' | '_self')}
                  className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded outline-none focus:border-blue-400"
                >
                  <option value="_blank">新窗口</option>
                  <option value="_self">当前窗口</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setShowLinkModal(false)}
                className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded"
              >
                取消
              </button>
              <button
                onClick={handleInsertLink}
                disabled={!linkUrl}
                className="px-3 py-1.5 text-xs text-white bg-blue-500 hover:bg-blue-600 rounded disabled:opacity-50"
              >
                插入
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 数据字段弹窗 */}
      {showFieldModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-[10000]" onClick={() => setShowFieldModal(false)}>
          <div className="bg-white rounded-lg p-4 w-80 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="text-sm font-medium mb-3">插入数据字段</div>
            <div className="space-y-2">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">字段名称</label>
                <input
                  type="text"
                  value={fieldName}
                  onChange={(e) => setFieldName(e.target.value)}
                  placeholder="例如: username, value, date"
                  className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded outline-none focus:border-blue-400"
                  autoFocus
                />
              </div>
              <div className="text-xs text-gray-400">
                字段将以 {'{{'}字段名{'}}'} 的格式插入，运行时会被数据源替换
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setShowFieldModal(false)}
                className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded"
              >
                取消
              </button>
              <button
                onClick={handleInsertField}
                disabled={!fieldName}
                className="px-3 py-1.5 text-xs text-white bg-blue-500 hover:bg-blue-600 rounded disabled:opacity-50"
              >
                插入
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
        }
        [contenteditable] a {
          color: #3b82f6;
          text-decoration: underline;
        }
        [contenteditable] .data-field {
          user-select: none;
        }
        /* 根据字号自动调整行高 */
        [contenteditable] span[style*="font-size: 12px"],
        [contenteditable] span[style*="font-size:12px"] {
          line-height: 1.2;
        }
        [contenteditable] span[style*="font-size: 14px"],
        [contenteditable] span[style*="font-size:14px"] {
          line-height: 1.3;
        }
        [contenteditable] span[style*="font-size: 16px"],
        [contenteditable] span[style*="font-size:16px"] {
          line-height: 1.3;
        }
        [contenteditable] span[style*="font-size: 18px"],
        [contenteditable] span[style*="font-size:18px"] {
          line-height: 1.3;
        }
        [contenteditable] span[style*="font-size: 24px"],
        [contenteditable] span[style*="font-size:24px"] {
          line-height: 1.3;
        }
        [contenteditable] span[style*="font-size: 32px"],
        [contenteditable] span[style*="font-size:32px"] {
          line-height: 1.2;
        }
        [contenteditable] span[style*="font-size: 48px"],
        [contenteditable] span[style*="font-size:48px"] {
          line-height: 1.2;
        }
        [contenteditable] span[style*="font-size: 72px"],
        [contenteditable] span[style*="font-size:72px"] {
          line-height: 1.1;
        }
        [contenteditable] span[style*="font-size: 96px"],
        [contenteditable] span[style*="font-size:96px"] {
          line-height: 1.1;
        }
        [contenteditable] span[style*="font-size: 126px"],
        [contenteditable] span[style*="font-size:126px"] {
          line-height: 1.0;
        }
      `}</style>
    </div>
  );
}
