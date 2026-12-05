import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "contact-section",
  section: "blocks",
  code: "B.60",
  name: "联系分节",
  summary: "左边联系方式和回复时间，右边称呼、邮箱、主题、内容四项表单；逐字段校验，提交有三态。",
  tier: "pro",
  since: "2026-12-06",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: ["input", "native-select", "textarea", "button"],
  specs: [
    { label: "逐字段校验", content: "提交时检查四项，错误写在各自字段下方并挂到 aria-describedby，焦点移到第一个出错的字段。" },
    { label: "三态", content: "提交中按钮禁用并标 aria-busy，连点只发一次；成功后清空表单并写回复时间，失败保留内容。" },
    { label: "联系方式", content: "有链接的联系方式整行可点；主题用原生下拉，手机上走系统选择器。" },
  ],
};
