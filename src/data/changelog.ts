import { CATALOG_ITEMS, getReleaseDates, sortByNewest, type CatalogItem } from "@/data/catalog";

export type ChangeKind = "added" | "improved" | "fixed";

export const CHANGE_KIND_LABEL: Record<ChangeKind, string> = {
  added: "新增",
  improved: "改进",
  fixed: "修复",
};

export interface ChangeNote {
  kind: ChangeKind;
  text: string;
  /** 站内链接，可省 */
  href?: string;
}

/**
 * 面向组件库使用者的手写更新条目：新组件以外的功能新增、交互改进与问题修复。
 * 新组件按 meta.ts 的 since 自动列出，不写在这里。
 * 只记录使用者在组件、动效、音效、模板或工具能力上直接感知的变化，不写授权运营、法务文案或内部重构记录。
 */
export const CHANGE_NOTES: Record<string, ChangeNote[]> = {
  "2026-12-03": [
    {
      kind: "added",
      text: "交互音效扩充至 42 种，新增操作、结果、通讯、物件四组，音效页支持按组浏览与字母键试听。",
      href: "/sounds",
    },
    {
      kind: "added",
      text: "图表页新增 13 个可视化与交易图表，支持红涨绿跌与绿涨红跌配色切换。",
      href: "/charts",
    },
    {
      kind: "improved",
      text: "首页展示墙支持按悬停、按下、拖动、输入、加载、声音等交互方式筛选，最新组件排在前排。",
      href: "/",
    },
    {
      kind: "improved",
      text: "详情页代码面板跟随浅色与深色主题切换，默认展示用法示例，长代码支持折叠与展开。",
    },
    {
      kind: "improved",
      text: "换态按钮、展开控件、连体标签页与滑动操作列表的进出场过渡提速，状态切换更干脆。",
    },
    {
      kind: "fixed",
      text: "触屏纵向滑过滚轮选择、排序手柄、取色区、工作流画布、对比滑块与走势图时不再误触或跳值。",
    },
    {
      kind: "fixed",
      text: "赞同按钮点击后，「+1」提示从按钮顶缘上浮淡出，不再一闪而过。",
      href: "/components/motion/upvote-button",
    },
    {
      kind: "fixed",
      text: "表情回应器展开时，悬停表情上方的名称胶囊完整显示，不再被托盘裁切。",
      href: "/components/motion/reaction-picker",
    },
  ],
  "2026-12-02": [
    {
      kind: "improved",
      text: "下拉菜单、弹出层与选择器浮层从触发按钮位置展开，收起时沿原路径退回。",
    },
    {
      kind: "improved",
      text: "组件详情页首屏直接展示可交互预览，无需先向下滚动。",
    },
  ],
  "2026-12-01": [
    {
      kind: "added",
      text: "4 套整站模板与 6 套完整单页，支持整页交互预览。",
      href: "/templates",
    },
    {
      kind: "improved",
      text: "业务区块支持全宽舞台预览，切换预览宽度时过渡连贯。",
      href: "/blocks",
    },
  ],
  "2026-11-28": [
    {
      kind: "fixed",
      text: "移动端输入框默认字号不低于 16px，聚焦输入时页面不再意外放大。",
    },
  ],
  "2026-11-27": [
    {
      kind: "added",
      text: "提供 MCP 服务与 llms.txt，编码代理可直接检索组件并读取源码。",
      href: "/llms.txt",
    },
    {
      kind: "added",
      text: "交互音效模块，基于 Web Audio 实时合成，支持在线试听与按需安装。",
      href: "/sounds",
    },
  ],
};

export interface ChangelogDay {
  date: string;
  /** 这一天上线的组件，新的在前 */
  components: CatalogItem[];
  notes: ChangeNote[];
}

/** 按天合并：组件来自 since，其余来自手写条目。新的日子在前 */
export function getChangelog(items: CatalogItem[] = CATALOG_ITEMS): ChangelogDay[] {
  const dates = new Set([...getReleaseDates(items), ...Object.keys(CHANGE_NOTES)]);
  return [...dates]
    .sort((a, b) => (a < b ? 1 : -1))
    .map((date) => ({
      date,
      components: sortByNewest(items.filter((i) => i.since === date)),
      notes: CHANGE_NOTES[date] ?? [],
    }));
}

export function formatChangelogDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return `${y} 年 ${m} 月 ${d} 日`;
}
