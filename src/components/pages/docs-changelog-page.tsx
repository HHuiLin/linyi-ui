"use client";

import * as React from "react";
import { CodeBlock } from "@/registry/agents/code-block/component";
import { ChangelogFeed } from "@/registry/blocks/changelog-feed/component";
import { TreeView, type TreeNode } from "@/registry/ui/tree-view/component";

interface Heading {
  id: string;
  label: string;
  body: string;
}

interface Article {
  title: string;
  headings: Heading[];
  filename: string;
  language: string;
  code: string;
}

const ARTICLES: Record<string, Article> = {
  install: {
    title: "安装",
    filename: "终端",
    language: "text",
    code: "npx shadcn@latest add @linyi-ui/linyi-theme",
    headings: [
      { id: "install-theme", label: "主题包", body: "先安装主题包，页面才会用到同一套颜色和圆角。" },
      { id: "install-pro", label: "私有源", body: "Pro 区块不在公开清单里。配置私有源和 LINYI_PRO_TOKEN 后再安装。" },
    ],
  },
  theme: {
    title: "主题",
    filename: "layout.tsx",
    language: "tsx",
    code: '<html lang="zh-CN" data-theme="paper">',
    headings: [
      { id: "theme-paper", label: "浅色", body: "data-theme 设为 paper 时使用浅色宣纸底。" },
      { id: "theme-obsidian", label: "深色", body: "设为 obsidian 时使用深色底。系统跟随在站点顶栏切换。" },
    ],
  },
  button: {
    title: "按钮",
    filename: "button.tsx",
    language: "tsx",
    code: '<button className="ui-btn ui-btn-solid">保存</button>',
    headings: [
      { id: "button-solid", label: "实心", body: "一页里的主操作用实心按钮，其余用描边按钮。" },
      { id: "button-name", label: "名称", body: "按钮文字写动作，例如保存、创建账号、发送重置邮件。" },
    ],
  },
  notes: {
    title: "更新记录",
    filename: "changelog.md",
    language: "text",
    code: "v1.4.0  新增发布面板与审计",
    headings: [
      { id: "notes-feed", label: "发版列表", body: "下面的列表可以按新增、优化和修复筛选。" },
      { id: "notes-keep", label: "写法", body: "每条写版本号、日期和具体改动，不写空泛的摘要。" },
    ],
  },
};

const NODES: TreeNode[] = [
  {
    id: "start",
    label: "开始",
    children: [
      { id: "install", label: "安装" },
      { id: "theme", label: "主题" },
    ],
  },
  {
    id: "widgets",
    label: "组件",
    children: [{ id: "button", label: "按钮" }],
  },
  {
    id: "releases",
    label: "发版",
    children: [{ id: "notes", label: "更新记录" }],
  },
];

export function DocsChangelogPage() {
  const [currentId, setCurrentId] = React.useState("install");
  const [headingId, setHeadingId] = React.useState("install-theme");
  const article = ARTICLES[currentId] ?? ARTICLES.install;

  const open = (id: string) => {
    const next = ARTICLES[id];
    if (!next) return;
    setCurrentId(id);
    setHeadingId(next.headings[0]?.id ?? "");
  };

  const showHeading = (id: string) => {
    setHeadingId(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="@container min-w-0 overflow-x-clip bg-canvas text-fg">
      <div className="mx-auto grid min-w-0 max-w-6xl gap-8 px-4 py-8 @[768px]:grid-cols-[14rem_minmax(0,1fr)] @[768px]:px-6 @[1100px]:grid-cols-[14rem_minmax(0,1fr)_11rem]">
        <nav aria-label="文档" className="min-w-0">
          <TreeView
            nodes={NODES}
            defaultExpandedIds={["start", "widgets", "releases"]}
            selectedIds={[currentId]}
            onSelectedChange={(ids) => open(ids[0] ?? "")}
          />
        </nav>

        <article className="min-w-0 space-y-6">
          <h1 className="text-2xl font-semibold tracking-tight">{article.title}</h1>
          {article.headings.map((heading) => (
            <section key={heading.id} id={heading.id} className="scroll-mt-24 space-y-2">
              <h2 className="text-base font-medium">{heading.label}</h2>
              <p className="text-sm leading-relaxed text-fg-secondary">{heading.body}</p>
            </section>
          ))}
          <CodeBlock code={article.code} language={article.language} filename={article.filename} />
        </article>

        <nav aria-label="本页目录" className="min-w-0 @[1100px]:sticky @[1100px]:top-24 @[1100px]:self-start">
          <ul className="flex gap-2 overflow-x-auto @[1100px]:block @[1100px]:space-y-1 @[1100px]:overflow-visible">
            {article.headings.map((heading) => {
              const on = heading.id === headingId;
              return (
                <li key={heading.id} className="shrink-0">
                  <button
                    type="button"
                    aria-current={on ? "location" : undefined}
                    onClick={() => showHeading(heading.id)}
                    className={`h-8 rounded-[8px] px-2 text-xs @[1100px]:w-full @[1100px]:text-left ${on ? "bg-well font-medium text-fg" : "text-fg-secondary"}`}
                  >
                    {heading.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <section aria-labelledby="page-changelog-title" className="mx-auto max-w-6xl px-4 pb-12 @[768px]:px-6">
        <h2 id="page-changelog-title" className="mb-4 text-lg font-semibold">
          发版记录
        </h2>
        <ChangelogFeed />
      </section>
    </div>
  );
}
