import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ホントノ。｜健康情報を論文で確かめる",
  description: "気になる健康情報を論文の根拠で確かめ、あなたに合った現実的な答えを返します。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
