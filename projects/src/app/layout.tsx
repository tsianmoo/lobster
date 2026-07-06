import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DataVision - 可视化数据分析设计器',
  description: '专业的可视化数据分析设计器，支持拖拽式组件配置与多端适配',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className="dark">
      <body>{children}</body>
    </html>
  );
}
