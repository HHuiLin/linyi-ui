"use client";

import { useState } from "react";
import type { ApiComponent, ApiInherited, ComponentApi } from "@/registry/api-types";
import { CodeViewer } from "@/components/ui/code-viewer";
import { CopyButton } from "@/components/ui/copy-button";

const INHERITED_LABEL: Record<ApiInherited["from"], string> = {
  "react-dom": "原生 DOM 属性",
  motion: "Motion 动画属性",
  other: "其他依赖属性",
};

const EXPORT_KIND_LABEL: Record<ComponentApi["exports"][number]["kind"], string> = {
  component: "组件",
  function: "函数",
  variants: "变体",
  constant: "常量",
  type: "类型",
};

function InheritedNote({ component }: { component: ApiComponent }) {
  if (component.inherited.length === 0 && !component.acceptsRef) return null;
  const parts = component.inherited.map((i) => `${INHERITED_LABEL[i.from]} ${i.count} 项`);
  return (
    <p className="text-[11px] leading-relaxed text-fg-muted">
      {parts.length > 0 && (
        <>
          另继承{parts.join("、")}（含 <code className="font-mono-num">className</code>、
          <code className="font-mono-num">style</code>、<code className="font-mono-num">aria-*</code> 与事件回调）
        </>
      )}
      {parts.length > 0 && component.acceptsRef && "，"}
      {component.acceptsRef && (
        <>
          支持 <code className="font-mono-num">ref</code> 透传
        </>
      )}
      。
    </p>
  );
}

function PropsTable({ component }: { component: ApiComponent }) {
  if (component.props.length === 0) {
    return (
      <div className="inset-well px-3.5 py-3 text-xs text-fg-secondary">
        该组件没有自定义属性，直接透传下方说明的继承属性。
      </div>
    );
  }
  return (
    <div role="table" aria-label={`${component.name} 属性`} className="rounded-[12px] border border-line overflow-hidden">
      <div
        role="row"
        className="hidden md:grid grid-cols-[minmax(150px,1fr)_minmax(160px,1.4fr)_minmax(72px,0.5fr)_minmax(160px,1.4fr)] gap-3 px-3.5 py-2 bg-surface-2 text-[11px] font-medium text-fg-muted border-b border-line"
      >
        <span role="columnheader">属性</span>
        <span role="columnheader">类型</span>
        <span role="columnheader">默认值</span>
        <span role="columnheader">说明</span>
      </div>
      {component.props.map((prop) => (
        <div
          role="row"
          key={prop.name}
          className="grid grid-cols-1 md:grid-cols-[minmax(150px,1fr)_minmax(160px,1.4fr)_minmax(72px,0.5fr)_minmax(160px,1.4fr)] gap-1 md:gap-3 px-3.5 py-2.5 border-b border-line last:border-b-0 text-xs"
        >
          <span role="cell" className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 min-w-0">
            <code className="font-mono-num text-fg font-medium [overflow-wrap:anywhere]">{prop.name}</code>
            {prop.required && (
              <span className="text-[10px] text-accent" aria-label="必填">
                必填
              </span>
            )}
            {prop.source === "base-ui" && (
              <span className="text-[10px] rounded-badge border border-line px-1 text-fg-muted flex-shrink-0">
                Base UI
              </span>
            )}
          </span>
          <span role="cell" className="min-w-0">
            <code className="font-mono-num text-[11px] text-fg-secondary break-words">{prop.type}</code>
          </span>
          <span role="cell" className={`min-w-0 ${prop.defaultValue ? "" : "hidden md:block"}`}>
            <span className="md:hidden text-[10px] text-fg-muted mr-1.5">默认</span>
            <code className="font-mono-num text-[11px] text-fg-secondary break-all">{prop.defaultValue ?? "—"}</code>
          </span>
          <span
            role="cell"
            className={`text-[11px] leading-relaxed text-fg-secondary min-w-0 ${prop.description ? "" : "hidden md:block"}`}
          >
            {prop.description ?? "—"}
          </span>
        </div>
      ))}
    </div>
  );
}

export function ApiReference({ api }: { api: ComponentApi }) {
  const [active, setActive] = useState(api.primary ?? api.components[0]?.name ?? "");
  const component = api.components.find((c) => c.name === active) ?? api.components[0];
  const ordered = api.primary
    ? [
        ...api.components.filter((c) => c.name === api.primary),
        ...api.components.filter((c) => c.name !== api.primary),
      ]
    : api.components;
  const valueExports = api.exports.filter((e) => e.kind !== "type");
  const typeExports = api.exports.filter((e) => e.kind === "type");

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold">最小示例</span>
          <span className="flex items-center gap-2">
            <span className="text-[11px] text-fg-muted">
              {api.exampleVerified ? "已在构建时通过类型检查" : "仅供参考"}
            </span>
            <CopyButton text={api.example} label="复制" toastMessage="已复制最小示例" />
          </span>
        </div>
        <div
          className="rounded-[12px] overflow-hidden"
          style={{ background: "var(--code-bg)", color: "var(--code-fg)", border: "1px solid var(--code-line)" }}
        >
          <CodeViewer code={api.example.trimEnd()} showLineNumbers={false} maxHeightClass="max-h-[320px]" />
        </div>
      </div>

      {api.components.length > 0 && component && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold">属性接口</span>
            <span className="text-[11px] text-fg-muted font-mono-num">
              {api.components.length} 个组件导出
            </span>
          </div>
          {api.components.length > 1 && (
            <div role="tablist" aria-label="选择组件导出" className="flex flex-wrap gap-1.5">
              {ordered.map((c) => {
                const selected = c.name === component.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActive(c.name)}
                    className={`min-h-[30px] px-2.5 rounded-pill border text-[11px] font-mono-num transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      selected
                        ? "bg-inverse text-fg-inverse border-transparent"
                        : "bg-surface text-fg-secondary border-line hover:bg-surface-hover"
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          )}
          {component.description && (
            <p className="text-xs text-fg-secondary leading-relaxed">{component.description}</p>
          )}
          <PropsTable component={component} />
          <InheritedNote component={component} />
        </div>
      )}

      <div className="space-y-2">
        <span className="text-xs font-semibold">导出符号</span>
        <div className="flex flex-wrap gap-1.5">
          {[...valueExports, ...typeExports].map((e) => (
            <span
              key={e.name}
              className="inline-flex items-center gap-1.5 rounded-badge border border-line bg-surface px-2 py-1 text-[11px]"
            >
              <code className="font-mono-num text-fg">{e.name}</code>
              <span className="text-[10px] text-fg-muted">{EXPORT_KIND_LABEL[e.kind]}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
