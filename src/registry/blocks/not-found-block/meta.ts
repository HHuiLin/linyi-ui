import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "not-found-block",
  section: "blocks",
  code: "B.48",
  name: "404 页面",
  summary: "找不到页面时的整块提示，三种风格可选，并给搜索框、回到首页和返回上一页三个出口。",
  tier: "free",
  since: "2026-12-03",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "touch", "linyi-theme"],
  params: [
    {
      key: "variant",
      label: "风格",
      type: "select",
      options: [
        { value: "scramble", label: "乱码落定" },
        { value: "spotlight", label: "聚光灯" },
        { value: "terminal", label: "终端打字" },
      ],
      defaultValue: "scramble",
    },
  ],
  specs: [
    {
      label: "三种风格",
      content: "乱码落定：每位先滚过一串字符再依次落定，悬停时几位错开；聚光灯：暗底上指针附近一圈光照亮状态码；终端：逐字打出一条失败的命令。",
    },
    {
      label: "三个出口",
      content: "搜索框交给调用方处理，回到首页是真链接，返回上一页在没有历史记录时自动隐藏；可以再列几个常用入口。",
    },
    {
      label: "读屏与减弱动效",
      content: "状态码和标题在同一个一级标题里，乱码和装饰层对读屏隐藏，终端内容按一整段读。减弱动效时直接显示结果，光圈固定在中间。",
    },
  ],
};
