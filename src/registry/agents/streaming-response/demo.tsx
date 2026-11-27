"use client";

import { StreamingResponse } from "./component";

export interface StreamingResponseDemoProps {
  compact?: boolean;
}

const COMPACT_TEXT = "已按 Linyi UI 规范生成光学液态玻璃按钮与语义色彩令牌。";
const FULL_TEXT =
  "已完成组件注册表拆分与令牌映射：\n1. 外容器保持 20px 同心圆角与 1px 发丝描边；\n2. 常规按钮统一使用 5 层光学 CSS 液态玻璃与对角菲涅尔亮边；\n3. 浅色宣纸与深色曜石主题对比度均已通过校验。";

export function StreamingResponseDemo({ compact = false }: StreamingResponseDemoProps) {
  if (compact) {
    return (
      <div className="w-full max-w-[246px]">
        <StreamingResponse text={COMPACT_TEXT} compact />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[460px]">
      <StreamingResponse text={FULL_TEXT} speedMs={32} chunkSize={2} />
    </div>
  );
}
