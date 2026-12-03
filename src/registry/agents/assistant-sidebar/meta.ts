import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "assistant-sidebar",
  section: "agents",
  code: "A.30",
  name: "助手侧栏",
  summary: "贴在页面一侧、能收起的助手栏，自动带上当前页面和所选文字作为上下文。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "agent-wait-states", "linyi-theme"],
  params: [
    {
      key: "mode",
      label: "宽屏形态",
      type: "select",
      options: [
        { value: "push", label: "页面让位" },
        { value: "overlay", label: "覆盖页面" },
      ],
      defaultValue: "push",
    },
  ],
  specs: [
    {
      label: "知道你在看什么",
      content: "上下文条显示当前页面和附件，每个胶囊可以单独移除。传入监听范围后，在页面里选中一段字，「所选文字」胶囊会自动出现并带上字数。",
    },
    {
      label: "收起与改宽",
      content: "⌘ J 或 Ctrl J 切换展开和收起，收起后留一条窄栏和未读圆点。拖动内侧边缘改宽度，方向键每次 16px；拖动时直接写样式，松手才回写。",
    },
    {
      label: "窄屏与读屏",
      content: "容器窄于 768px 时改为覆盖层，锁焦点，Escape 或往右划关闭，竖滑照常滚动消息。流式输出不逐字播报，一条回复完成后读一次。",
    },
  ],
};
