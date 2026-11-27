"use client";

import { MessageBubble } from "./component";

export interface MessageBubbleDemoProps {
  compact?: boolean;
}

export function MessageBubbleDemo({ compact = false }: MessageBubbleDemoProps) {
  if (compact) {
    return (
      <div className="w-full max-w-[244px] space-y-2">
        <MessageBubble role="user" content="切换为东方素宣主题" compact />
        <MessageBubble role="assistant" content="已更新底色令牌至 #EFECE4" timestamp="14:32" compact />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[440px] space-y-3">
      <MessageBubble
        role="user"
        content="将所有组件边框统一为 1px 发丝线，并确认深色模式下的可读性。"
        timestamp="14:32"
      />
      <MessageBubble
        role="assistant"
        model="Linyi-4.0"
        timestamp="14:32"
        content="已同步 border-line 与 border-line-strong 语义令牌：浅色宣纸采用 8%/16% 暖墨描边，深色曜石采用 8%/18% 暖白描边。"
      />
    </div>
  );
}
