import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "gongbi-frame",
  section: "oriental",
  code: "E.26",
  name: "绢本装裱画框",
  summary: "按立轴、册页、横披的比例留出绫边和天头地头，画心外压一道细墨框，可装任意图片或器物组件。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["class-variance-authority"],
  registryDependencies: ["linyi-theme"],
  params: [
    {
      key: "format",
      label: "装裱形制",
      type: "select",
      options: [
        { value: "album", label: "册页" },
        { value: "hanging", label: "立轴" },
        { value: "horizontal", label: "横披" },
      ],
      defaultValue: "album",
    },
  ],
  specs: [
    {
      label: "传统比例",
      content: "立轴天头最长、地头次之并带两条惊燕带，册页四边接近等宽，横披左右更宽；比例用百分比内边距，随宽度缩放。",
    },
    {
      label: "牌记与画心",
      content: "title 显示在右上角的竖排题签上，caption 放在地头；children 是画心，可放图片、插画或器物组件。",
    },
    {
      label: "材质变量",
      content: "绫、绫影、惊燕、题签、画心底与墨框分别由 --oriental-mount-* 变量控制，深色预设下可整体换色。",
    },
  ],
};
