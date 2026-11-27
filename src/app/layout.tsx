import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/components/app-provider";
import { SiteHeader } from "@/components/site-header";
import { CommandPalette } from "@/components/command-palette";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EFECE4" },
    { media: "(prefers-color-scheme: dark)", color: "#12110F" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://linyiui.cn"),
  title: {
    default: "Linyi UI — Base UI、东方雅集材质与 AI 代理 React 组件库",
    template: "%s — Linyi UI",
  },
  description:
    "基于 Base UI、Tailwind CSS v4 与 Motion 构建的生产级 React 组件库，涵盖基础原语、东方雅集器物材质、动效组件、业务区块与 AI 代理套件，支持源码安装与原生 MCP 代理接入。",
  alternates: {
    canonical: "/",
  },
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
  appleWebApp: {
    capable: true,
    title: "Linyi UI",
    statusBarStyle: "default",
  },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    url: "https://linyiui.cn",
    siteName: "Linyi UI",
    title: "Linyi UI — Base UI、东方雅集材质与 AI 代理 React 组件库",
    description:
      "基于 Base UI、Tailwind CSS v4 与 Motion 构建的生产级 React 组件库，提供四套主题预设、源码安装与原生 MCP 代理接入。",
  },
  twitter: {
    card: "summary_large_image",
    title: "Linyi UI — Base UI、东方雅集材质与 AI 代理 React 组件库",
    description:
      "覆盖基础原语、东方雅集器物材质、动效组件、业务区块与 AI 代理套件，支持 shadcn CLI 安装与原生 MCP 服务。",
  },
};

const THEME_INIT_SCRIPT = `
(function () {
  try {
    var pref = localStorage.getItem("linyi-theme-pref");
    var hasDarkMQ = typeof window.matchMedia === "function" && window.matchMedia("(prefers-color-scheme: dark)").matches;
    var resolved = pref === "obsidian" || pref === "dark"
      ? "obsidian"
      : pref === "paper" || pref === "light"
      ? "paper"
      : (pref === "system" && hasDarkMQ ? "obsidian" : "paper");
    document.documentElement.dataset.theme = resolved;
    var preset = localStorage.getItem("linyi-theme-preset");
    document.documentElement.dataset.preset = preset === "neutral" ? "neutral" : "xuan";
    var density = localStorage.getItem("linyi-density");
    document.documentElement.dataset.density = (density === "compact" || density === "comfortable") ? density : "default";
  } catch (e) {
    document.documentElement.dataset.theme = "paper";
    document.documentElement.dataset.preset = "xuan";
    document.documentElement.dataset.density = "default";
  }
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" data-theme="paper" data-preset="xuan" data-density="default" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen supports-[min-height:100dvh]:min-h-dvh antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[var(--z-toast)] focus:px-3.5 focus:py-2 focus:rounded-full focus:text-xs"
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
