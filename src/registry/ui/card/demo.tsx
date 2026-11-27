"use client";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  type CardProps,
} from "./component";

export interface CardDemoProps {
  variant?: CardProps["variant"];
  padding?: CardProps["padding"];
  compact?: boolean;
}

export function CardDemo({
  variant = "surface",
  padding = "md",
  compact = false,
}: CardDemoProps) {
  if (compact) {
    return (
      <Card variant="surface" padding="sm" className="w-full max-w-[230px]">
        <CardHeader>
          <div>
            <CardTitle>构建摘要</CardTitle>
            <CardDescription>静态导出已通过校验</CardDescription>
          </div>
          <CardAction>
            <span className="rounded-badge border border-success-border bg-success-soft px-1.5 py-0.5 font-mono-num text-[10px] text-success">
              通过
            </span>
          </CardAction>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card
      variant={variant}
      padding={padding}
      tabIndex={variant === "interactive" ? 0 : undefined}
      className="w-full max-w-sm"
    >
      <CardHeader>
        <div className="min-w-0">
          <CardTitle>语义样式包发布记录</CardTitle>
          <CardDescription>
            支持东方素宣与现代中性双预设，按需注入宿主项目样式表。
          </CardDescription>
        </div>
        <CardAction>
          <span className="rounded-badge border border-line bg-well px-2 py-0.5 font-mono-num text-[10px] text-fg-secondary">
            v2.1
          </span>
        </CardAction>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-3 gap-2 rounded-well border border-line bg-well/70 p-3 text-center">
          <div>
            <p className="font-mono-num text-sm font-semibold text-fg">4</p>
            <p className="text-[10px] text-fg-muted">主题预设</p>
          </div>
          <div>
            <p className="font-mono-num text-sm font-semibold text-fg">3</p>
            <p className="text-[10px] text-fg-muted">密度档位</p>
          </div>
          <div>
            <p className="font-mono-num text-sm font-semibold text-fg">8</p>
            <p className="text-[10px] text-fg-muted">图表色阶</p>
          </div>
        </div>
      </CardContent>

      <CardFooter>
        <span className="font-mono-num text-[11px] text-fg-muted">
          更新于今日 20:30
        </span>
        <span className="text-xs font-medium text-accent">查看明细</span>
      </CardFooter>
    </Card>
  );
}
