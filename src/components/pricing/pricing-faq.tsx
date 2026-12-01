"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { EASE_OUT } from "@/lib/motion";
import { PRICES, blocksTwoYears, bundleSavings, yuan } from "@/data/pricing";
import { PAGES } from "@/data/pages";
import { TEMPLATES } from "@/data/templates";

const PRICING_FAQS = [
  {
    q: "免费、Pro 区块与整页、Pro 全量含模板有什么区别？",
    a: `免费档包含全部开源组件、浅色与深色主题和 MCP。Pro 区块与整页包含全部 Pro 区块和 ${PAGES.length} 套完整单页，可选年度 ${yuan(PRICES.blocksYearly)} 或买断 ${yuan(PRICES.blocksLifetime)}。Pro 全量含模板一次 ${yuan(PRICES.bundle)}，包含全部区块、${PAGES.length} 套完整单页和全部 ${TEMPLATES.length} 套整站模板。区块买断再加一套模板是 ${yuan(PRICES.blocksLifetime + PRICES.template)}，比全量多 ${yuan(bundleSavings)}。`,
  },
  {
    q: "区块档的年度和买断有什么区别？",
    a: `有效期内都能安装 Pro 区块与完整单页。年度版 ${yuan(PRICES.blocksYearly)} 包含一年更新，到期后已经写入项目的源码可以继续用。买断版 ${yuan(PRICES.blocksLifetime)} 包含后续区块与单页的长期更新。按年付两年是 ${yuan(blocksTwoYears)}，高于一次买断。`,
  },
  {
    q: "整站模板为什么可以单买？",
    a: `只需要某一个网站时，在模板页单买 ${yuan(PRICES.template)}。全量买断已经包含全部模板。${TEMPLATES.length} 套分开买是 ${yuan(PRICES.template * TEMPLATES.length)}，高于全量 ${yuan(PRICES.bundle)}。`,
  },
  {
    q: "个人授权和团队席位如何计算？",
    a: "个人授权对应 1 位开发者席位。在授权方案顶部切换到「团队（多席位）」后，四组付费方案均按席位自动应用阶梯折扣（2–4 席 8 折、5–9 席 7 折、10 席以上 6 折），支持团队内部及客户商业项目使用。",
  },
  {
    q: "可以用于商业项目和客户外包吗？",
    a: "可以。免费组件使用 MIT 协议。Pro 与团队授权可用于个人产品、企业内部系统和客户项目，不限制项目数量，不能把组件库本身打包成竞品转售。",
  },
  {
    q: "未购买前可以体验 Pro 组件吗？",
    a: "可以。预览、视口切换、参数和演播都可以直接看。源码需要授权。",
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
                  transition={EASE_OUT}
                  className={`tactile w-6 h-6 rounded-full inline-flex items-center justify-center flex-shrink-0 group-hover:border-[var(--line-strong)] ${open ? "text-accent" : "text-fg-muted"}`}
                >
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                </motion.span>
              </button>

              <motion.div
                initial={false}
                animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
                transition={EASE_OUT}
                className="overflow-hidden"
              >
                <div className="px-5 pb-4 text-xs leading-relaxed text-fg-secondary">{item.a}</div>
              </motion.div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
