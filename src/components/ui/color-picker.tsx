'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { X, Eye, EyeOff } from 'lucide-react';

interface ColorPickerProps {
  value: string;
  opacity?: number;
  onChange: (color: string, opacity?: number) => void;
  label?: string;
  showOpacity?: boolean;
  visible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  className?: string;
  backgroundImage?: string;
  backgroundImageOpacity?: number;
  onBackgroundImageChange?: (image: string, opacity: number) => void;
}

// HSB/HSV 转 RGB
function hsbToRgb(h: number, s: number, b: number): { r: number; g: number; b: number } {
  s /= 100;
  b /= 100;
  const k = (n: number) => (n + h / 60) % 6;
  const f = (n: number) => b * (1 - s * Math.max(0, Math.min(k(n), 4 - k(n), 1)));
  return {
    r: Math.round(255 * f(5)),
    g: Math.round(255 * f(3)),
    b: Math.round(255 * f(1)),
  };
}

// RGB 转 HSB/HSV
function rgbToHsb(r: number, g: number, b: number): { h: number; s: number; b: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  const s = max === 0 ? 0 : d / max;
  const v = max;

  if (max !== min) {
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return { h: h * 360, s: s * 100, b: v * 100 };
}

// RGB 转 HEX
function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(x).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('').toUpperCase();
}

