"use client";

import { ChevronDown } from "lucide-react";
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "./component";
import { Button } from "@/registry/ui/button/component";

export interface ButtonGroupDemoProps {
  orientation?: "horizontal" | "vertical";
  size?: "sm" | "md" | "lg";
  compact?: boolean;
}

export function ButtonGroupDemo({
  orientation = "horizontal",
  size = "md",
  compact = false,
}: ButtonGroupDemoProps) {
  if (compact) {
    return (
      <ButtonGroup aria-label="时间范围" size="sm">
        <Button>日</Button>
        <Button>周</Button>
        <Button>月</Button>
      </ButtonGroup>
    );
  }

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6 py-4">
      <ButtonGroup aria-label="时间范围" orientation={orientation} size={size}>
        <Button>日</Button>
        <Button>周</Button>
        <Button>月</Button>
      </ButtonGroup>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <ButtonGroup aria-label="归档">
          <ButtonGroup>
            <Button>归档</Button>
            <Button>移动</Button>
          </ButtonGroup>
          <ButtonGroup>
            <ButtonGroupText>已选 2 项</ButtonGroupText>
            <ButtonGroupSeparator />
            <Button aria-label="展开更多" size="icon">
              <ChevronDown className="size-4" aria-hidden="true" />
            </Button>
          </ButtonGroup>
        </ButtonGroup>
      </div>
    </div>
  );
}
