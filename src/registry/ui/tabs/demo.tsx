"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger, type TabsListProps } from "./component";

export interface TabsDemoProps {
  variant?: TabsListProps["variant"];
  size?: "sm" | "md";
  compact?: boolean;
}

const PANELS = [
  { id: "overview", label: "概览", content: "暖宣纸与暖曜石双主题体系，1px 发丝描边建立清晰层级。" },
  { id: "tokens", label: "令牌", content: "通过 @theme inline 统一色彩、圆角、阴影与三档控件高度。" },
  { id: "a11y", label: "无障碍", content: "内置方向键循环切换、Home/End 跳转与面板自动关联。" },
] as const;

export function TabsDemo({ variant = "pill", size = "md", compact = false }: TabsDemoProps) {
  if (compact) {
    return (
      <div className="w-full max-w-[240px]">
        <Tabs defaultValue="overview">
          <TabsList variant="pill" fullWidth>
            {PANELS.map((p) => (
              <TabsTrigger key={p.id} value={p.id} size="sm">
                {p.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {PANELS.map((p) => (
            <TabsContent key={p.id} value={p.id} className="mt-2.5">
              <div className="rounded-control border border-line bg-surface px-3 py-2 text-[11px] text-fg-secondary leading-relaxed">
                {p.content}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      <Tabs defaultValue="overview">
        <TabsList variant={variant} fullWidth={variant !== "line"}>
          {PANELS.map((p) => (
            <TabsTrigger key={p.id} value={p.id} size={size}>
              {p.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {PANELS.map((p) => (
          <TabsContent key={p.id} value={p.id}>
            <div className="rounded-well border border-line bg-surface p-4 text-xs text-fg-secondary leading-relaxed">
              {p.content}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
