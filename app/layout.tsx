import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shopee Aff Radar & AI',
  description: 'Thống kê sản phẩm Shopee bán chạy và tự động viết nội dung Affiliate',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
