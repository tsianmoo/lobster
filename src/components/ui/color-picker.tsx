'use client';

import { useState, useRef, useEffect } from 'react';
import { X, Droplet, Palette } from 'lucide-react';

interface ColorPickerProps {
  value: string; // 颜色值，如 #F5F4F6
  opacity?: number; // 透明度，0-1
  onChange: (color: string, opacity?: number) => void;
  label?: string; // 标签文字，如 "填充"
  showOpacity?: boolean; // 是否显示透明度
}

export function ColorPicker({
  value,
  opacity = 1,
  onChange,
  label = '填充',
  showOpacity = true,
}: ColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentColor, setCurrentColor] = useState(value);
  const [currentOpacity, setCurrentOpacity] = useState(opacity);
  const [colorMode, setColorMode] = useState<'solid' | 'gradient' | 'pattern'>('solid');
  const [activeTab, setActiveTab] = useState<'document' | 'common'>('document');
  const [hexValue, setHexValue] = useState(value.replace('#', ''));
  const [rgbValue, setRgbValue] = useState({ r: 0, g: 0, b: 0, a: opacity * 100 });
  const [hue, setHue] = useState(0);
  const [saturation, setSaturation] = useState(100);
  const [brightness, setBrightness] = useState(100);
  const pickerRef = useRef<HTMLDivElement>(null);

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

  return (
    <div ref={pickerRef} className="relative">
      {/* 收起状态 - 触发输入框 */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
        style={{
          background: isOpen ? '#F9FAFB' : '#F3F4F6',
          border: '1px solid #E5E7EB',
        }}
      >
        {/* 左侧颜色方块 */}
        <div
          className="w-5 h-5 rounded border border-gray-300"
          style={{
            background: currentColor,
            opacity: currentOpacity,
          }}
        />
        
        {/* 中间颜色值 */}
        <span className="text-sm font-medium text-gray-700">
          {hexValue}
        </span>
        
        {/* 右侧透明度 */}
        {showOpacity && (
          <span className="text-sm font-medium text-gray-700">
            {Math.round(currentOpacity * 100)}%
          </span>
        )}
      </button>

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