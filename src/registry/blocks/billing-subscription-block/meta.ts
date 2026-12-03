import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "billing-subscription-block",
  section: "blocks",
  code: "B.30",
  name: "账单与订阅管理",
  summary: "当前套餐状态卡、资源配额进度条、支付方式管理与历史账单下载表。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "saas",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: ["alert-dialog"],
  specs: [
    { label: "配额进度条", content: "用量条为 role=meter，填充只改 scaleX；达到 warnAt（默认 80%）换警示色，用满换危险色。" },
    { label: "回调受控", content: "调整套餐、取消订阅、支付方式与账单下载都走回调；取消订阅和下载返回 Promise 时自动显示处理中。" },
    { label: "安全展示", content: "支付方式只接收卡组织名与末四位；账单表在窄屏横向滚动，滚动区可用键盘聚焦。" },
  ],
};
