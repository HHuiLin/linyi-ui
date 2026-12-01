"use client";

import { useEffect, useRef, useState } from "react";
import { ArtifactCollectionWall, type ArtifactItem } from "@/registry/blocks/artifact-collection-wall/component";
import { CraftProcessTimeline, type CraftStep } from "@/registry/blocks/craft-process-timeline/component";
import { OrientalExhibitionHero } from "@/registry/blocks/oriental-exhibition-hero/component";
import { VerticalColophon } from "@/registry/oriental/vertical-colophon/component";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/ui/drawer/component";
import { scrollSection } from "./template-utils";

const WALL: ArtifactItem[] = [
  {
    id: "wash",
    name: "汝窑天青釉洗",
    dynasty: "宋",
    material: "porcelain",
    materialLabel: "瓷器",
    tone: "celadon",
    span: "tall",
    summary: "釉面匀净，口沿露褐",
    specs: [
      { label: "口径", value: "14.2 cm" },
      { label: "高", value: "4.6 cm" },
    ],
    note: "支钉痕细而疏，宜近看釉面。",
  },
  {
    id: "pot",
    name: "紫砂掇球壶",
    dynasty: "清",
    material: "zisha",
    materialLabel: "紫砂",
    tone: "zisha",
    span: "wide",
    summary: "壶身近球，盖钮为的子",
    specs: [{ label: "容量", value: "180 ml" }],
    note: "泥色深栗，把手内侧有修痕。",
  },
  {
    id: "box",
    name: "剔红花卉盒",
    dynasty: "明",
    material: "lacquer",
    materialLabel: "漆器",
    tone: "lacquer",
    summary: "盖面锦地，边墙刻回纹",
    specs: [{ label: "径", value: "12.8 cm" }],
    note: "漆层较厚，避免长时间日光直射。",
  },
  {
    id: "tea",
    name: "雨前",
    dynasty: "今",
    material: "leaf",
    materialLabel: "茶叶",
    tone: "silk",
    summary: "明前一芽一叶",
    specs: [{ label: "净重", value: "50 g" }],
    note: "密封存放，开封后尽快喝完。",
  },
];

interface Finish {
  id: string;
  label: string;
}

interface Good {
  id: string;
  name: string;
  price: number;
  summary: string;
  specs: { label: string; value: string }[];
  finishes: Finish[];
}

const GOODS: Good[] = [
  {
    id: "wash",
    name: "天青釉洗",
    price: 1280,
    summary: "口沿露褐，底有细支钉。",
    specs: [
      { label: "口径", value: "14.2 cm" },
      { label: "高", value: "4.6 cm" },
    ],
    finishes: [
      { id: "sky", label: "天青" },
      { id: "moon", label: "月白" },
    ],
  },
  {
    id: "pot",
    name: "掇球壶",
    price: 860,
    summary: "壶身近球，容量一小盏。",
    specs: [{ label: "容量", value: "180 ml" }],
    finishes: [
      { id: "chestnut", label: "深栗" },
      { id: "sand", label: "朱泥" },
    ],
  },
  {
    id: "tea",
    name: "雨前",
    price: 168,
    summary: "明前一芽一叶，50 克一罐。",
    specs: [{ label: "净重", value: "50 g" }],
    finishes: [{ id: "leaf", label: "原叶" }],
  },
];

const STEPS: CraftStep[] = [
  { id: "select", title: "选泥", tone: "select", summary: "取陈腐后的瓷石泥，拣出砂粒。", specs: [{ label: "陈腐", value: "90 天" }] },
  { id: "throw", title: "拉坯", tone: "throw", summary: "慢轮拉出洗的腹壁，口沿留厚。", specs: [{ label: "壁厚", value: "4 mm" }] },
  { id: "glaze", title: "施釉", tone: "glaze", summary: "浸釉一次，口沿刮出一圈露胎。", specs: [{ label: "釉厚", value: "0.6 mm" }] },
  { id: "fire", title: "烧成", tone: "fire", summary: "还原焰烧到天青，冷却后开窑。", specs: [{ label: "窑温", value: "1250°C" }] },
];

interface CartLine {
  key: string;
  name: string;
  finish: string;
  price: number;
  qty: number;
}

const yuan = (amount: number) => `¥${amount.toLocaleString("zh-CN")}`;

