import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "branch-switcher",
  section: "agents",
  code: "A.23",
  name: "消息分支切换",
  summary: "一条回复重新生成多次后，用「2 / 3」左右切换各个版本，并提示这一版和上一版改了什么。",
  tier: "free",
  since: "2026-12-01",
  stageWidth: "card",
  dependencies: ["lucide-react"],
  registryDependencies: [],
  params: [{ key: "showDiff", label: "差异提示", type: "toggle", defaultValue: true }],
  specs: [
    {
      label: "受控切换",
      content: "count、activeIndex 与 onChange 受控，默认停在最新版本；到两端时对应按钮禁用。",
    },
    {
      label: "重新生成",
      content: "传入 onRegenerate 才显示重新生成按钮，regenerating 期间按钮禁用并转动图标。",
    },
    {
      label: "键盘与读屏",
      content: "组内左右方向键切换，Home/End 到首尾；切换后通过 aria-live 播报「第几个版本，共几个」。",
    },
  ],
};
