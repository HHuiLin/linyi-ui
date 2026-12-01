"use client";

import * as React from "react";
import { FileText, ListChecks, Sparkles } from "lucide-react";
import { MentionInput, type MentionEntity, type MentionInputProps, type MentionTrigger } from "./component";

export interface MentionInputDemoProps {
  size?: MentionInputProps["size"];
  withCommands?: boolean;
  compact?: boolean;
}

const PEOPLE: MentionTrigger = {
  char: "@",
  label: "成员",
  items: [
    { id: "chen", label: "陈一舟", description: "前端" },
    { id: "lin", label: "林知夏", description: "设计" },
    { id: "zhou", label: "周砚", description: "后端" },
    { id: "he", label: "何清", description: "测试" },
    { id: "song", label: "宋岚", description: "产品" },
  ],
};

const COMMANDS: MentionTrigger = {
  char: "/",
  label: "指令",
  items: [
    { id: "summary", label: "总结", description: "概括本段讨论", icon: <Sparkles className="size-3.5" /> },
    { id: "todo", label: "待办", description: "拆成任务清单", icon: <ListChecks className="size-3.5" /> },
    { id: "doc", label: "文档", description: "生成说明文档", icon: <FileText className="size-3.5" /> },
  ],
};

export function MentionInputDemo({ size = "md", withCommands = true, compact = false }: MentionInputDemoProps) {
  const [mentions, setMentions] = React.useState<MentionEntity[]>([]);
  const [sent, setSent] = React.useState<string | null>(null);
  const triggers = React.useMemo(() => (withCommands ? [PEOPLE, COMMANDS] : [PEOPLE]), [withCommands]);

  return (
    <div className="w-full max-w-[340px] space-y-1.5">
      <MentionInput
        aria-label="评论内容"
        size={size}
        rows={compact ? 2 : 3}
        triggers={triggers}
        placeholder={withCommands ? "输入 @ 提及成员，输入 / 调用指令" : "输入 @ 提及成员"}
        onValueChange={(_, list) => setMentions(list)}
        onSubmit={(text) => setSent(text.trim() || null)}
      />
      {!compact && (
        <div className="flex flex-wrap items-center gap-1 text-[11px] text-fg-muted">
          <span>回车发送，Shift+回车换行。</span>
          {mentions.map((m, i) => (
            <span key={`${m.id}-${i}`} className="rounded-pill border border-line bg-well px-1.5 py-px font-mono-num text-fg-secondary">
              {m.trigger}
              {m.id}
            </span>
          ))}
          {sent && <span className="w-full truncate text-fg-secondary">已发送：{sent}</span>}
        </div>
      )}
    </div>
  );
}
