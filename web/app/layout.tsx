import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";

const noto = Noto_Sans_JP({ weight: ["400", "500", "700", "900"], subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "ホントノ",
  description: "その健康情報、ほんと？に論文の根拠で答えるアプリ",
};

export const viewport: Viewport = { themeColor: "#FAF7F2" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja" className={noto.className}>
      <body>{children}</body>
    </html>
  );
}
