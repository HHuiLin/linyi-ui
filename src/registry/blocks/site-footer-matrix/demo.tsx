"use client";

import * as React from "react";
import { Github, Hexagon, Rss } from "lucide-react";
import { SiteFooterMatrix, type FooterColumn } from "./component";

const COLUMNS: FooterColumn[] = [
  {
    id: "product",
    title: "产品",
    links: [
      { label: "功能概览", href: "#features" },
      { label: "定价", href: "#pricing" },
      { label: "更新日志", href: "#changelog", badge: "新" },
      { label: "路线图", href: "#roadmap" },
    ],
  },
  {
    id: "developers",
    title: "开发者",
    links: [
      { label: "文档", href: "#docs" },
      { label: "接口参考", href: "#api" },
      { label: "命令行工具", href: "#cli" },
      { label: "示例仓库", href: "https://github.com", external: true },
    ],
  },
  {
    id: "company",
    title: "公司",
    links: [
      { label: "关于我们", href: "#about" },
      { label: "客户案例", href: "#customers" },
      { label: "加入我们", href: "#careers" },
    ],
  },
  {
    id: "support",
    title: "支持",
    links: [
      { label: "帮助中心", href: "#help" },
      { label: "联系销售", href: "#sales" },
      { label: "服务状态", href: "#status" },
    ],
  },
];

export function SiteFooterMatrixDemo({ compact = false }: { compact?: boolean }) {
  const [notice, setNotice] = React.useState("");

  return (
    <div className="w-full bg-canvas pt-10">
      <SiteFooterMatrix
        brand={{
          name: "云栖部署",
          logo: <Hexagon />,
          description: compact ? undefined : "面向前端团队的预览与发布平台，每次提交都生成一个可分享的地址。",
          href: "#top",
        }}
        columns={COLUMNS}
        newsletter={{
          title: "订阅产品更新",
          description: "每月一封，只写新功能与迁移说明。",
        }}
        onSubscribe={async (email) => {
          await new Promise((r) => setTimeout(r, 900));
          if (email.endsWith("@example.com")) throw new Error("演示：example.com 域名不接收订阅");
        }}
        status={{ state: "operational", label: "全部服务运行正常", href: "#status" }}
        legal={[
          { label: "隐私政策", href: "#privacy" },
          { label: "服务条款", href: "#terms" },
          { label: "备案信息", href: "#icp" },
        ]}
        copyright="© 2026 云栖部署"
        socials={[
          { label: "GitHub", href: "https://github.com", icon: <Github /> },
          { label: "订阅源", href: "https://example.com/rss.xml", icon: <Rss /> },
        ]}
        onLinkClick={(link, event) => {
          if (link.href.startsWith("#")) {
            event.preventDefault();
            setNotice(`已点击：${link.label}`);
          }
        }}
      />
      <p role="status" aria-live="polite" className="sr-only">
        {notice}
      </p>
    </div>
  );
}
