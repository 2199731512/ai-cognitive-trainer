import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI认知训练",
  description: "真正内化书中知识的认知训练系统",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-gray-50">{children}</body>
    </html>
  );
}
