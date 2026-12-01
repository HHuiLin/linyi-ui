"use client";

import { FileText } from "lucide-react";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "./component";
import { Button } from "@/registry/ui/button/component";
import { Kbd, KbdGroup } from "@/registry/ui/kbd/component";

export interface ItemDemoProps {
  variant?: "default" | "outline" | "muted";
  size?: "default" | "sm" | "xs";
  compact?: boolean;
}

export function ItemDemo({
  variant = "default",
  size = "default",
  compact = false,
}: ItemDemoProps) {
  if (compact) {
    return (
      <ItemGroup aria-label="文档" className="max-w-[220px]">
        <Item variant="muted" size="sm">
          <ItemMedia variant="icon">
            <FileText aria-hidden="true" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>周报草稿</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>
    );
  }

  return (
    <ItemGroup aria-label="文档" className="w-full max-w-sm">
      <Item variant={variant} size={size}>
        <ItemMedia variant="icon">
          <FileText aria-hidden="true" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>周报草稿</ItemTitle>
          <ItemDescription>还差一节结论</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm" variant="ghost">
            打开
          </Button>
        </ItemActions>
      </Item>
      <ItemSeparator />
      <Item variant={variant} size={size} render={<a href="#review" />}>
        <ItemMedia variant="icon">
          <FileText aria-hidden="true" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>评审记录</ItemTitle>
          <ItemDescription>昨天 16:40</ItemDescription>
        </ItemContent>
        <ItemActions>
          <KbdGroup>
            <Kbd>⌘</Kbd>
            <Kbd>2</Kbd>
          </KbdGroup>
        </ItemActions>
      </Item>
    </ItemGroup>
  );
}
