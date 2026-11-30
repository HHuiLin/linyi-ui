/**
 * 人民币标价。对照同一类组件库的买断价位，不按当天汇率换算。
 *
 * 全量买断是主价格。其余档位从它往下排：
 * - UI 年度大约是 UI 买断的七成，买两年要比 UI 买断贵
 * - 单买一套模板，低于全量的一半，也低于包含它的套件
 * - UI、东方、AI 三个买断加起来，要比全量贵
 */
export const PRICES = {
  uiYearly: 699,
  uiLifetime: 999,
  oriental: 799,
  ai: 799,
  bundle: 1199,
  template: 399,
} as const;

export const kitFrom = Math.min(PRICES.oriental, PRICES.ai);

export const separateLifetimeTotal = PRICES.uiLifetime + PRICES.oriental + PRICES.ai;
export const bundleSavings = separateLifetimeTotal - PRICES.bundle;

export function yuan(amount: number) {
  return `¥${amount.toLocaleString("zh-CN")}`;
}
