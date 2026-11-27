"use client";

import { Badge, type BadgeProps } from "./component";

export interface BadgeDemoProps {
  variant?: BadgeProps["variant"];
  size?: BadgeProps["size"];
  dot?: boolean;
  pulse?: boolean;
  compact?: boolean;
}

export function BadgeDemo({
  variant = "success",
  size = "md",
  dot = true,
  pulse = true,
  compact = false,
}: BadgeDemoProps) {
  if (compact) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-2 p-2">
        <Badge variant="success" dot pulse>
          运行中
        </Badge>
        <Badge variant="accent">Pro</Badge>
        <Badge variant="warning" dot>
          待审核
        </Badge>
        <Badge variant="neutral">v2.0</Badge>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-5 py-4">
      <Badge variant={variant} size={size} dot={dot} pulse={pulse}>
        服务已就绪
      </Badge>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Badge variant="neutral" size={size}>
          中性
        </Badge>
        <Badge variant="accent" size={size} dot={dot}>
          强调
        </Badge>
        <Badge variant="success" size={size} dot={dot}>
          通过
        </Badge>
        <Badge variant="warning" size={size} dot={dot}>
          注意
        </Badge>
        <Badge variant="danger" size={size} dot={dot}>
          异常
        </Badge>
        <Badge variant="info" size={size} dot={dot}>
          信息
        </Badge>
        <Badge variant="outline" size={size}>
          描边
        </Badge>
      </div>
    </div>
  );
}
