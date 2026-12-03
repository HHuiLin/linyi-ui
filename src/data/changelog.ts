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
 * 手写的条目：组件以外的新增，以及改进和修复。
 * 新组件不用写在这里，按 meta.ts 的 since 自动列出。
 * 每收口一个阶段，把任务卡「完成」里读者看得到的变化挑出来，用读者的话写一两条。
 */
export const CHANGE_NOTES: Record<string, ChangeNote[]> = {
  "2026-12-03": [
    {
      kind: "added",
      text: "音效从 11 个补到 42 个，新增操作、结果、通讯、物件四组；音效页按组列出，字母键也能试听。",
      href: "/sounds",
    },
    { kind: "added", text: "更新记录页，按天列出新组件、改进和修复。" },
    { kind: "improved", text: "首页展示墙把最近上新直接排到最前排并标注「新」，加入按交互方式筛选，首屏打开就能看到新组件。", href: "/" },
    {
      kind: "improved",
      text: "详情页代码面板跟着浅色和深色主题走，默认先给用法，长代码折叠成几行，点「展开代码」再看全文。",
    },
    {
      kind: "improved",
      text: "换态按钮、展开控件、连体标签页、滑动操作列表改用统一的进出配方：离场更快，虚化按换掉的东西大小分级。",
    },
    { kind: "added", text: "触控工具 touch 作为公共件发布，可拖组件安装时自动带上。" },
    {
      kind: "fixed",
      text: "手机上竖着滑过可拖组件不再误触。滚轮选择、排序手柄、取色区、工作流画布改为长按起手，对比滑块和走势图竖滑不再跳值。",
    },
    { kind: "fixed", text: "首页和目录卡里的预览，手指滑过只滚页面，停下点一下才交给组件。" },
    { kind: "fixed", text: "组件卡片的预览只缩小不放大，同一行卡片的比例一致。" },
    { kind: "fixed", text: "组件卡片不再整块包在链接里，消除链接嵌套引起的报错。" },
    { kind: "fixed", text: "赞同按钮点下后，「+1」从按钮顶缘飘起再淡出，不再一闪而过。", href: "/components/motion/upvote-button" },
    { kind: "improved", text: "图表页新增 13 个图表，交易类图表默认红涨绿跌，可一键切换成绿涨红跌。", href: "/charts" },
    { kind: "fixed", text: "表情回应器展开时，悬停表情上方的名称胶囊完整显示，不再被托盘裁掉。", href: "/components/motion/reaction-picker" },
  ],
  "2026-12-02": [
    { kind: "improved", text: "下拉菜单、弹出层等浮层从触发按钮的位置长出来，收起时缩回原处。" },
    { kind: "improved", text: "点目录里的组件，页面马上换上，地址同步更新。" },
    { kind: "improved", text: "详情页打开就能看到组件，不用先往下滚。" },
    { kind: "improved", text: "预览只保留网页布局，去掉平板和手机切换。" },
  ],
  "2026-12-01": [
    { kind: "added", text: "4 套整站模板和 6 套完整单页，可整页预览。", href: "/templates" },
    { kind: "improved", text: "重新划分免费和 Pro：免费组件源码全部公开，Pro 集中在业务区块。", href: "/pricing" },
    { kind: "improved", text: "区块预览改为全宽舞台，换宽度时过渡更顺。", href: "/blocks" },
  ],
  "2026-11-30": [
    { kind: "improved", text: "重排授权档位，补上隐私政策和退款说明。", href: "/pricing" },
    { kind: "fixed", text: "统一全站文案和版式。" },
  ],
  "2026-11-28": [
    { kind: "fixed", text: "去掉内框上的纸纹叠层，手机和电脑上内框底色一致。" },
    { kind: "improved", text: "手机上的输入框字号不小于 16px，聚焦时页面不再放大。" },
  ],
  "2026-11-27": [
    { kind: "added", text: "MCP 服务和 llms.txt，代理可以直接查组件、取源码。", href: "/llms.txt" },
    { kind: "added", text: "交互音效，用 Web Audio 现场合成，可在线试听。", href: "/sounds" },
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
