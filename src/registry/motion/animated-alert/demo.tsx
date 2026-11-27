"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SPRING_SNAPPY } from "@/lib/motion";
import { AnimatedAlert, type AnimatedAlertTone } from "./component";

interface AlertScenario {
  tone: AnimatedAlertTone;
  label: string;
  title: string;
  description: string;
}

const SCENARIOS: AlertScenario[] = [
  {
    tone: "info",
    label: "信息",
    title: "配置已同步到本地工作区",
    description: "主题变量与组件依赖已完成校验，可直接运行本地预览。",
  },
  {
    tone: "success",
    label: "完成",
    title: "构建通过，耗时 1.9 秒",
    description: "全部静态页面与 Registry 清单文件已写入输出目录。",
  },
  {
    tone: "warning",
    label: "提醒",
    title: "存在未保存的参数变更",
    description: "当前调试面板中的折射与圆角参数尚未写回配置文件。",
  },
  {
    tone: "danger",
    label: "错误",
    title: "激活码格式校验未通过",
    description: "请检查序列号长度与分隔符后重新提交验证。",
  },
];

export interface AnimatedAlertDemoProps {
  compact?: boolean;
}

export function AnimatedAlertDemo({ compact = false }: AnimatedAlertDemoProps) {
  const [activeTone, setActiveTone] = useState<AnimatedAlertTone>("info");
  const [visible, setVisible] = useState(true);
  const uid = useId();

  const current = SCENARIOS.find((s) => s.tone === activeTone) ?? SCENARIOS[0];

  const handleSelect = (tone: AnimatedAlertTone) => {
    setActiveTone(tone);
    setVisible(true);
  };

  return (
    <div
      className={
        compact
          ? "w-full max-w-[244px] space-y-2.5 flex flex-col items-center"
          : "w-full max-w-md space-y-4 flex flex-col items-center"
      }
    >
      <div
        role="tablist"
        aria-label="提示状态类型"
        className="inset-well p-1 inline-flex items-center rounded-pill"
      >
        {SCENARIOS.map((item) => {
          const active = item.tone === activeTone;
          return (
            <button
              key={item.tone}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelect(item.tone)}
              className="relative px-2.5 min-h-[28px] rounded-pill text-[11px] cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {active && (
                <motion.span
                  layoutId={`alert-tone-${uid}`}
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-pill bg-surface border border-line shadow-panel pointer-events-none"
                />
              )}
              <span
                className={
                  active
                    ? "relative z-10 text-fg font-medium"
                    : "relative z-10 text-fg-secondary"
                }
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className={compact ? "w-full min-h-[42px]" : "w-full min-h-[76px]"}>
        <AnimatePresence mode="wait" initial={false}>
          {visible ? (
            <AnimatedAlert
              key={current.tone}
              tone={current.tone}
              title={current.title}
              description={current.description}
              compact={compact}
              dismissible={!compact}
              onDismiss={() => setVisible(false)}
            />
          ) : (
            <motion.div
              key="dismissed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center py-3"
            >
              <button
                type="button"
                onClick={() => setVisible(true)}
                className="ui-btn ui-btn-default px-3.5 h-8 text-xs"
              >
                <span>重新显示提示</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
