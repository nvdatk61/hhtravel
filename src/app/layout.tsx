import { Cormorant_Garamond, Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const geist = Geist({ subsets: ["latin", "vietnamese"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
const cormorant = Cormorant_Garamond({ subsets: ["latin", "vietnamese"], weight: ["400", "500", "600"], variable: "--font-display" });

export const metadata = {
  title: "HH Travel — Những chốn nghỉ có câu chuyện",
  description: "HH Travel chọn lọc những chốn nghỉ có câu chuyện để mỗi chuyến đi bắt đầu bằng cảm hứng và khép lại bằng một ký ức đẹp.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className="bg-background">
      <body className={`${geist.variable} ${geistMono.variable} ${cormorant.variable} font-sans`}>{children}</body>
    </html>
  );
}
