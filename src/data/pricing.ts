/**
 * 人民币标价。三档从低到高：
 * - 开源免费 ¥0
 * - Pro 区块与整页：年度 ¥599，买断 ¥899。按年付两年是 ¥1,198，高于一次买断
 * - Pro 全量含模板：¥1,199 买断。低于「区块买断 + 任意一套模板」（¥1,298）
 * 单套整站模板 ¥399，只在模板页提供入口，低于区块买断和全量。
 */
export const PRICES = {
  blocksYearly: 599,
  blocksLifetime: 899,
  bundle: 1199,
  template: 399,
} as const;

export const blocksTwoYears = PRICES.blocksYearly * 2;
export const blocksPlusTemplate = PRICES.blocksLifetime + PRICES.template;
export const bundleSavings = blocksPlusTemplate - PRICES.bundle;

export function yuan(amount: number) {
  return `¥${amount.toLocaleString("zh-CN")}`;
}
