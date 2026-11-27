"use client";

import * as React from "react";
import { TagInput, type TagInputProps } from "./component";

const SUGGESTED_TAGS = ["设计系统", "无障碍", "东方美学", "数据看板", "智能体"];

export function TagInputDemo({
  variant = "surface",
  size = "md",
  invalid = false,
  disabled = false,
  compact = false,
}: {
  variant?: TagInputProps["variant"];
  size?: TagInputProps["size"];
  invalid?: boolean;
  disabled?: boolean;
  compact?: boolean;
}) {
  const [tags, setTags] = React.useState<string[]>(["设计系统", "无障碍"]);

  const toggleSuggested = (tag: string) => {
    if (disabled) return;
    if (tags.includes(tag)) {
      setTags(tags.filter((t) => t !== tag));
    } else if (tags.length < 6) {
      setTags([...tags, tag]);
    }
  };

  return (
    <div className={compact ? "w-full max-w-[268px]" : "w-full max-w-[360px]"}>
      <TagInput
        value={tags}
        onValueChange={setTags}
        variant={variant}
        size={size}
        invalid={invalid}
        disabled={disabled}
        maxTags={6}
        showCount={!compact}
        placeholder="输入关键词并回车..."
      />

      {!compact && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-fg-muted">快捷点选：</span>
          {SUGGESTED_TAGS.map((tag) => {
            const selected = tags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                disabled={disabled}
                onClick={() => toggleSuggested(tag)}
                className={
                  selected
                    ? "rounded-pill border border-accent-border bg-accent-soft px-2 py-0.5 text-[11px] text-accent transition-colors cursor-pointer"
                    : "rounded-pill border border-line bg-surface px-2 py-0.5 text-[11px] text-fg-secondary transition-colors cursor-pointer hover:bg-surface-hover hover:text-fg"
                }
              >
                {selected ? `已选 ${tag}` : `+ ${tag}`}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
