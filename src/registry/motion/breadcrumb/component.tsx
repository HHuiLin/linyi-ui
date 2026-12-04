"use client";

import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
  ariaLabel?: string;
  className?: string;
}

export function Breadcrumb({
  items,
  separator,
  ariaLabel = "面包屑",
  className,
}: BreadcrumbProps) {
  const sep = separator ?? (
    <ChevronRight className="h-3.5 w-3.5 text-fg-muted/55" aria-hidden="true" />
  );

  return (
    <nav aria-label={ariaLabel} className={cn("max-w-full", className)}>
      <ol className="flex flex-wrap items-center gap-0.5 text-xs">
        {items.map((item, idx) => {
          const isCurrent = idx === items.length - 1;

          return (
            <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-0.5 min-w-0">
              {idx > 0 && (
                <span className="inline-flex items-center px-0.5 select-none" aria-hidden="true">
                  {sep}
                </span>
              )}

              {isCurrent ? (
                <span
                  aria-current="page"
                  className="truncate rounded-control px-2 py-1 font-semibold text-fg"
                >
                  {item.label}
                </span>
              ) : item.href ? (
                <a
                  href={item.href}
                  onClick={(e) => {
                    if (item.onClick) {
                      e.preventDefault();
                      item.onClick();
                    }
                  }}
                  className="truncate rounded-control px-2 py-1 text-fg-muted touch-manipulation transition-[color,background-color,transform] duration-150 motion-reduce:transition-none hover:bg-well hover:text-fg active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                >
                  {item.label}
                </a>
              ) : (
                <button
                  type="button"
                  onClick={item.onClick}
                  className="truncate rounded-control px-2 py-1 text-fg-muted touch-manipulation transition-[color,background-color,transform] duration-150 motion-reduce:transition-none hover:bg-well hover:text-fg active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 cursor-pointer"
                >
                  {item.label}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
