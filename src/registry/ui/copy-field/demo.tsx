"use client";

import { CopyField, type CopyFieldProps } from "./component";

export interface CopyFieldDemoProps {
  variant?: CopyFieldProps["variant"];
  size?: CopyFieldProps["size"];
  maskable?: boolean;
  compact?: boolean;
}

export function CopyFieldDemo({ variant = "surface", size = "md", maskable = true, compact = false }: CopyFieldDemoProps) {
  return (
    <div className="w-full max-w-[340px] space-y-3">
      <div className="space-y-1.5">
        <span className="text-xs font-medium text-fg">访问令牌</span>
        <CopyField
          label="访问令牌"
          value="lyui_demo_7Fq2c9KxR4mT8vNw3pZs"
          maskable={maskable}
          variant={variant}
          size={size}
        />
      </div>
      {!compact && (
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-fg">安装命令</span>
          <CopyField
            label="安装命令"
            prefix="$"
            value="npx shadcn@latest add @linyi-ui/copy-field"
            variant={variant === "surface" ? "ink" : variant}
            size={size}
          />
        </div>
      )}
    </div>
  );
}
