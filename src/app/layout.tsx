import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/components/app-provider";
import { SiteChrome } from "@/components/site-chrome";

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
    default: "Linyi UI",
    template: "%s — Linyi UI",
  },
  description:
    "基于 Base UI、Tailwind CSS v4 与 Motion 构建的 React 组件库，涵盖基础原语、东方雅集器物材质、动效组件、业务区块与 AI 代理套件，支持源码安装与原生 MCP 代理接入。",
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
    title: "Linyi UI",
    description:
      "基于 Base UI、Tailwind CSS v4 与 Motion 构建的 React 组件库，提供四套主题预设、源码安装与原生 MCP 代理接入。",
  },
  twitter: {
    card: "summary_large_image",
    title: "Linyi UI",
    description:
      "覆盖基础原语、东方雅集器物材质、动效组件、业务区块与 AI 代理套件，支持 shadcn CLI 安装与原生 MCP 服务。",
  },
};

const THEME_INIT_SCRIPT = `
(function () {
  try {
    var path = location.pathname || "";
    if (path.indexOf("/preview/") !== -1) {
      document.documentElement.dataset.preview = "true";
      var params = new URLSearchParams(location.search);
      document.documentElement.dataset.theme = params.get("theme") === "obsidian" ? "obsidian" : "paper";
      document.documentElement.dataset.preset = params.get("preset") === "neutral" ? "neutral" : "xuan";
      return;
    }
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
  } catch (e) {
    document.documentElement.dataset.theme = "paper";
    document.documentElement.dataset.preset = "xuan";
  }
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" data-theme="paper" data-preset="xuan" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen supports-[min-height:100dvh]:min-h-dvh antialiased">
        <AppProvider>
          <SiteChrome>{children}</SiteChrome>
        </AppProvider>
      </body>
    </html>
  );
}
