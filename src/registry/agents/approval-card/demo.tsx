"use client";

import { ApprovalCard } from "./component";

export interface ApprovalCardDemoProps {
  compact?: boolean;
}

export function ApprovalCardDemo({ compact = false }: ApprovalCardDemoProps) {
  if (compact) {
    return (
      <div className="w-full max-w-[246px]">
        <ApprovalCard tool="run_command" risk="medium" command="npm run build" compact />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[420px]">
      <ApprovalCard
        tool="run_command"
        risk="medium"
        command="npm run typecheck && npm run lint"
        cwd="/workspace/linyi-ui"
        args={{ sandbox: "standard", timeout: "30s" }}
      />
    </div>
  );
}
