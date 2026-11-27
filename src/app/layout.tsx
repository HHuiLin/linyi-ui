import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/app-provider";
import { SiteHeader } from "@/components/site-header";
import { CommandPalette } from "@/components/command-palette";

export const metadata: Metadata = {
  title: "Linyi UI",
  description: "Linyi UI 光学液态玻璃与动效组件库",
};

const THEME_INIT_SCRIPT = `
(function () {
  try {
    var pref = localStorage.getItem("linyi-theme-pref");
    var resolved = pref === "obsidian" || pref === "paper"
      ? pref
      : (pref === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches ? "obsidian" : "paper");
    document.documentElement.dataset.theme = resolved;
  } catch (e) {
    document.documentElement.dataset.theme = "paper";
  }
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" data-theme="paper" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3.5 focus:py-2 focus:rounded-full focus:text-xs"
          style={{ background: "var(--bg-inverse)", color: "var(--fg-inverse)" }}
        >
          跳至正文
        </a>
        <AppProvider>
          <SiteHeader />
          <div id="main-content">{children}</div>
          <CommandPalette />
        </AppProvider>
      </body>
    </html>
  );
}
