"use client";

import * as React from "react";
import { Search } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "./component";
import { Kbd } from "@/registry/ui/kbd/component";

export interface InputGroupDemoProps {
  size?: "sm" | "md" | "lg";
  invalid?: boolean;
  compact?: boolean;
}

export function InputGroupDemo({
  size = "md",
  invalid = false,
  compact = false,
}: InputGroupDemoProps) {
  const searchId = React.useId();
  const noteId = React.useId();

  if (compact) {
    return (
      <InputGroup aria-label="搜索" size="sm" className="max-w-[220px]">
        <InputGroupAddon>
          <Search className="size-3.5" aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput aria-label="搜索项目" />
      </InputGroup>
    );
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-4 py-2">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={searchId} className="text-xs font-medium text-fg">
          项目
        </label>
        <InputGroup size={size} invalid={invalid}>
          <InputGroupAddon>
            <Search className="size-3.5" aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput id={searchId} aria-invalid={invalid || undefined} />
          <InputGroupAddon align="inline-end">
            <InputGroupButton>查找</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-fg" id={`${searchId}-host`}>
          站点
        </span>
        <InputGroup aria-labelledby={`${searchId}-host`}>
          <InputGroupAddon>
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput aria-labelledby={`${searchId}-host`} />
          <InputGroupAddon align="inline-end">
            <Kbd>⌘K</Kbd>
          </InputGroupAddon>
        </InputGroup>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={noteId} className="text-xs font-medium text-fg">
          备注
        </label>
        <InputGroup>
          <InputGroupTextarea id={noteId} rows={3} />
          <InputGroupAddon align="block-end">
            <InputGroupButton>添加</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </div>
  );
}
