import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "newsletter-section",
  section: "blocks",
  code: "B.59",
  name: "订阅分节",
  summary: "邮箱输入、格式校验和同意勾选；提交有加载、成功、失败三态，成功后表单换成确认信息。",
  tier: "pro",
  since: "2026-12-06",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: ["field", "checkbox", "button"],
  specs: [
    { label: "提交时校验", content: "先查邮箱格式，再查是否勾选同意；一次只显示第一条错误，焦点移到出错的地方。" },
    { label: "三态", content: "提交中按钮禁用并标 aria-busy，连点只发一次；成功换成确认信息，失败保留邮箱并显示错误句。" },
    { label: "回调可选", content: "onSubscribe 返回 Promise；不传时按演示处理，600 毫秒后当作成功，接入时务必传入。" },
  ],
};
