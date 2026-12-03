import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "token-swap",
  section: "blocks",
  code: "B.52",
  name: "资产兑换面板",
  summary: "填付出多少就算出能换到多少，中间一键对调，报价按倒计时自动刷新，资产从底部弹层里选。",
  tier: "free",
  since: "2026-12-03",
  blockCategory: "saas",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "touch", "linyi-theme"],
  specs: [
    {
      label: "对调与选资产",
      content: "中间按钮每按一次转半圈，两侧资产按钮带着各自的位置互换。选资产的弹层从面板底部升起，可搜索、按网络切换，拖住顶部往下拉就关上；选中另一侧已选的资产会自动对调。",
    },
    {
      label: "报价自己刷新",
      content: "报价行旁的小圈走完一圈就刷新一次，刷新时数字先模糊再逐位滚到新值；读屏只在汇率真正变化时播报。减弱动效时小圈换成秒数。",
    },
    {
      label: "主按钮跟着状态说话",
      content: "没填金额写「输入金额」，超出余额变红并轻晃一下，兑换中转圈，成功后画出对勾再复位。",
    },
  ],
};
