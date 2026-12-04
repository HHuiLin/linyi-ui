"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

export interface TreeNode<T = unknown> {
  id: string;
  label: string;
  children?: TreeNode<T>[];
  /** 节点图标，优先级高于 `renderIcon` */
  icon?: React.ReactNode;
  /** 行尾徽章，如修改状态、数量 */
  badge?: React.ReactNode;
  disabled?: boolean;
  data?: T;
}

export interface TreeNodeState {
  expanded: boolean;
  selected: boolean;
  isLeaf: boolean;
  depth: number;
}

export const treeRowVariants = cva(
  [
    "flex w-full cursor-pointer select-none items-center gap-1.5 rounded-[8px] pr-2 text-fg-secondary",
    "transition-colors hover:bg-well hover:text-fg",
    "aria-[disabled=true]:cursor-not-allowed aria-[disabled=true]:opacity-45",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "h-7 text-xs",
        md: "h-8 text-[13px]",
      },
    },
    defaultVariants: { size: "sm" },
  }
);

export interface TreeViewProps<T = unknown>
  extends Omit<React.ComponentPropsWithRef<"ul">, "children" | "onSelect">,
    VariantProps<typeof treeRowVariants> {
  nodes: TreeNode<T>[];
  /** 受控：展开的节点 id */
  expandedIds?: string[];
  defaultExpandedIds?: string[];
  onExpandedChange?: (ids: string[]) => void;
  /** 受控：选中的节点 id */
  selectedIds?: string[];
  defaultSelectedIds?: string[];
  onSelectedChange?: (ids: string[]) => void;
  /** 选择模式，默认单选 */
  selectionMode?: "single" | "multiple" | "none";
  /** 点击父节点整行时同时展开或收起，默认开启 */
  expandOnClick?: boolean;
  /** 回车或双击节点时触发，常用于打开文件 */
  onActivate?: (node: TreeNode<T>) => void;
  renderIcon?: (node: TreeNode<T>, state: TreeNodeState) => React.ReactNode;
  renderBadge?: (node: TreeNode<T>, state: TreeNodeState) => React.ReactNode;
  /** 每层缩进像素，默认 14 */
  indent?: number;
}

interface FlatNode<T> {
  node: TreeNode<T>;
  depth: number;
  parentId: string | null;
}

function flattenVisible<T>(nodes: TreeNode<T>[], expanded: Set<string>) {
  const out: FlatNode<T>[] = [];
  const walk = (list: TreeNode<T>[], depth: number, parentId: string | null) => {
    for (const node of list) {
      out.push({ node, depth, parentId });
      if (node.children?.length && expanded.has(node.id)) walk(node.children, depth + 1, node.id);
    }
  };
  walk(nodes, 0, null);
  return out;
}

function useControllable<V>(value: V | undefined, defaultValue: V, onChange?: (v: V) => void) {
  const [inner, setInner] = React.useState(defaultValue);
  const current = value === undefined ? inner : value;
  const set = React.useCallback(
    (next: V) => {
      if (value === undefined) setInner(next);
      onChange?.(next);
    },
    [onChange, value]
  );
  return [current, set] as const;
}

const EMPTY: string[] = [];

