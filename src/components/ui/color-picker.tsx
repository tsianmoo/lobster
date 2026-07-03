'use client';

import { useState, useRef, useEffect } from 'react';
import { X, Droplet, Palette, Eye, EyeOff } from 'lucide-react';

interface ColorPickerProps {
  value: string; // 颜色值，如 #F5F4F6
  opacity?: number; // 透明度，0-1
  onChange: (color: string, opacity?: number) => void;
  label?: string; // 标签文字，如 "填充"
  showOpacity?: boolean; // 是否显示透明度
  visible?: boolean; // 是否可见
  onVisibleChange?: (visible: boolean) => void; // 可见性变化回调
  className?: string; // 自定义类名
}

export function ColorPicker({
  value,
  opacity = 1,
  onChange,
  label = '填充',
  showOpacity = true,
  visible = true,
  onVisibleChange,
  className = '',
}: ColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentColor, setCurrentColor] = useState(value);
  const [currentOpacity, setCurrentOpacity] = useState(opacity);
  const [isVisible, setIsVisible] = useState(visible);
  const [colorMode, setColorMode] = useState<'solid' | 'gradient' | 'pattern'>('solid');
  const [activeTab, setActiveTab] = useState<'document' | 'common'>('document');
  const [hexValue, setHexValue] = useState(value.replace('#', ''));
  const [rgbValue, setRgbValue] = useState({ r: 0, g: 0, b: 0, a: opacity * 100 });
  const [hue, setHue] = useState(0);
  const [saturation, setSaturation] = useState(100);
  const [brightness, setBrightness] = useState(100);
  const pickerRef = useRef<HTMLDivElement>(null);

  // 同步外部 visible prop 到内部状态
  useEffect(() => {
    setIsVisible(visible);
  }, [visible]);

  // 预设颜色
  const recentColors = [
    '#F5F4F6', '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF',
  ];

  const documentColors = [
    '#1F2937', '#374151', '#4B5563', '#6B7280', '#9CA3AF', '#D1D5DB', '#E5E7EB', '#F3F4F6',
    '#F9FAFB', '#FFFFFF', '#EF4444', '#F97316', '#F59E0B', '#10B981', '#3B82F6', '#6366F1',
    '#8B5CF6', '#A855F7', '#D946EF', '#EC4899', '#F43F5E', '#84CC16', '#22C55E', '#14B8A6',
  ];

  const commonColors = [
    '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF',
    '#800000', '#008000', '#000080', '#808000', '#800080', '#008080', '#C0C0C0', '#808080',
    '#FFC0CB', '#FFA500', '#A52A2A', '#90EE90', '#ADD8E6', '#D8BFD8', '#FA8072', '#20B2AA',
  ];

  // 将HEX转换为RGB
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16),
    } : { r: 0, g: 0, b: 0 };
  };

  // 将RGB转换为HEX
  const rgbToHex = (r: number, g: number, b: number) => {
    return '#' + [r, g, b].map(x => {
      const hex = Math.round(x).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    }).join('').toUpperCase();
  };

  // 初始化RGB值
  useEffect(() => {
    const rgb = hexToRgb(currentColor);
    setRgbValue({ ...rgb, a: Math.round(currentOpacity * 100) });
    setHexValue(currentColor.replace('#', '').toUpperCase());
  }, [currentColor, currentOpacity]);

  // 处理HEX值变化
  const handleHexChange = (newHex: string) => {
    if (newHex.length === 6 && /^[0-9A-Fa-f]{6}$/.test(newHex)) {
      const fullHex = '#' + newHex.toUpperCase();
      setCurrentColor(fullHex);
      setHexValue(newHex.toUpperCase());
      onChange(fullHex, currentOpacity);
    }
  };

  // 处理RGB值变化
  const handleRgbChange = (channel: 'r' | 'g' | 'b' | 'a', value: number) => {
    const newRgb = { ...rgbValue, [channel]: value };
    setRgbValue(newRgb);
    if (channel !== 'a') {
      const hex = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
      setCurrentColor(hex);
      setHexValue(hex.replace('#', '').toUpperCase());
      onChange(hex, currentOpacity);
    } else {
      const newOpacity = value / 100;
      setCurrentOpacity(newOpacity);
      onChange(currentColor, newOpacity);
    }
  };

  // 处理预设颜色选择
  const handlePresetColorClick = (color: string) => {
    setCurrentColor(color);
    setHexValue(color.replace('#', '').toUpperCase());
    const rgb = hexToRgb(color);
    setRgbValue({ ...rgb, a: Math.round(currentOpacity * 100) });
    onChange(color, currentOpacity);
  };

  // 点击外部关闭
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 处理颜色值手动输入
  const handleHexInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value.replace('#', '').toUpperCase();
    setHexValue(inputValue);
    
    // 验证是否为有效的6位十六进制颜色
    if (inputValue.length === 6 && /^[0-9A-Fa-f]{6}$/.test(inputValue)) {
      const fullHex = '#' + inputValue;
      setCurrentColor(fullHex);
      const rgb = hexToRgb(fullHex);
      setRgbValue({ ...rgb, a: Math.round(currentOpacity * 100) });
      onChange(fullHex, currentOpacity);
    }
  };

  // 处理透明度手动输入
  const handleOpacityInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value.replace('%', '');
    const numValue = parseInt(inputValue, 10);
    
    // 验证范围 0-100
    if (!isNaN(numValue) && numValue >= 0 && numValue <= 100) {
      const newOpacity = numValue / 100;
      setCurrentOpacity(newOpacity);
      setRgbValue({ ...rgbValue, a: numValue });
      onChange(currentColor, newOpacity);
    }
  };

  // 处理可见性切换
  const handleVisibleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newVisible = !isVisible;
    setIsVisible(newVisible);
    onVisibleChange?.(newVisible);
  };

  return (
    <div ref={pickerRef} className={`relative ${className}`}>
      {/* 收起状态 - 触发输入框 */}
      <div
        className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg transition-colors"
        style={{
          background: isOpen ? '#F9FAFB' : '#F3F4F6',
          border: '1px solid #E5E7EB',
        }}
      >
        {/* 左侧颜色方块 - 点击打开选择器 */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-5 h-5 rounded border border-gray-300 flex-shrink-0 hover:border-gray-400 transition-colors"
          style={{
            background: currentColor,
            opacity: currentOpacity,
          }}
          title="点击选择颜色"
        />
        
        {/* 中间颜色值 - 支持手动输入 */}
        <input
          type="text"
          value={hexValue}
          onChange={handleHexInputChange}
          onClick={(e) => e.stopPropagation()}
          className="flex-1 text-xs font-normal text-gray-700 bg-transparent outline-none border-none min-w-0"
          placeholder="FFFFFF"
          maxLength={6}
        />
        
        {/* 右侧透明度 - 支持手动输入 */}
        {showOpacity && (
          <input
            type="text"
            value={`${Math.round(currentOpacity * 100)}%`}
            onChange={handleOpacityInputChange}
            onClick={(e) => e.stopPropagation()}
            className="w-12 text-xs font-normal text-gray-700 bg-transparent outline-none border-none text-right"
            placeholder="100%"
            maxLength={4}
          />
        )}
        
        {/* 眼睛图标 - 仅在提供了 onVisibleChange 回调时显示 */}
        {onVisibleChange && (
          <button
            onClick={handleVisibleToggle}
            className="flex-shrink-0 p-1 hover:bg-gray-200 rounded transition-colors"
            title={isVisible ? '隐藏' : '显示'}
          >
            {isVisible ? (
              <Eye className="w-3.5 h-3.5 text-gray-500" />
            ) : (
              <EyeOff className="w-3.5 h-3.5 text-gray-400" />
            )}
          </button>
        )}
      </div>

      {/* 展开状态 - 颜色选择器面板 */}
      {isOpen && (
        <div
          className="absolute z-50 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200"
          style={{ minWidth: '280px' }}
        >
          {/* 顶部控制区 */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-gray-200">
            <span className="text-sm text-gray-600">{label}</span>
            <div className="flex items-center gap-2">
              <button className="p-1 rounded hover:bg-gray-100">
                <Droplet size={16} className="text-gray-600" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded hover:bg-gray-100"
              >
                <X size={16} className="text-gray-600" />
              </button>
            </div>
          </div>

          {/* 颜色模式切换按钮 */}
          <div className="flex items-center gap-1 px-3 py-2">
            <button
              onClick={() => setColorMode('solid')}
              className={`w-8 h-8 rounded flex items-center justify-center border ${
                colorMode === 'solid' ? 'bg-gray-100 border-gray-300' : 'border-gray-200'
              }`}
            >
              <div className="w-5 h-5 rounded bg-black" />
            </button>
            <button
              onClick={() => setColorMode('gradient')}
              className={`w-8 h-8 rounded flex items-center justify-center border ${
                colorMode === 'gradient' ? 'bg-gray-100 border-gray-300' : 'border-gray-200'
              }`}
            >
              <div className="w-5 h-5 rounded border border-gray-300" />
            </button>
            <button
              className="w-8 h-8 rounded flex items-center justify-center border border-gray-200"
            >
              <div
                className="w-5 h-5 rounded"
                style={{ background: 'linear-gradient(135deg, #fff 0%, #000 100%)' }}
              />
            </button>
            <button
              className="w-8 h-8 rounded flex items-center justify-center border border-gray-200"
            >
              <div
                className="w-5 h-5 rounded"
                style={{ background: 'linear-gradient(135deg, #ccc 0%, #666 100%)' }}
              />
            </button>
            <button className="w-8 h-8 rounded flex items-center justify-center border border-gray-200">
              <Palette size={16} className="text-gray-600" />
            </button>
          </div>

          {/* 颜色预览选择区 */}
          <div className="px-3 py-2 space-y-2">
            {/* 大色域选择框 */}
            <div
              className="relative w-full h-32 rounded border border-gray-200 cursor-crosshair"
              style={{
                background: `linear-gradient(to bottom, white 0%, transparent 50%, black 100%),
                            linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)`,
              }}
            >
              {/* 取色点 */}
              <div
                className="absolute w-3 h-3 rounded-full border-2 border-white shadow-md"
                style={{
                  left: `${saturation}%`,
                  top: `${100 - brightness}%`,
                  transform: 'translate(-50%, -50%)',
                }}
              />
            </div>

            {/* 色相条 */}
            <div className="flex items-center gap-2">
              <div
                className="relative flex-1 h-2 rounded cursor-pointer"
                style={{
                  background: 'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)',
                }}
              >
                <div
                  className="absolute w-3 h-3 rounded-full bg-white border-2 border-gray-400 shadow-md"
                  style={{
                    left: `${(hue / 360) * 100}%`,
                    top: '-2px',
                    transform: 'translateX(-50%)',
                  }}
                />
              </div>
            </div>

            {/* 透明度条 */}
            {showOpacity && (
              <div className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded border border-gray-300"
                  style={{
                    background: currentColor,
                    opacity: currentOpacity,
                  }}
                />
                <div
                  className="relative flex-1 h-2 rounded cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, ${currentColor} 0%, transparent 100%)`,
                  }}
                >
                  <div
                    className="absolute w-3 h-3 rounded-full bg-white border-2 border-gray-400 shadow-md"
                    style={{
                      left: `${currentOpacity * 100}%`,
                      top: '-2px',
                      transform: 'translateX(-50%)',
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 数值输入区 */}
          <div className="px-3 py-2 space-y-2 border-t border-gray-200">
            {/* HEX + 透明度 */}
            <div className="flex items-center gap-1">
              <input
                type="text"
                value={`#${hexValue}`}
                onChange={(e) => {
                  const val = e.target.value.replace('#', '');
                  setHexValue(val.toUpperCase());
                  if (val.length === 6) handleHexChange(val);
                }}
                className="flex-1 px-2 py-1 text-sm bg-gray-100 rounded border border-gray-200 focus:border-blue-400"
                placeholder="#F5F4F6"
              />
              {showOpacity && (
                <input
                  type="number"
                  value={Math.round(currentOpacity * 100)}
                  onChange={(e) => handleRgbChange('a', parseInt(e.target.value) || 0)}
                  className="w-12 px-2 py-1 text-sm bg-gray-100 rounded border border-gray-200 focus:border-blue-400"
                  min={0}
                  max={100}
                />
              )}
              <button className="px-2 py-1 text-xs text-gray-600 bg-gray-100 rounded border border-gray-200 hover:bg-gray-200">
                HEX
              </button>
            </div>

            {/* RGB + A */}
            <div className="flex items-center gap-1">
              {(['r', 'g', 'b'] as const).map((channel) => (
                <div key={channel} className="flex-1">
                  <input
                    type="number"
                    value={rgbValue[channel]}
                    onChange={(e) => handleRgbChange(channel, parseInt(e.target.value) || 0)}
                    className="w-full px-2 py-1 text-sm bg-gray-100 rounded border border-gray-200 focus:border-blue-400"
                    min={0}
                    max={255}
                  />
                  <div className="text-xs text-gray-500 text-center mt-0.5 uppercase">
                    {channel}
                  </div>
                </div>
              ))}
              {showOpacity && (
                <div className="flex-1">
                  <input
                    type="number"
                    value={rgbValue.a}
                    onChange={(e) => handleRgbChange('a', parseInt(e.target.value) || 0)}
                    className="w-full px-2 py-1 text-sm bg-gray-100 rounded border border-gray-200 focus:border-blue-400"
                    min={0}
                    max={100}
                  />
                  <div className="text-xs text-gray-500 text-center mt-0.5 uppercase">
                    A
                  </div>
                </div>
              )}
              <button className="px-2 py-1 text-xs text-gray-600 bg-gray-100 rounded border border-gray-200 hover:bg-gray-200">
                RGB
              </button>
            </div>
          </div>

          {/* 预设色板区 */}
          <div className="px-3 py-2 space-y-2 border-t border-gray-200">
            {/* 最近使用 */}
            <div>
              <div className="text-xs text-gray-500 mb-1">最近使用</div>
              <div className="flex items-center gap-1">
                {recentColors.map((color, i) => (
                  <button
                    key={i}
                    onClick={() => handlePresetColorClick(color)}
                    className="w-5 h-5 rounded border border-gray-200 hover:scale-110 transition-transform"
                    style={{ background: color }}
                  />
                ))}
              </div>
            </div>

            {/* 文档/通用色板 */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <button
                  onClick={() => setActiveTab('document')}
                  className={`text-xs px-2 py-0.5 rounded ${
                    activeTab === 'document' ? 'bg-gray-100 text-gray-700' : 'text-gray-500'
                  }`}
                >
                  文档
                </button>
                <button
                  onClick={() => setActiveTab('common')}
                  className={`text-xs px-2 py-0.5 rounded ${
                    activeTab === 'common' ? 'bg-gray-100 text-gray-700' : 'text-gray-500'
                  }`}
                >
                  通用
                </button>
              </div>
              <div className="grid grid-cols-8 gap-1 max-h-16 overflow-y-auto">
                {(activeTab === 'document' ? documentColors : commonColors).map((color, i) => (
                  <button
                    key={i}
                    onClick={() => handlePresetColorClick(color)}
                    className="w-5 h-5 rounded border border-gray-200 hover:scale-110 transition-transform"
                    style={{ background: color }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}