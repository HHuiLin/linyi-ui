"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxClear,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxInputGroup,
  ComboboxItem,
  ComboboxList,
  ComboboxStatus,
  ComboboxTrigger,
  ComboboxValue,
  type ComboboxInputGroupProps,
} from "./component";

interface ModelOption {
  value: string;
  label: string;
  latency: string;
}

interface ModelGroup {
  value: string;
  items: ModelOption[];
}

const MODEL_GROUPS: ModelGroup[] = [
  {
    value: "通用推理",
    items: [
      { value: "gemini-2.5-pro", label: "Gemini 2.5 Pro", latency: "420ms" },
      { value: "claude-sonnet-4", label: "Claude Sonnet 4", latency: "380ms" },
      { value: "gpt-4.1", label: "GPT-4.1", latency: "410ms" },
    ],
  },
  {
    value: "低延迟交互",
    items: [
      { value: "gemini-2.5-flash", label: "Gemini 2.5 Flash", latency: "145ms" },
      { value: "claude-haiku-3.5", label: "Claude Haiku 3.5", latency: "170ms" },
      { value: "deepseek-v3", label: "DeepSeek V3", latency: "220ms" },
    ],
  },
];

const FLAT_MODELS: ModelOption[] = MODEL_GROUPS.flatMap((g) => g.items);

export function ComboboxDemo({
  variant = "surface",
  size = "md",
  multiple = false,
  disabled = false,
  compact = false,
}: {
  variant?: ComboboxInputGroupProps["variant"];
  size?: ComboboxInputGroupProps["size"];
  multiple?: boolean;
  disabled?: boolean;
  compact?: boolean;
}) {
  const [singleValue, setSingleValue] = React.useState<ModelOption | null>(
    FLAT_MODELS[0]
  );
  const [multiValue, setMultiValue] = React.useState<ModelOption[]>([
    FLAT_MODELS[0],
    FLAT_MODELS[3],
  ]);
  const [query, setQuery] = React.useState("");
  const [asyncLoading, setAsyncLoading] = React.useState(false);
  const chipsContainerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!query.trim()) {
      setAsyncLoading(false);
      return;
    }
    setAsyncLoading(true);
    const id = window.setTimeout(() => setAsyncLoading(false), 180);
    return () => window.clearTimeout(id);
  }, [query]);

  if (multiple) {
    return (
      <div className={compact ? "w-full max-w-[260px]" : "w-full max-w-[340px]"}>
        <Combobox<ModelOption, true>
          multiple
          items={FLAT_MODELS}
          value={multiValue}
          onValueChange={(next) => setMultiValue(next)}
          isItemEqualToValue={(item, val) => item.value === val.value}
          itemToStringLabel={(item) => item.label}
          disabled={disabled}
        >
          <ComboboxChips
            ref={chipsContainerRef}
            variant={variant}
            size={size}
          >
            <ComboboxValue>
              {(selected: ModelOption[]) => (
                <>
                  {selected.map((item) => (
                    <ComboboxChip key={item.value}>
                      <span className="truncate max-w-[120px]">{item.label}</span>
                      <ComboboxChipRemove />
                    </ComboboxChip>
                  ))}
                  <ComboboxInput
                    placeholder={selected.length === 0 ? "搜索并添加模型..." : "继续搜索..."}
                    className="min-w-[80px]"
                  />
                </>
              )}
            </ComboboxValue>
            <ComboboxClear />
            <ComboboxTrigger />
          </ComboboxChips>

          <ComboboxContent anchor={chipsContainerRef}>
            <ComboboxEmpty>未匹配到可用模型</ComboboxEmpty>
            <ComboboxList>
              {(item: ModelOption) => (
                <ComboboxItem key={item.value} value={item}>
                  <span className="flex items-center justify-between gap-2 pr-1">
                    <span className="truncate">{item.label}</span>
                    <span className="font-mono-num text-[10px] text-fg-muted">
                      {item.latency}
                    </span>
                  </span>
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        {!compact && (
          <p className="mt-2 font-mono-num text-[11px] text-fg-muted">
            已选 {multiValue.length} 项 · 支持拼音输入与退格移除
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={compact ? "w-full max-w-[260px]" : "w-full max-w-[320px]"}>
      <Combobox<ModelOption, false>
        items={MODEL_GROUPS}
        value={singleValue}
        onValueChange={(next) => setSingleValue(next)}
        onInputValueChange={(val) => setQuery(val)}
        isItemEqualToValue={(item, val) => item.value === val.value}
        itemToStringLabel={(item) => item.label}
        disabled={disabled}
        autoHighlight
      >
        <ComboboxInputGroup variant={variant} size={size}>
          <ComboboxInput showSearchIcon placeholder="检索或选择默认模型..." />
          {singleValue && <ComboboxClear />}
          <ComboboxTrigger />
        </ComboboxInputGroup>

        <ComboboxContent>
          {asyncLoading && (
            <ComboboxStatus className="flex items-center gap-1.5">
              <Loader2 className="h-3 w-3 animate-spin text-accent" aria-hidden="true" />
              <span>正在筛选模型列表...</span>
            </ComboboxStatus>
          )}
          <ComboboxEmpty>未找到匹配的模型</ComboboxEmpty>
          <ComboboxList>
            {(group: ModelGroup) => (
              <ComboboxGroup key={group.value} items={group.items}>
                <ComboboxGroupLabel>{group.value}</ComboboxGroupLabel>
                <ComboboxCollection>
                  {(item: ModelOption) => (
                    <ComboboxItem key={item.value} value={item}>
                      <span className="flex items-center justify-between gap-2 pr-1">
                        <span className="truncate">{item.label}</span>
                        <span className="font-mono-num text-[10px] text-fg-muted">
                          {item.latency}
                        </span>
                      </span>
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      {!compact && (
        <p className="mt-2 font-mono-num text-[11px] text-fg-muted">
          当前模型：{singleValue ? `${singleValue.label} (${singleValue.latency})` : "未选择"}
        </p>
      )}
    </div>
  );
}