// HEX 转 RGB
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  } : { r: 0, g: 0, b: 0 };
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
  backgroundImage,
  backgroundImageOpacity = 1,
  onBackgroundImageChange,
}: ColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(visible);
  const [currentOpacity, setCurrentOpacity] = useState(opacity);
  
  // HSB 状态
  const [hue, setHue] = useState(0);
  const [saturation, setSaturation] = useState(100);
  const [brightness, setBrightness] = useState(100);
  const [hexValue, setHexValue] = useState('FF0000');
  
  const pickerRef = useRef<HTMLDivElement>(null);
  const saturationAreaRef = useRef<HTMLDivElement>(null);
  const hueBarRef = useRef<HTMLDivElement>(null);
  const opacityBarRef = useRef<HTMLDivElement>(null);
  const [isDraggingSaturation, setIsDraggingSaturation] = useState(false);
  const [isDraggingHue, setIsDraggingHue] = useState(false);
  const [isDraggingOpacity, setIsDraggingOpacity] = useState(false);

  // 使用 ref 存储最新的值，避免闭包问题
  const hueRef = useRef(hue);
  const saturationRef = useRef(saturation);
  const brightnessRef = useRef(brightness);
  const opacityRef = useRef(currentOpacity);
  const onChangeRef = useRef(onChange);

  // 同步 ref
  useEffect(() => { hueRef.current = hue; }, [hue]);
  useEffect(() => { saturationRef.current = saturation; }, [saturation]);
  useEffect(() => { brightnessRef.current = brightness; }, [brightness]);
  useEffect(() => { opacityRef.current = currentOpacity; }, [currentOpacity]);
  useEffect(() => { onChangeRef.current = onChange; }, [onChange]);

  // 同步外部 visible
  useEffect(() => {
    setIsVisible(visible);
  }, [visible]);

  // 同步外部 opacity
  useEffect(() => {
    setCurrentOpacity(opacity);
  }, [opacity]);

  // 同步外部 value -> HSB
  useEffect(() => {
    if (isOpen) return;
    const rgb = hexToRgb(value || '#000000');
    const hsb = rgbToHsb(rgb.r, rgb.g, rgb.b);
    setHue(hsb.h);
    setSaturation(hsb.s);
    setBrightness(hsb.b);
    setHexValue((value || '#000000').replace('#', '').toUpperCase());
  }, [value, isOpen]);

  // 当前颜色
  const currentRgb = hsbToRgb(hue, saturation, brightness);
  const currentColor = rgbToHex(currentRgb.r, currentRgb.g, currentRgb.b);

  // 生成色相条对应的纯色
  const hueColor = (() => {
    const rgb = hsbToRgb(hue, 100, 100);
    return rgbToHex(rgb.r, rgb.g, rgb.b);
  })();

  // 色域区域鼠标事件 - 使用 ref 避免闭包
  const handleSaturationMove = useCallback((e: React.MouseEvent | MouseEvent) => {
    if (!saturationAreaRef.current) return;
    const rect = saturationAreaRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const y = Math.max(0, Math.min(e.clientY - rect.top, rect.height));
    const s = (x / rect.width) * 100;
    const b = 100 - (y / rect.height) * 100;
    setSaturation(s);
    setBrightness(b);
    
    // 使用 ref 获取最新值
    const rgb = hsbToRgb(hueRef.current, s, b);
    const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
    setHexValue(hex.replace('#', ''));
    onChangeRef.current(hex, opacityRef.current);
  }, []);

  // 色相条鼠标事件 - 使用 ref 避免闭包
  const handleHueMove = useCallback((e: React.MouseEvent | MouseEvent) => {
    if (!hueBarRef.current) return;
    const rect = hueBarRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const h = (x / rect.width) * 360;
    setHue(h);
    
    // 使用 ref 获取最新值
    const rgb = hsbToRgb(h, saturationRef.current, brightnessRef.current);
    const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
    setHexValue(hex.replace('#', ''));
    onChangeRef.current(hex, opacityRef.current);
  }, []);

  // 透明度条鼠标事件 - 使用 ref 避免闭包
  const handleOpacityMove = useCallback((e: React.MouseEvent | MouseEvent) => {
    if (!opacityBarRef.current) return;
    const rect = opacityBarRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const newOpacity = Math.round((x / rect.width) * 100) / 100;
    setCurrentOpacity(newOpacity);
    // 使用当前计算出的颜色
    const rgb = hsbToRgb(hueRef.current, saturationRef.current, brightnessRef.current);
    const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
    onChangeRef.current(hex, newOpacity);
  }, []);

  // 全局鼠标移动和释放
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingSaturation) handleSaturationMove(e);
      if (isDraggingHue) handleHueMove(e);
      if (isDraggingOpacity) handleOpacityMove(e);
    };
    const handleMouseUp = () => {
      setIsDraggingSaturation(false);
      setIsDraggingHue(false);
      setIsDraggingOpacity(false);
    };
    
    if (isDraggingSaturation || isDraggingHue || isDraggingOpacity) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDraggingSaturation, isDraggingHue, isDraggingOpacity, handleSaturationMove, handleHueMove, handleOpacityMove]);

  // 预设颜色
  const presetColors = [
    '#000000', '#FFFFFF', '#F3F4F6', '#E5E7EB', '#9CA3AF', '#6B7280', '#374151', '#1F2937',
    '#EF4444', '#F97316', '#F59E0B', '#EAB308', '#84CC16', '#22C55E', '#10B981', '#14B8A6',
    '#06B6D4', '#3B82F6', '#6366F1', '#8B5CF6', '#A855F7', '#D946EF', '#EC4899', '#F43F5E',
  ];

  // 点击预设颜色
  const handlePresetClick = (color: string) => {
    const rgb = hexToRgb(color);
    const hsb = rgbToHsb(rgb.r, rgb.g, rgb.b);
    setHue(hsb.h);
    setSaturation(hsb.s);
    setBrightness(hsb.b);
    setHexValue(color.replace('#', '').toUpperCase());
    onChange(color, currentOpacity);
  };

  // 点击外部关闭
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  // 可见性切换
  const handleVisibleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newVisible = !isVisible;
    setIsVisible(newVisible);
    onVisibleChange?.(newVisible);
  };

  return (
    <div ref={pickerRef} className={`relative ${className}`}>
      {/* 收起状态 */}
      <div
        className="w-full flex items-center gap-1.5 px-2 h-[26px] rounded-lg transition-colors cursor-pointer"
        style={{
          background: isOpen ? '#F9FAFB' : '#F3F4F6',
          border: '1px solid #E5E7EB',
        }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="text-[10px] text-gray-500 flex-shrink-0">{label}</span>
        <div className="w-px h-3.5 bg-gray-300 flex-shrink-0" />
        <div
          className="w-4 h-4 rounded border border-gray-300 flex-shrink-0"
          style={{ background: currentColor }}
        />
        {showOpacity && (
          <span className="text-[10px] text-gray-500 ml-auto">
            {Math.round(currentOpacity * 100)}%
          </span>
        )}
        {onVisibleChange && (
          <button
            onClick={handleVisibleToggle}
            className="flex-shrink-0 p-0.5 hover:bg-gray-200 rounded transition-colors"
          >
            {isVisible ? (
              <Eye className="w-3 h-3 text-gray-400" />
            ) : (
              <EyeOff className="w-3 h-3 text-gray-300" />
            )}
          </button>
        )}
      </div>

      {/* 展开状态 - 颜色选择器面板 */}
      {isOpen && (
        <div
          className="absolute z-50 mt-1 w-60 bg-white rounded-lg shadow-lg border border-gray-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* 顶部 */}
          <div className="flex items-center justify-between px-3 py-1.5 border-b border-gray-100">
            <span className="text-[10px] text-gray-600">选择颜色</span>
            <button
              onClick={() => setIsOpen(false)}
              className="p-0.5 rounded hover:bg-gray-100 transition-colors"
            >
              <X size={12} className="text-gray-400" />
            </button>
          </div>

          {/* 大色域选择框 */}
          <div className="px-3 pt-2">
            <div
              ref={saturationAreaRef}
              className="relative w-full h-32 rounded cursor-crosshair select-none"
              style={{
                background: `linear-gradient(to bottom, transparent 0%, black 100%), linear-gradient(to right, white 0%, ${hueColor} 100%)`,
              }}
              onMouseDown={(e) => {
                setIsDraggingSaturation(true);
                handleSaturationMove(e);
              }}
            >
              {/* 取色点 */}
              <div
                className="absolute w-3 h-3 rounded-full border-2 border-white shadow-md pointer-events-none"
                style={{
                  left: `${saturation}%`,
                  top: `${100 - brightness}%`,
                  transform: 'translate(-50%, -50%)',
                  boxShadow: '0 0 0 1px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.2)',
                }}
              />
            </div>
          </div>

          {/* 色相条 */}
          <div className="px-3 pt-2">
            <div
              ref={hueBarRef}
              className="relative w-full h-3 rounded-full cursor-pointer select-none"
              style={{
                background: 'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)',
              }}
              onMouseDown={(e) => {
                setIsDraggingHue(true);
                handleHueMove(e);
              }}
            >
              <div
                className="absolute w-3.5 h-3.5 rounded-full border-2 border-white pointer-events-none"
                style={{
                  left: `${(hue / 360) * 100}%`,
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                  background: hueColor,
                  boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                }}
              />
            </div>
          </div>

          {/* 透明度条 */}
          {showOpacity && (
            <div className="px-3 pt-2">
              <div
                ref={opacityBarRef}
                className="relative w-full h-3 rounded-full cursor-pointer select-none"
                style={{
                  background: `linear-gradient(to right, transparent 0%, ${currentColor} 100%)`,
                }}
                onMouseDown={(e) => {
                  setIsDraggingOpacity(true);
                  handleOpacityMove(e);
                }}
              >
                {/* 棋盘格背景 */}
                <div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: 'repeating-conic-gradient(#d1d5db 0% 25%, transparent 0% 50%) 50% / 8px 8px',
                    zIndex: -1,
                  }}
                />
                <div
                  className="absolute w-3.5 h-3.5 rounded-full border-2 border-white pointer-events-none"
                  style={{
                    left: `${currentOpacity * 100}%`,
                    top: '50%',
                    transform: 'translate(-50%, -50%)',
                    background: currentColor,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                  }}
                />
              </div>
            </div>
          )}

          {/* HEX 和透明度输入 */}
          <div className="px-3 pt-2 flex items-center gap-2">
            <div className="relative flex-1">
              <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[10px] text-gray-400">#</span>
              <input
                type="text"
                value={hexValue}
                maxLength={6}
                onChange={(e) => {
                  const val = e.target.value.replace('#', '').toUpperCase();
                  setHexValue(val);
                  if (val.length === 6 && /^[0-9A-F]{6}$/.test(val)) {
                    const rgb = hexToRgb('#' + val);
                    const hsb = rgbToHsb(rgb.r, rgb.g, rgb.b);
                    setHue(hsb.h);
                    setSaturation(hsb.s);
                    setBrightness(hsb.b);
                    onChange('#' + val, currentOpacity);
                  }
                }}
                className="w-full pl-4 pr-1.5 py-1 text-[10px] bg-gray-50 rounded border border-gray-200 focus:border-blue-400 outline-none"
                placeholder="000000"
              />
            </div>
            {showOpacity && (
              <div className="relative w-16">
                <input
                  type="number"
                  value={Math.round(currentOpacity * 100)}
                  onChange={(e) => {
                    const val = Math.max(0, Math.min(100, parseInt(e.target.value) || 0));
                    const newOpacity = val / 100;
                    setCurrentOpacity(newOpacity);
                    onChange(currentColor, newOpacity);
                  }}
                  className="w-full px-2 py-1 text-[10px] bg-gray-50 rounded border border-gray-200 focus:border-blue-400 outline-none text-center"
                  min={0}
                  max={100}
                />
              </div>
            )}
          </div>

          {/* 预设色板 */}
          <div className="px-3 pb-2">
            <div className="grid grid-cols-8 gap-1">
              {presetColors.map((color, i) => (
                <button
                  key={i}
                  onClick={() => handlePresetClick(color)}
                  className="w-5 h-5 rounded border border-gray-200 hover:scale-110 transition-transform"
                  style={{ background: color }}
                  title={color}
                />
              ))}
            </div>
          </div>

          {/* 背景图片 */}
          {onBackgroundImageChange && (
            <div className="px-3 py-2 border-t border-gray-100">
              <div className="text-[10px] text-gray-500 mb-1">背景图片</div>
              <input
                type="file"
                accept="image/*"
                className="w-full text-[10px] file:mr-2 file:py-0.5 file:px-2 file:rounded file:border-0 file:text-[10px] file:bg-blue-50 file:text-blue-600 hover:file:bg-blue-100"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      onBackgroundImageChange(ev.target?.result as string, backgroundImageOpacity);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
              {backgroundImage && (
                <div className="flex items-center gap-2 mt-1.5">
                  <div className="w-6 h-6 rounded border border-gray-200 overflow-hidden flex-shrink-0">
                    <img src={backgroundImage} alt="bg" className="w-full h-full object-cover" />
                  </div>
                  <input
                    type="range"
                    className="flex-1 h-1 rounded cursor-pointer"
                    style={{ accentColor: '#3b82f6' }}
                    min="0"
                    max="100"
                    value={Math.round(backgroundImageOpacity * 100)}
                    onChange={(e) => onBackgroundImageChange(backgroundImage, Number(e.target.value) / 100)}
                  />
                  <button
                    className="text-[9px] text-red-500 hover:text-red-600"
                    onClick={() => onBackgroundImageChange('', 1)}
                  >
                    删除
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
