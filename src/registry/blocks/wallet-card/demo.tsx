"use client";

import * as React from "react";
import { WalletCard, type WalletAccount, type WalletAsset } from "./component";

const ACCOUNTS: WalletAccount[] = [
  { id: "main", name: "日常账户", address: "lyw1q8z3m5k7c2r9t4x6v0n8p2s4d6f8g0h2j4k" },
  { id: "save", name: "储蓄账户", address: "lyw1r2t4y6u8i0o2p4a6s8d0f2g4h6j8k0l2z4x" },
  { id: "trip", name: "旅行备用金", address: "lyw1c3v5b7n9m1q3w5e7r9t1y3u5i7o9p1a3s5d" },
];

const DATA: Record<string, { balance: number; change: number; percent: number; assets: WalletAsset[] }> = {
  main: {
    balance: 48216.32,
    change: 612.4,
    percent: 1.29,
    assets: [
      { id: "xs", name: "星砂币", symbol: "XS", amount: 120.5, value: 21420.88, change24h: 2.1, tone: 1 },
      { id: "yy", name: "月岩币", symbol: "YY", amount: 860, value: 14310.2, change24h: -0.8, tone: 3 },
      { id: "fl", name: "风铃积分", symbol: "FL", amount: 52000, value: 8125.24, change24h: 0.4, tone: 5 },
      { id: "cn", name: "人民币余额", symbol: "CNY", amount: 4360, value: 4360, tone: 7 },
    ],
  },
  save: {
    balance: 152800,
    change: -1204.6,
    percent: -0.78,
    assets: [
      { id: "yy2", name: "月岩币", symbol: "YY", amount: 6400, value: 106496, change24h: -0.8, tone: 3 },
      { id: "cn2", name: "人民币余额", symbol: "CNY", amount: 46304, value: 46304, tone: 7 },
    ],
  },
  trip: {
    balance: 6250.5,
    change: 18.2,
    percent: 0.29,
    assets: [
      { id: "hd", name: "海岛通票", symbol: "HD", amount: 30, value: 3900, change24h: 0.5, tone: 2 },
      { id: "cn3", name: "人民币余额", symbol: "CNY", amount: 2350.5, value: 2350.5, tone: 7 },
    ],
  },
};

export interface WalletCardDemoProps {
  compact?: boolean;
}

export function WalletCardDemo({ compact = false }: WalletCardDemoProps) {
  const [accountId, setAccountId] = React.useState("main");
  const [unread, setUnread] = React.useState(2);
  const [note, setNote] = React.useState("");
  const data = DATA[accountId];

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <WalletCard
        accounts={ACCOUNTS}
        accountId={accountId}
        onAccountChange={setAccountId}
        balance={data.balance}
        change={data.change}
        changePercent={data.percent}
        assets={data.assets}
        searchRecent={["月岩", "人民币"]}
        unread={unread}
        onNotifications={() => {
          setUnread(0);
          setNote("通知已读");
        }}
        onSend={() => setNote("打开发送")}
        onReceive={() => setNote("打开收款码")}
        onSwap={() => setNote("打开兑换")}
        onBuy={() => setNote("打开买入")}
      />
      {!compact && (
        <p className="min-h-4 text-xs text-fg-muted" aria-live="polite">
          {note}
        </p>
      )}
    </div>
  );
}
