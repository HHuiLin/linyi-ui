"use client";

import * as React from "react";
import {
  Toaster,
  createToastController,
  type ToastPosition,
} from "./component";

export function ToastDemo({
  position = "bottom-right",
  sound = true,
  compact = false,
}: {
  position?: ToastPosition;
  sound?: boolean;
  compact?: boolean;
}) {
  // 预览实例使用独立控制器，避免页面多个卡片共用时产生重复容器
  const demoToast = React.useMemo(() => createToastController(), []);
  const countRef = React.useRef(0);

  const triggerAsyncTask = () => {
    const task = new Promise<string>((resolve, reject) => {
      const shouldFail = countRef.current % 3 === 2;
      countRef.current += 1;
      window.setTimeout(() => {
        if (shouldFail) reject(new Error("目标节点响应超时"));
        else resolve("已完成 12 个组件构建");
      }, 1100);
    });

    demoToast
      .promise(task, {
        loading: {
          title: "正在同步源码清单...",
          description: "执行类型校验与产物打包",
          sound,
        },
        success: (msg) => ({
          title: "同步完成",
          description: msg,
          sound,
        }),
        error: (err) => ({
          title: "同步失败",
          description: err instanceof Error ? err.message : "请稍后重试",
          sound,
        }),
      })
      .catch(() => {
        // 演示态吞掉拒绝异常，交由 Toast 错误状态展示
      });
  };

  return (
    <div className="flex w-full max-w-[360px] flex-col items-center gap-2.5">
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() =>
            demoToast.success("配置已保存", {
              description: "东方素宣与中性主题令牌已即时生效。",
              sound,
            })
          }
          className="ui-btn h-control-sm px-3 text-xs"
        >
          成功通知
        </button>

        <button
          type="button"
          onClick={() =>
            demoToast.warning("配额接近上限", {
              description: "当前周期已使用 88% 请求额度。",
              sound,
              action: {
                label: "查看用量",
                onClick: () =>
                  demoToast.info("已切换至用量面板", { sound }),
              },
            })
          }
          className="ui-btn h-control-sm px-3 text-xs"
        >
          提醒操作
        </button>

        <button
          type="button"
          onClick={() =>
            demoToast.error("部署校验未通过", {
              description: "缺少必需的环境变量签名密钥。",
              sound,
            })
          }
          className="ui-btn h-control-sm px-3 text-xs"
        >
          错误播报
        </button>

        {!compact && (
          <button
            type="button"
            onClick={triggerAsyncTask}
            className="ui-btn h-control-sm px-3 text-xs"
          >
            异步 Promise
          </button>
        )}
      </div>

      {!compact && (
        <p className="text-center font-mono-num text-[11px] text-fg-muted">
          连续点击可堆叠 · 悬停展开并暂停倒计时 · 支持滑动关闭
        </p>
      )}

      <Toaster toastManager={demoToast.manager} position={position} />
    </div>
  );
}
