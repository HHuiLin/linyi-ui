"use client";

import { CodeBlock } from "./component";

export interface CodeBlockDemoProps {
  showLineNumbers?: boolean;
  compact?: boolean;
}

const COMPACT_CODE = `import { Button } from "@/components/linyi/button";

export function Action() {
  return <Button variant="accent">确认提交</Button>;
}`;

const FULL_CODE = `import { Button } from "@/components/linyi/button";
import { PromptInput } from "@/components/linyi/prompt-input";

export function AgentBar() {
  return (
    <PromptInput
      defaultModel="linyi-code"
      onSubmit={(payload) => console.info(payload.model)}
    />
  );
}`;

export function CodeBlockDemo({ showLineNumbers = true, compact = false }: CodeBlockDemoProps) {
  if (compact) {
    return (
      <div className="w-full max-w-[248px]">
        <CodeBlock
          code={COMPACT_CODE}
          language="tsx"
          showLineNumbers={showLineNumbers}
          highlightLines={[4]}
          compact
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[490px]">
      <CodeBlock
        code={FULL_CODE}
        language="tsx"
        filename="agent-bar.tsx"
        showLineNumbers={showLineNumbers}
        highlightLines={[6, 7]}
      />
    </div>
  );
}
