"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronDown } from "lucide-react";
import { SPRING_SNAPPY, SPRING_SMOOTH } from "@/lib/motion";
import { PRICES, bundleSavings, yuan } from "@/data/pricing";
import { TEMPLATES } from "@/data/templates";

const PRICING_FAQS = [
  {
    q: "UI 与区块版、东方雅集、AI 代理套件和 Pro 全量合集有什么区别？",
    a: `UI 与区块版包含动效组件与业务区块（买断版含 2 套模板）；东方雅集套件包含商周至清代历代器物、材质容器、五朝代样式 Token 与「东方器物品牌官网」整站模板；AI 代理套件包含推理树、产物分屏、知识库检索与「AI 代理工作台」模板；Pro 全量合集一次买断包含全部三类内容及全部 ${TEMPLATES.length} 套整站模板，比分开购买省 ${yuan(bundleSavings)}。`,
  },
  {
    q: "UI 版的年度授权和买断授权有什么区别？",
    a: `两者在有效期内都包含相同的 UI 与区块完整源码及标准 CLI 安装方式。年度版（${yuan(PRICES.uiYearly)}/年）包含 1 年内的新增更新，到期后已写入项目的源码仍可继续使用。买断版（${yuan(PRICES.uiLifetime)}）包含四套主题预设、2 套整站模板与后续 UI 组件的长期更新。按年付两年共 ${yuan(PRICES.uiYearly * 2)}，高于一次买断。`,
  },
  {
    q: "整站模板为什么可以单买，也可以包含在套件里？",
    a: `只需要某一个网站时，单买 ${yuan(PRICES.template)}。套件和买断已经包含对应模板，单买价低于套件。四套分开买是 ${yuan(PRICES.template * 4)}，高于全量合集 ${yuan(PRICES.bundle)}。`,
  },
  {
    q: "个人授权和团队席位如何计算？",
    a: "个人授权对应 1 位开发者席位。在授权方案顶部切换到「团队（多席位）」后，四组付费方案均按席位自动应用阶梯折扣（2–4 席 8 折、5–9 席 7 折、10 席以上 6 折），支持团队内部及客户商业项目使用。",
  },
  {
    q: "安装后组件源码归我所有吗？",
    a: "是。Linyi UI 使用 shadcn Registry 协议，执行 CLI 后组件源码与工具函数直接复制到本地仓库，可以自由修改和裁剪。",
  },
  {
    q: "可以用于商业项目和客户外包吗？",
    a: "可以。Free 开源版使用 MIT 协议；所有 Pro 与团队授权均支持个人产品、企业内部系统与客户外包交付，不限制项目数量，仅限制将组件库本身打包为竞品对外转售。",
  },
  {
    q: "未购买前可以体验 Pro 组件吗？",
    a: "可以。全站所有 Pro 组件的在线交互、多端视口切换、参数调节面板与 P 键演播态均直接开放，仅源码标签需要激活码解锁。",
  },
  {
    q: "液态玻璃在 Safari 和 Firefox 上能正常显示吗？",
    a: "可以。常规控件采用 1px 细描边平面触感，主操作按钮采用薄液态玻璃 CSS，透镜组件采用 WebGL 1 着色器渲染，在主流浏览器下表现一致。",
  },
  {
    q: "项目需要什么技术栈？",
    a: "默认基于 React 19、TypeScript、Tailwind CSS v4、Base UI 与 Motion React。",
  },
] as const;

export function PricingFaq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-4 lg:sticky lg:top-24">
        <h2 className="text-2xl font-semibold tracking-tight">常见问题</h2>
      </div>

      <div className="lacquer-panel lg:col-span-8 rounded-panel overflow-hidden divide-y divide-line">
        {PRICING_FAQS.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={item.q}>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenIdx(open ? null : idx)}
                className="group w-full min-h-[length:var(--site-faq-row)] px-5 py-3.5 flex items-center justify-between gap-4 text-left text-xs font-medium cursor-pointer transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.025]"
              >
                <span>{item.q}</span>
                <motion.span
                  animate={{ rotate: open ? 180 : 0 }}
                  transition={SPRING_SNAPPY}
                  className={`tactile w-6 h-6 rounded-full inline-flex items-center justify-center flex-shrink-0 group-hover:border-[var(--line-strong)] ${open ? "text-accent" : "text-fg-muted"}`}
                >
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                </motion.span>
              </button>

              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={SPRING_SMOOTH}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-4 text-xs leading-relaxed text-fg-secondary">
                      {item.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
