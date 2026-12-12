import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ホントノ",
  description: "その健康情報、ほんと？に論文の根拠で答えるアプリ",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
