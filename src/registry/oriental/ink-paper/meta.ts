import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "ink-paper",
  section: "oriental",
  code: "E.22",
  name: "宣纸洇墨",
  summary: "实时物理模拟的宣纸画布：墨沿纸纤维洇开，干后边缘积墨，运笔越快越长越见飞白，支持鼠标、触屏与压感笔。",
  tier: "free",
  since: "2026-11-27",
  dependencies: [],
  registryDependencies: ["linyi-theme"],
  params: [
    {
      key: "brush",
      label: "笔法",
      type: "select",
      options: [
        { value: "wet", label: "湿笔" },
        { value: "dry", label: "干笔飞白" },
      ],
      defaultValue: "wet",
    },
    {
      key: "ink",
      label: "墨色",
      type: "select",
      options: [
        { value: "dark", label: "浓墨" },
        { value: "light", label: "淡墨" },
      ],
      defaultValue: "dark",
    },
    { key: "quantize", label: "墨分五色", type: "toggle", defaultValue: false },
  ],
  specs: [
    { label: "物理过程", content: "水沿纤维毛细扩散，墨随水走并就地沉积，湿区前沿积墨更深；墨量随笔迹变长而耗尽，收笔见飞白。" },
    { label: "兼容与性能", content: "WebGL1 + 8 位双缓冲纹理，Safari 与手机可用；离开视口或切到后台即暂停，模拟分辨率上限 640。" },
    { label: "输入", content: "鼠标、触屏与压感笔统一用 Pointer Events；笔压控制笔触粗细，落笔时笔锋由细变粗。" },
  ],
};
