"use client";

import * as React from "react";
import { TokenSwap, type SwapNetwork, type SwapToken } from "./component";

const NETWORKS: SwapNetwork[] = [
  { id: "beichen", name: "北辰网络", tone: 1 },
  { id: "nanhai", name: "南海链", tone: 3 },
  { id: "xiling", name: "西岭网络", tone: 5 },
];

const BASE: SwapToken[] = [
  { id: "xs", symbol: "XS", name: "星砂币", networkId: "beichen", balance: 12.48, price: 177.8, popular: true },
  { id: "yy", symbol: "YY", name: "月岩币", networkId: "beichen", balance: 860, price: 16.64, popular: true },
  { id: "fl", symbol: "FL", name: "风铃积分", networkId: "nanhai", balance: 52000, price: 0.156, popular: true },
  { id: "hc", symbol: "HC", name: "海潮币", networkId: "nanhai", balance: 0, price: 42.3 },
  { id: "sg", symbol: "SG", name: "松果币", networkId: "xiling", balance: 310, price: 3.27, popular: true },
  { id: "yu", symbol: "YU", name: "云羽币", networkId: "xiling", price: 88.05 },
  { id: "cy", symbol: "CNYL", name: "稳定元", networkId: "beichen", balance: 4360, price: 1, popular: true },
];

export function TokenSwapDemo({ compact = false }: { compact?: boolean }) {
  const [tokens, setTokens] = React.useState(BASE);
  // 每次刷新报价时单价轻微浮动
  const refresh = React.useCallback(() => {
    setTokens((list) =>
      list.map((t) => (t.id === "cy" ? t : { ...t, price: Number((t.price * (1 + (Math.random() - 0.5) * 0.008)).toFixed(4)) }))
    );
  }, []);

  return (
    <div className={compact ? "flex h-[560px] w-full items-start justify-center" : "flex h-[600px] w-full items-center justify-center"}>
      <TokenSwap
        networks={NETWORKS}
        tokens={tokens}
        defaultFromId="xs"
        defaultToId="cy"
        refreshSeconds={12}
        onRefreshQuote={refresh}
        onSwap={() => new Promise((r) => setTimeout(r, 1200))}
      />
    </div>
  );
}
