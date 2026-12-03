import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "team-rbac-panel",
  section: "blocks",
  code: "B.32",
  name: "成员与角色权限区块",
  summary: "邮件邀请表单、成员筛选与改角色、待接受邀请管理、角色权限开关矩阵与移除确认对话框。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "saas",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: ["tabs", "switch", "alert-dialog"],
  specs: [
    { label: "邀请表单", content: "发送前校验邮箱格式与重复邀请，onInvite 返回 Promise 时显示发送中，抛错时在表单下方显示错误信息。" },
    { label: "权限矩阵", content: "按分组列出权限，每格一个开关并带“角色：权限”读屏名称；锁定角色不可修改，矩阵可受控。" },
    { label: "成员管理", content: "按姓名、邮箱与角色筛选，行内改角色；移除走确认对话框，回调完成前保持打开并显示处理中。" },
  ],
};
