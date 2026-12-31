import { Cormorant_Garamond, Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import type { Viewport } from "next";
import "./globals.css";

const geist = Geist({ subsets: ["latin", "vietnamese"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
const cormorant = Cormorant_Garamond({ subsets: ["latin", "vietnamese"], weight: ["400", "500", "600"], variable: "--font-display" });

export const metadata = {
  title: "HH Travel — Kết nối bạn với chỗ nghỉ phù hợp",
  description: "HH Travel là đơn vị trung gian kết nối khách hàng với villa, homestay, khách sạn và resort. Xem chỗ nghỉ, liên hệ để được tư vấn và báo giá theo ngày đi.",
};

export const viewport: Viewport = {
  themeColor: "#244650",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className="bg-background" data-scroll-behavior="smooth">
      <body className={`${geist.variable} ${geistMono.variable} ${cormorant.variable} font-sans`}>{children}</body>
    </html>
  );
}