export function TreeView<T = unknown>({
  nodes,
  expandedIds,
  defaultExpandedIds = EMPTY,
  onExpandedChange,
  selectedIds,
  defaultSelectedIds = EMPTY,
  onSelectedChange,
  selectionMode = "single",
  expandOnClick = true,
  onActivate,
  renderIcon,
  renderBadge,
  indent = 14,
  size,
  className,
  ...props
}: TreeViewProps<T>) {
  const [expanded, setExpanded] = useControllable(expandedIds, defaultExpandedIds, onExpandedChange);
  const [selected, setSelected] = useControllable(selectedIds, defaultSelectedIds, onSelectedChange);
  const expandedSet = React.useMemo(() => new Set(expanded), [expanded]);
  const selectedSet = React.useMemo(() => new Set(selected), [selected]);
  const visible = React.useMemo(() => flattenVisible(nodes, expandedSet), [nodes, expandedSet]);

  const [focusedId, setFocusedId] = React.useState<string | null>(null);
  const itemRefs = React.useRef(new Map<string, HTMLLIElement>());
  const typeahead = React.useRef({ text: "", timer: 0 });

  // 焦点节点被收起或删除后，回落到第一个可见节点
  const tabStopId =
    focusedId && visible.some((v) => v.node.id === focusedId)
      ? focusedId
      : (visible.find((v) => selectedSet.has(v.node.id))?.node.id ?? visible[0]?.node.id ?? null);

  React.useEffect(() => () => window.clearTimeout(typeahead.current.timer), []);

  const focusNode = (id: string | undefined) => {
    if (!id) return;
    setFocusedId(id);
    itemRefs.current.get(id)?.focus();
  };

  const toggleExpanded = (id: string, force?: boolean) => {
    const isOpen = expandedSet.has(id);
    const next = force ?? !isOpen;
    if (next === isOpen) return;
    setExpanded(next ? [...expanded, id] : expanded.filter((x) => x !== id));
  };

  /** 单选直接替换；多选模式下切换该节点的选中状态 */
  const select = (node: TreeNode<T>) => {
    if (selectionMode === "none" || node.disabled) return;
    if (selectionMode === "single") {
      setSelected([node.id]);
      return;
    }
    setSelected(
      selectedSet.has(node.id) ? selected.filter((x) => x !== node.id) : [...selected, node.id]
    );
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLLIElement>, flat: FlatNode<T>) => {
    // 子节点的键盘事件会冒泡到父节点，只处理当前获得焦点的那一层
    if (event.target !== event.currentTarget) return;
    const index = visible.findIndex((v) => v.node.id === flat.node.id);
    const { node } = flat;
    const hasChildren = Boolean(node.children?.length);
    const isOpen = expandedSet.has(node.id);
    let handled = true;

    switch (event.key) {
      case "ArrowDown":
        focusNode(visible[index + 1]?.node.id);
        break;
      case "ArrowUp":
        focusNode(visible[index - 1]?.node.id);
        break;
      case "ArrowRight":
        if (hasChildren && !isOpen) toggleExpanded(node.id, true);
        else if (hasChildren) focusNode(visible[index + 1]?.node.id);
        break;
      case "ArrowLeft":
        if (hasChildren && isOpen) toggleExpanded(node.id, false);
        else if (flat.parentId) focusNode(flat.parentId);
        break;
      case "Home":
        focusNode(visible[0]?.node.id);
        break;
      case "End":
        focusNode(visible[visible.length - 1]?.node.id);
        break;
      case "Enter":
        select(node);
        if (!node.disabled) onActivate?.(node);
        break;
      case " ":
        select(node);
        break;
      default: {
        if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
          const ta = typeahead.current;
          window.clearTimeout(ta.timer);
          ta.text += event.key.toLowerCase();
          ta.timer = window.setTimeout(() => (ta.text = ""), 500);
          const ordered = [...visible.slice(index + 1), ...visible.slice(0, index + 1)];
          const match = ordered.find((v) => v.node.label.toLowerCase().startsWith(ta.text));
          if (match) focusNode(match.node.id);
        } else {
          handled = false;
        }
      }
    }
    if (handled) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const renderLevel = (list: TreeNode<T>[], depth: number, parentId: string | null): React.ReactNode =>
    list.map((node, i) => {
      const hasChildren = Boolean(node.children?.length);
      const isOpen = hasChildren && expandedSet.has(node.id);
      const isSelected = selectedSet.has(node.id);
      const state: TreeNodeState = { expanded: isOpen, selected: isSelected, isLeaf: !hasChildren, depth };
      const icon = node.icon ?? renderIcon?.(node, state);
      const badge = node.badge ?? renderBadge?.(node, state);
      const flat: FlatNode<T> = { node, depth, parentId };

      return (
        <li
          key={node.id}
          ref={(el) => {
            if (el) itemRefs.current.set(node.id, el);
            else itemRefs.current.delete(node.id);
          }}
          data-slot="tree-view-item"
          role="treeitem"
          aria-level={depth + 1}
          aria-setsize={list.length}
          aria-posinset={i + 1}
          aria-expanded={hasChildren ? isOpen : undefined}
          aria-selected={selectionMode === "none" ? undefined : isSelected}
          aria-disabled={node.disabled || undefined}
          tabIndex={tabStopId === node.id ? 0 : -1}
          data-state={isSelected ? "selected" : undefined}
          className="group/tree-item outline-none [&:focus-visible>div]:ring-2 [&:focus-visible>div]:ring-accent"
          onFocus={(event) => {
            if (event.target === event.currentTarget) setFocusedId(node.id);
          }}
          onKeyDown={(event) => onKeyDown(event, flat)}
        >
          <div
            aria-disabled={node.disabled || undefined}
            className={cn(
              treeRowVariants({ size }),
              isSelected && "bg-well text-fg font-medium"
            )}
            style={{ paddingLeft: depth * indent + 4 }}
            onClick={() => {
              if (node.disabled) return;
              focusNode(node.id);
              select(node);
              if (hasChildren && expandOnClick) toggleExpanded(node.id);
            }}
            onDoubleClick={() => !node.disabled && !hasChildren && onActivate?.(node)}
          >
            <span
              aria-hidden="true"
              className="inline-flex size-4 shrink-0 items-center justify-center text-fg-muted"
              onClick={(event) => {
                if (!hasChildren || expandOnClick || node.disabled) return;
                event.stopPropagation();
                toggleExpanded(node.id);
              }}
            >
              {hasChildren && (
                <ChevronRight
                  className={cn(
                    "size-3.5 transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                    isOpen && "rotate-90"
                  )}
                />
              )}
            </span>
            {icon && (
              <span aria-hidden="true" className="inline-flex shrink-0 items-center text-fg-muted">
                {icon}
              </span>
            )}
            <span className="min-w-0 flex-1 truncate">{node.label}</span>
            {badge && <span className="ml-auto shrink-0">{badge}</span>}
          </div>
          {isOpen && (
            <ul role="group" className="list-none p-0">
              {renderLevel(node.children!, depth + 1, node.id)}
            </ul>
          )}
        </li>
      );
    });

  return (
    <ul
      role="tree"
      data-slot="tree-view"
      data-size={size ?? "sm"}
      aria-multiselectable={selectionMode === "multiple" || undefined}
      className={cn("list-none space-y-px p-0", className)}
      {...props}
    >
      {renderLevel(nodes, 0, null)}
    </ul>
  );
}
