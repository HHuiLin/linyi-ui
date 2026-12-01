"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import {
  MorphingDialog,
  MorphingDialogClose,
  MorphingDialogContent,
  MorphingDialogDescription,
  MorphingDialogShared,
  MorphingDialogTitle,
  MorphingDialogTrigger,
} from "@/registry/motion/morphing-dialog/component";

export interface ArtifactSpec {
  label: string;
  value: string;
}

export interface ArtifactItem {
  id: string;
  name: string;
  dynasty: string;
  /** 筛选用的材质编号 */
  material: string;
  materialLabel: string;
  /** 卡片底色，对应组件内的器物色 */
  tone?: string;
  span?: "normal" | "wide" | "tall";
  summary: string;
  specs?: ArtifactSpec[];
  /** 考据短文 */
  note?: string;
}

export interface ArtifactCollectionWallProps extends Omit<React.ComponentPropsWithRef<"section">, "title" | "children"> {
  items?: ArtifactItem[];
  /** 受控：朝代筛选，all 表示全部 */
  dynasty?: string;
  defaultDynasty?: string;
  onDynastyChange?: (dynasty: string) => void;
  material?: string;
  defaultMaterial?: string;
  onMaterialChange?: (material: string) => void;
}

const TONE_BG: Record<string, string> = {
  celadon: "linear-gradient(160deg, var(--oriental-artifact-celadon-1, #D5E2DC), var(--oriental-artifact-celadon-2, #8EAEA4))",
  lacquer: "linear-gradient(160deg, var(--oriental-artifact-lacquer-1, #8A3A34), var(--oriental-artifact-lacquer-2, #4A221C))",
  jade: "linear-gradient(160deg, var(--oriental-artifact-jade-1, #D7E3D2), var(--oriental-artifact-jade-2, #7E9A78))",
  zisha: "linear-gradient(160deg, var(--oriental-artifact-zisha-1, #8C5A4A), var(--oriental-artifact-zisha-2, #4A2C28))",
  bronze: "linear-gradient(160deg, var(--oriental-artifact-bronze-1, #C6A15A), var(--oriental-artifact-bronze-2, #6E542C))",
  silk: "linear-gradient(160deg, var(--oriental-artifact-silk-1, #E7D7C4), var(--oriental-artifact-silk-2, #C4A888))",
};

function FilterGroup({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { id: string; label: string }[];
  onChange: (id: string) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap items-center gap-1">
      <span className="mr-1 text-[11px] text-fg-muted">{label}</span>
      {options.map((option) => {
        const checked = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={`${label}：${option.label}`}
            onClick={() => onChange(option.id)}
            className={cn(
              "h-8 rounded-full border px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-accent",
              checked ? "border-accent bg-accent-soft text-fg" : "border-line text-fg-secondary"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * 器物典藏展陈墙：按朝代和材质筛选，卡片大小不一，点击后展开规格与考据。
 */
export function ArtifactCollectionWall({
  items = [],
  dynasty: dynastyProp,
  defaultDynasty = "all",
  onDynastyChange,
  material: materialProp,
  defaultMaterial = "all",
  onMaterialChange,
  className,
  ...props
}: ArtifactCollectionWallProps) {
  const [innerDynasty, setInnerDynasty] = React.useState(defaultDynasty);
  const [innerMaterial, setInnerMaterial] = React.useState(defaultMaterial);
  const dynasty = dynastyProp ?? innerDynasty;
  const material = materialProp ?? innerMaterial;

  const dynasties = [...new Set(items.map((item) => item.dynasty))];
  const materials = [...new Map(items.map((item) => [item.material, item.materialLabel])).entries()];
  const visible = items.filter((item) => (dynasty === "all" || item.dynasty === dynasty) && (material === "all" || item.material === material));

  const setDynasty = (next: string) => {
    if (dynastyProp === undefined) setInnerDynasty(next);
    onDynastyChange?.(next);
  };
  const setMaterial = (next: string) => {
    if (materialProp === undefined) setInnerMaterial(next);
    onMaterialChange?.(next);
  };

  return (
    <section className={cn("@container min-w-0 space-y-4", className)} {...props}>
      <div className="flex flex-col gap-2">
        <FilterGroup
          label="朝代"
          value={dynasty}
          onChange={setDynasty}
          options={[{ id: "all", label: "全部" }, ...dynasties.map((item) => ({ id: item, label: item }))]}
        />
        <FilterGroup
          label="材质"
          value={material}
          onChange={setMaterial}
          options={[{ id: "all", label: "全部" }, ...materials.map(([id, label]) => ({ id, label }))]}
        />
      </div>
      {visible.length === 0 ? (
        <p className="rounded-panel border border-dashed border-line py-10 text-center text-sm text-fg-muted">没有符合条件的器物</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 @[760px]:grid-cols-4">
          {visible.map((item) => (
            <MorphingDialog key={item.id}>
              <MorphingDialogTrigger
                className={cn(
                  "h-full min-h-40 w-full overflow-hidden border border-line text-left",
                  item.span === "wide" && "@[760px]:col-span-2",
                  item.span === "tall" && "@[760px]:row-span-2 @[760px]:min-h-72"
                )}
              >
                <span
                  aria-hidden="true"
                  className="block h-24 w-full"
                  style={{ background: TONE_BG[item.tone ?? ""] ?? "var(--bg-well)" }}
                />
                <MorphingDialogShared id="title" className="block bg-surface px-3 py-2">
                  <span className="block truncate text-sm font-medium text-fg">{item.name}</span>
                  <span className="mt-0.5 block text-[11px] text-fg-muted">
                    {item.dynasty} · {item.materialLabel}
                  </span>
                </MorphingDialogShared>
              </MorphingDialogTrigger>
              <MorphingDialogContent>
                <MorphingDialogClose />
                <div className="space-y-3 p-5 pr-12">
                  <MorphingDialogTitle>{item.name}</MorphingDialogTitle>
                  <MorphingDialogDescription>
                    {item.dynasty} · {item.materialLabel}
                    {item.summary ? `。${item.summary}` : ""}
                  </MorphingDialogDescription>
                  {(item.specs ?? []).length > 0 && (
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-line pt-3 font-mono-num text-xs">
                      {item.specs?.map((spec) => (
                        <div key={spec.label}>
                          <dt className="text-fg-muted">{spec.label}</dt>
                          <dd className="text-fg">{spec.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {item.note && <p className="text-sm leading-relaxed text-fg-secondary">{item.note}</p>}
                </div>
              </MorphingDialogContent>
            </MorphingDialog>
          ))}
        </div>
      )}
    </section>
  );
}
