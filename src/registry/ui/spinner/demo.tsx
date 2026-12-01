"use client";

import { Spinner } from "./component";
import { Button } from "@/registry/ui/button/component";

export interface SpinnerDemoProps {
  decorative?: boolean;
  compact?: boolean;
}

export function SpinnerDemo({ decorative = false, compact = false }: SpinnerDemoProps) {
  if (compact) {
    return <Spinner />;
  }

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <Spinner decorative={decorative} />
      <Button variant="surface">
        <Spinner decorative />
        保存中
      </Button>
    </div>
  );
}
