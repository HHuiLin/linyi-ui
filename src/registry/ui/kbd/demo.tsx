"use client";

import { Kbd, KbdGroup } from "./component";
import { Button } from "@/registry/ui/button/component";

export function KbdDemo({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <KbdGroup>
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <KbdGroup>
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
      <Button variant="surface">
        搜索
        <Kbd>⌘K</Kbd>
      </Button>
    </div>
  );
}