export function OrientalCommerceTemplate({ embedded }: { embedded?: boolean }) {
  const [goodId, setGoodId] = useState(GOODS[0].id);
  const [finishId, setFinishId] = useState(GOODS[0].finishes[0].id);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [navHint, setNavHint] = useState<string | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const good = GOODS.find((item) => item.id === goodId) ?? GOODS[0];
  const finish = good.finishes.find((item) => item.id === finishId) ?? good.finishes[0];
  const count = lines.reduce((sum, line) => sum + line.qty, 0);
  const total = lines.reduce((sum, line) => sum + line.price * line.qty, 0);

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    []
  );

  const jump = (id: string, label: string) => {
    if (embedded) {
      setNavHint(`已定位：${label}`);
      if (resetTimer.current) clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => setNavHint(null), 1600);
      return;
    }
    scrollSection(id);
  };

  const chooseGood = (id: string) => {
    const next = GOODS.find((item) => item.id === id) ?? GOODS[0];
    setGoodId(next.id);
    setFinishId(next.finishes[0].id);
  };

  const add = () => {
    const key = `${good.id}:${finish.id}`;
    setLines((prev) => {
      const found = prev.find((line) => line.key === key);
      if (!found) return [...prev, { key, name: good.name, finish: finish.label, price: good.price, qty: 1 }];
      return prev.map((line) => (line.key === key ? { ...line, qty: line.qty + 1 } : line));
    });
  };

  return (
    <div className="@container min-w-0 overflow-x-clip bg-canvas text-fg">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 text-xs">
        <span className="font-semibold">听雨轩</span>
        <div className="flex flex-wrap items-center gap-3">
          {navHint && <span role="status" className="font-mono-num text-[11px] text-accent">{navHint}</span>}
          <Drawer>
            <DrawerTrigger className="ui-btn ui-btn-default h-8 px-3 text-xs" aria-label={count > 0 ? `清单，${count} 件` : "清单"}>
              <span>{count > 0 ? `清单 ${count}` : "清单"}</span>
            </DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>购物清单</DrawerTitle>
                <DrawerDescription>{lines.length === 0 ? "还没有放入器物。" : `共 ${count} 件`}</DrawerDescription>
              </DrawerHeader>
              <DrawerBody>
                {lines.length === 0 ? (
                  <p className="text-sm text-fg-muted">从器物详情放入。</p>
                ) : (
                  <ul className="space-y-3">
                    {lines.map((line) => (
                      <li key={line.key} className="flex min-w-0 items-center justify-between gap-3 text-sm">
                        <span className="min-w-0">
                          <span className="block truncate">{line.name}</span>
                          <span className="block text-xs text-fg-muted">
                            {line.finish} · {yuan(line.price)}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            aria-label={`减少 ${line.name}`}
                            className="ui-btn ui-btn-default size-8 text-xs"
                            onClick={() =>
                              setLines((prev) =>
                                prev.flatMap((item) => {
                                  if (item.key !== line.key) return [item];
                                  return item.qty <= 1 ? [] : [{ ...item, qty: item.qty - 1 }];
                                })
                              )
                            }
                          >
                            −
                          </button>
                          <span className="w-6 text-center font-mono-num text-xs">{line.qty}</span>
                          <button
                            type="button"
                            aria-label={`增加 ${line.name}`}
                            className="ui-btn ui-btn-default size-8 text-xs"
                            onClick={() =>
                              setLines((prev) => prev.map((item) => (item.key === line.key ? { ...item, qty: item.qty + 1 } : item)))
                            }
                          >
                            +
                          </button>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </DrawerBody>
              <DrawerFooter className="flex items-center justify-between gap-3">
                <span className="font-mono-num text-sm">{yuan(total)}</span>
                <DrawerClose className="ui-btn ui-btn-default h-8 px-3 text-xs">收起</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <OrientalExhibitionHero
          title="听雨轩"
          subtitle="器物与当季茶"
          headline="先看器物，再看工序"
          caption="材质和规格写在下面。"
          primaryAction={{ label: "看器物", onClick: () => jump("tpl-shop-wall", "器物") }}
          secondaryAction={{ label: "看工序", onClick: () => jump("tpl-shop-craft", "工序") }}
          colophon={{ body: "器以适用为先。茶以当季为限。", seal: "雨" }}
        />
      </div>

      {!embedded && (
        <>
          <section id="tpl-shop-wall" className="mx-auto min-w-0 max-w-6xl scroll-mt-4 px-4 pb-12">
            <h2 className="mb-4 text-lg font-semibold">器物</h2>
            <ArtifactCollectionWall items={WALL} />
          </section>

          <section id="tpl-shop-detail" className="mx-auto min-w-0 max-w-6xl scroll-mt-4 px-4 pb-12">
            <h2 className="text-lg font-semibold">详情</h2>
            <div className="mt-4 grid min-w-0 gap-6 @[800px]:grid-cols-[14rem_minmax(0,1fr)]">
              <div role="radiogroup" aria-label="在售器物" className="flex flex-wrap gap-1 @[800px]:flex-col">
                {GOODS.map((item) => {
                  const on = item.id === good.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={`器物：${item.name}`}
                      onClick={() => chooseGood(item.id)}
                      className={`h-9 rounded-[8px] border px-3 text-left text-xs @[800px]:w-full ${on ? "border-accent bg-accent-soft text-fg" : "border-line text-fg-secondary"}`}
                    >
                      {item.name}
                    </button>
                  );
                })}
              </div>
              <div className="min-w-0 space-y-4">
                <div>
                  <p className="text-base font-medium">{good.name}</p>
                  <p className="mt-1 text-sm text-fg-secondary">{good.summary}</p>
                  <p className="mt-2 font-mono-num text-sm">{yuan(good.price)}</p>
                </div>
                <div role="radiogroup" aria-label="材质" className="flex flex-wrap gap-1">
                  {good.finishes.map((item) => {
                    const on = item.id === finish.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        aria-label={`材质：${item.label}`}
                        onClick={() => setFinishId(item.id)}
                        className={`h-8 rounded-full border px-3 text-xs ${on ? "border-accent bg-accent-soft text-fg" : "border-line text-fg-secondary"}`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
                <VerticalColophon title="规格" signature="听雨轩" seal={<span className="text-[11px]">雨</span>} showToggle={false} height="11rem">
                  {good.specs.map((spec) => (
                    <p key={spec.label}>
                      {spec.label} {spec.value}
                    </p>
                  ))}
                </VerticalColophon>
                <button type="button" onClick={add} className="ui-btn ui-btn-solid h-9 px-4 text-xs">
                  <span>放入清单</span>
                </button>
              </div>
            </div>
          </section>

          <section id="tpl-shop-craft" className="mx-auto min-w-0 max-w-6xl scroll-mt-4 px-4 pb-16">
            <h2 className="mb-4 text-lg font-semibold">工序</h2>
            <CraftProcessTimeline steps={STEPS} />
          </section>
        </>
      )}
    </div>
  );
}
