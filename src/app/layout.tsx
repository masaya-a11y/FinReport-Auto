import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "FinReport-Auto | 収益構造 比較分析",
  description: "今期と前期の収益構造を比較・分析し、増減理由をAIが説明します",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className="min-h-screen">
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-semibold text-brand">
              <span className="inline-block w-6 h-6 rounded bg-brand text-white text-center leading-6 text-sm">
                F
              </span>
              FinReport-Auto
            </Link>
            <nav className="flex items-center gap-1 text-sm">
              <NavLink href="/" label="PLサマリ" />
              <NavLink href="/drilldown" label="ドリルダウン分析" />
            </nav>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-6 py-8">{children}</main>
        <footer className="max-w-7xl mx-auto px-6 py-8 text-xs text-gray-400">
          FinReport-Auto — モックデータ版 / SAP標準テーブル想定 (BKPF/BSEG/CEPC/MARA)
        </footer>
      </body>
    </html>
  );
}

function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="px-3 py-1.5 rounded-md text-gray-600 hover:bg-gray-100 hover:text-brand transition-colors"
    >
      {label}
    </Link>
  );
}
