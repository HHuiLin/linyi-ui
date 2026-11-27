"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  type AccordionProps,
} from "./component";

export interface AccordionDemoProps {
  variant?: AccordionProps["variant"];
  multiple?: boolean;
  compact?: boolean;
}

const ITEMS = [
  {
    value: "theme",
    title: "如何切换东方素宣与现代中性预设？",
    content:
      "在根节点设置 data-preset 为 xuan 或 neutral 即可无缝热切换，所有基础原语自动消费同一套语义变量。",
  },
  {
    value: "registry",
    title: "组件安装后是否包含完整源码与样式依赖？",
    content:
      "执行 shadcn CLI 安装时会自动读取 public/r/<slug>.json，同步写入组件源码、cn 工具与 linyi-theme 主题样式。",
  },
  {
    value: "a11y",
    title: "是否支持纯键盘操作与减弱动效降级？",
    content:
      "所有基础原语均基于 Base UI 封装，完整保留焦点环、键盘导航与 prefers-reduced-motion 自动降级。",
  },
];

export function AccordionDemo({
  variant = "surface",
  multiple = false,
  compact = false,
}: AccordionDemoProps) {
  const list = compact ? ITEMS.slice(0, 2) : ITEMS;

  return (
    <div className={compact ? "w-full max-w-[240px]" : "w-full max-w-md"}>
      <Accordion
        variant={variant}
        multiple={multiple}
        defaultValue={["theme"]}
      >
        {list.map((item) => (
          <AccordionItem key={item.value} value={item.value}>
            <AccordionTrigger>{item.title}</AccordionTrigger>
            <AccordionContent>{item.content}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
