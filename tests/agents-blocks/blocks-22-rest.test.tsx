import * as React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MotionConfig } from "motion/react";
import { describe, expect, it, vi } from "vitest";
import { NotFoundBlock } from "@/registry/blocks/not-found-block/component";
import {
  FixturesBoard,
  type FixtureMatch,
  type FixtureRound,
  type FixtureTeam,
} from "@/registry/blocks/fixtures-board/component";
import { PredictionMarket, type MarketPoint, type PredictionMarketProps } from "@/registry/blocks/prediction-market/component";
import { WalletCard, type WalletAccount, type WalletAsset } from "@/registry/blocks/wallet-card/component";
import { TokenSwap, type SwapNetwork, type SwapToken } from "@/registry/blocks/token-swap/component";

/** 关闭和换字要等离场动画走完；jsdom 里共享布局的离场不结束，用减弱动效走淡出分支 */
const calm = (ui: React.ReactElement) => <MotionConfig reducedMotion="always">{ui}</MotionConfig>;

const team = (id: string, name: string, tone = 1): FixtureTeam => ({ id, name, tone });

const ROUNDS: FixtureRound[] = [
  {
    name: "半决赛",
    matches: [
      {
        id: "sf1",
        home: { team: team("a", "北岸"), score: 2 },
        away: { team: team("b", "南湖"), score: 1 },
        winner: "home",
      },
      {
        id: "sf2",
        home: { team: team("c", "东川"), score: 1, penalties: 4 },
        away: { team: team("d", "西岭"), score: 1, penalties: 3 },
        winner: "home",
      },
    ],
  },
  {
    name: "决赛",
    matches: [
      {
        id: "final",
        home: { team: team("a", "北岸"), score: null },
        away: { team: null, score: null },
        time: "周日 20:00",
      },
    ],
  },
];

const THIRD: FixtureMatch = {
  id: "third",
  home: { team: team("b", "南湖"), score: null },
  away: { team: team("d", "西岭"), score: null },
  time: "周六 16:00",
};

const POINTS: MarketPoint[] = [
  { label: "11 月 20 日", price: 0.5 },
  { label: "11 月 21 日", price: 0.58 },
  { label: "11 月 22 日", price: 0.62 },
];

function market(props: Partial<PredictionMarketProps> = {}) {
  return (
    <PredictionMarket
      question="星砂城地铁会按时通车吗？"
      category="城市"
      closesAt="明年 6 月"
      price={0.62}
      history={{ "1d": POINTS.slice(0, 2), "1w": POINTS }}
      balance={100}
      positions={{ yes: 4, no: 0 }}
      volume="$1.2M"
      traders={12}
      {...props}
    />
  );
}

const ACCOUNTS: WalletAccount[] = [
  { id: "main", name: "日常账户", address: "lyw1q8z3m5k7c2r9t4x6v0n8p2" },
  { id: "save", name: "储蓄账户", address: "lyw1r2t4y6u8i0o2p4a6s8d0f2" },
];

const ASSETS: WalletAsset[] = [
  { id: "xs", name: "星砂币", symbol: "XS", amount: 120.5, value: 3210, change24h: 2.1, tone: 1 },
  { id: "yy", name: "月岩币", symbol: "YY", amount: 10, value: 200, change24h: -0.8, tone: 3 },
];

const NETWORKS: SwapNetwork[] = [
  { id: "beichen", name: "北辰网络", tone: 1 },
  { id: "nanhai", name: "南海链", tone: 3 },
];

const TOKENS: SwapToken[] = [
  { id: "xs", symbol: "XS", name: "星砂币", networkId: "beichen", balance: 12.48, price: 100, popular: true },
  { id: "yy", symbol: "YY", name: "月岩币", networkId: "beichen", balance: 50, price: 50, popular: true },
  { id: "fl", symbol: "FL", name: "风铃积分", networkId: "nanhai", balance: 10, price: 2 },
];

function swap(props: Partial<React.ComponentProps<typeof TokenSwap>> = {}) {
  return <TokenSwap networks={NETWORKS} tokens={TOKENS} defaultFromId="xs" defaultToId="yy" refreshSeconds={3600} {...props} />;
}

describe("NotFoundBlock 404 页面", () => {
  it("标题带状态码，搜索回车交给调用方，回到首页是链接", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(
      calm(
        <NotFoundBlock
          onSearch={onSearch}
          links={[{ label: "组件总览", href: "/components" }]}
        />
      )
    );
    expect(screen.getByRole("heading", { level: 1, name: "404 页面不存在" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "回到首页" })).toHaveAttribute("href", "/");
    expect(screen.queryByRole("button", { name: "返回上一页" })).not.toBeInTheDocument();
    expect(within(screen.getByRole("navigation", { name: "常用入口" })).getByRole("link", { name: "组件总览" })).toHaveAttribute(
      "href",
      "/components"
    );

    const box = screen.getByRole("searchbox", { name: "搜索本站" });
    await user.type(box, "  令牌  ");
    await user.keyboard("{Enter}");
    expect(onSearch).toHaveBeenCalledWith("令牌");
  });

  it("有浏览记录时才显示返回上一页；状态码和标题可以改", async () => {
    const user = userEvent.setup();
    const back = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const length = vi.spyOn(Object.getPrototypeOf(window.history), "length", "get").mockReturnValue(3);
    render(calm(<NotFoundBlock code="500" title="服务暂时不可用" variant="terminal" path="/old" />));
    expect(screen.getByRole("heading", { level: 1, name: "500 服务暂时不可用" })).toBeInTheDocument();
    expect(screen.getByText(/cd \/old。cd: 没有这个目录：\/old。HTTP 500 服务暂时不可用/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "返回上一页" }));
    expect(back).toHaveBeenCalledOnce();
    back.mockRestore();
    length.mockRestore();
  });
});

describe("FixturesBoard 淘汰赛对阵", () => {
  it("比赛名称写全比分和晋级方，左右键翻页并播报，两端按钮禁用", async () => {
    const user = userEvent.setup();
    render(calm(<FixturesBoard rounds={ROUNDS} columns={1} thirdPlace={THIRD} title="城市杯" />));
    expect(screen.getByRole("region", { name: "城市杯" })).toBeInTheDocument();
    expect(screen.getByRole("listitem", { name: "半决赛：北岸 2 比 1 南湖，北岸晋级" })).toBeInTheDocument();
    expect(screen.getByRole("listitem", { name: "半决赛：东川 1 比 1 西岭，点球 4 比 3，东川晋级" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "季军赛" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "上一轮" })).toBeDisabled();

    const stage = screen.getByLabelText("对阵图，左右键翻页");
    stage.focus();
    await user.keyboard("{ArrowRight}");
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("显示决赛"));
    expect(screen.getByRole("listitem", { name: "决赛：北岸 对 待定，周日 20:00 开赛" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "下一轮" })).toBeDisabled();
  });

  it("悬停一支队伍时其他队伍变淡", async () => {
    const user = userEvent.setup();
    render(calm(<FixturesBoard rounds={ROUNDS} columns={1} />));
    await user.hover(screen.getByText("北岸"));
    expect(screen.getByText("南湖").parentElement).toHaveClass("opacity-35");
    expect(screen.getByText("北岸").parentElement).not.toHaveClass("opacity-35");
  });
});

describe("PredictionMarket 预测市场卡", () => {
  it("是和否带价格，走势可以用左右键逐点读", async () => {
    const user = userEvent.setup();
    render(calm(market()));
    expect(screen.getByRole("article", { name: "星砂城地铁会按时通车吗？" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "买入 是，62 美分" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("button", { name: "买入 否，38 美分" })).toBeInTheDocument();

    const chart = screen.getByRole("group", { name: "价格走势，左右键逐点读数" });
    chart.focus();
    await user.keyboard("{ArrowRight}");
    expect(within(chart).getByRole("status")).toHaveTextContent("11 月 20 日，50 美分");
    await user.keyboard("{ArrowRight}");
    expect(within(chart).getByRole("status")).toHaveTextContent("11 月 21 日，58 美分");

    await user.click(screen.getByRole("tab", { name: "1 天" }));
    expect(screen.getByRole("tab", { name: "1 天" })).toHaveAttribute("aria-selected", "true");
  });

  it("收藏可受控；金额无效时确认按钮写原因且不下单", async () => {
    const user = userEvent.setup();
    const onBookmarkChange = vi.fn();
    const onTrade = vi.fn();
    const { rerender } = render(calm(market({ bookmarked: false, onBookmarkChange, onTrade })));
    const mark = screen.getByRole("button", { name: "收藏" });
    expect(mark).toHaveAttribute("aria-pressed", "false");
    await user.click(mark);
    expect(onBookmarkChange).toHaveBeenCalledWith(true);
    expect(mark).toHaveAttribute("aria-pressed", "false");

    await user.click(screen.getByRole("button", { name: "买入 是，62 美分" }));
    const amount = screen.getByRole("textbox", { name: "金额" });
    await waitFor(() => expect(amount).toHaveFocus());
    expect(screen.getByRole("button", { name: "输入金额" })).toHaveAttribute("aria-disabled", "true");
    await user.click(screen.getByRole("button", { name: "输入金额" }));
    expect(onTrade).not.toHaveBeenCalled();

    await user.type(amount, "500");
    const short = screen.getByRole("button", { name: "余额不足" });
    expect(short).toHaveAttribute("aria-disabled", "true");
    await user.click(short);
    expect(onTrade).not.toHaveBeenCalled();

    rerender(calm(market({ bookmarked: true, onBookmarkChange, onTrade })));
    expect(screen.getByRole("button", { name: "收藏" })).toHaveAttribute("aria-pressed", "true");
  });

  it("买入按金额算收益，成交后收起并把焦点还给按钮；Esc 也能收起", async () => {
    const user = userEvent.setup();
    const onTrade = vi.fn().mockResolvedValue(undefined);
    render(calm(market({ onTrade })));
    const yes = screen.getByRole("button", { name: "买入 是，62 美分" });
    await user.click(yes);
    await user.click(screen.getByRole("button", { name: "+$10" }));
    expect(screen.getByRole("textbox", { name: /金额/ })).toHaveValue("10");
    await user.click(screen.getByRole("button", { name: "确认买入 是" }));
    expect(onTrade).toHaveBeenCalledWith(
      { side: "yes", mode: "buy", amount: 10 },
      expect.objectContaining({ price: 0.62 })
    );
    expect(await screen.findByText(/已买入 是/)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole("textbox", { name: /金额/ })).not.toBeInTheDocument();
      expect(yes).toHaveFocus();
    }, { timeout: 2500 });

    await user.click(yes);
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("textbox", { name: /金额/ })).not.toBeInTheDocument();
      expect(yes).toHaveFocus();
    });
  });

  it("卖出按份数，超过持有时写明原因", async () => {
    const user = userEvent.setup();
    render(calm(market()));
    await user.click(screen.getByRole("button", { name: "买入 是，62 美分" }));
    await user.click(screen.getByRole("tab", { name: "卖出 是" }));
    await user.type(screen.getByRole("textbox", { name: /份数/ }), "9");
    expect(screen.getByRole("button", { name: "持有份数不足" })).toBeInTheDocument();
  });
});

describe("WalletCard 钱包资产卡", () => {
  function wallet(props: Partial<React.ComponentProps<typeof WalletCard>> = {}) {
    return (
      <WalletCard
        accounts={ACCOUNTS}
        balance={48216.32}
        change={612.4}
        changePercent={1.29}
        assets={ASSETS}
        searchRecent={["月岩"]}
        unread={2}
        {...props}
      />
    );
  }

  it("余额可以隐藏，隐藏后资产金额也不读出", async () => {
    const user = userEvent.setup();
    render(calm(wallet()));
    expect(screen.getByRole("button", { name: /当前账户：日常账户/ })).toBeInTheDocument();
    expect(screen.getByText("总资产 ¥48,216.32")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "通知，有 2 条未读" })).toBeInTheDocument();
    expect(screen.getByRole("listitem", { name: /星砂币，持有 120\.5 XS，约 ¥3,210\.00，24 小时涨 2\.1%/ })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "隐藏余额" }));
    expect(screen.getByRole("button", { name: "显示余额" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("余额已隐藏");
    expect(screen.getByRole("listitem", { name: /星砂币，持有 120\.5 XS，金额已隐藏/ })).toBeInTheDocument();
  });

  it("账户菜单上下键选择，复制地址会播报，搜索直接筛选资产", async () => {
    const user = userEvent.setup();
    const onAccountChange = vi.fn();
    render(calm(wallet({ onAccountChange })));

    await user.click(screen.getByRole("button", { name: /切换账户/ }));
    const list = await screen.findByRole("listbox", { name: "切换账户" });
    await waitFor(() => expect(list).toHaveFocus());
    expect(within(list).getByRole("option", { name: /日常账户/ })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onAccountChange).toHaveBeenCalledWith("save");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: /当前账户：储蓄账户/ })).toHaveFocus();

    await user.click(screen.getByRole("button", { name: /切换账户/ }));
    await user.click(await screen.findByRole("button", { name: "复制储蓄账户的地址" }));
    expect(screen.getByRole("status")).toHaveTextContent("地址已复制");
    expect(onAccountChange).toHaveBeenCalledTimes(1);
    await user.keyboard("{Escape}");

    await user.click(screen.getByRole("button", { name: "搜索资产" }));
    const box = await screen.findByRole("searchbox", { name: "搜索资产" });
    await waitFor(() => expect(box).toHaveFocus());
    await user.click(screen.getByRole("button", { name: "月岩" }));
    await waitFor(() => expect(screen.queryByRole("searchbox")).not.toBeInTheDocument());
    await waitFor(() => expect(screen.queryByRole("listitem", { name: /星砂币/ })).not.toBeInTheDocument());
    expect(screen.getByRole("listitem", { name: /月岩币/ })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "搜索资产" }));
    await user.type(await screen.findByRole("searchbox", { name: "搜索资产" }), "没有这种");
    expect(screen.getByText("没有匹配的资产")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("searchbox")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: "搜索资产" })).toHaveFocus();
  });
});

describe("TokenSwap 资产兑换面板", () => {
  it("没填金额、超出余额、填了金额，主按钮文字跟着变", async () => {
    const user = userEvent.setup();
    const onSwap = vi.fn().mockResolvedValue(undefined);
    render(calm(swap({ onSwap })));
    const input = screen.getByRole("textbox", { name: "付出" });
    expect(screen.getByRole("button", { name: "输入金额" })).toHaveAttribute("aria-disabled", "true");

    input.focus();
    await user.keyboard("{ArrowUp}");
    expect(input).toHaveValue("1");
    expect(screen.getByRole("button", { name: "兑换" })).toHaveAttribute("aria-disabled", "false");

    await user.clear(input);
    await user.type(input, "20");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("button", { name: "XS 余额不足" })).toHaveAttribute("aria-disabled", "true");
    await user.click(screen.getByRole("button", { name: "XS 余额不足" }));
    expect(onSwap).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "最大" }));
    expect(input).toHaveValue("12.48");
    await user.click(screen.getByRole("button", { name: "兑换" }));
    expect(onSwap).toHaveBeenCalledWith(expect.objectContaining({ amountIn: 12.48, from: expect.objectContaining({ symbol: "XS" }) }));
    expect(await screen.findByRole("button", { name: "已提交" })).toBeInTheDocument();
  });

  it("对调两边，选中另一栏已有的资产时也对调；报价变化才播报", async () => {
    const user = userEvent.setup();
    const { rerender } = render(calm(swap()));
    await user.click(screen.getByRole("button", { name: "对调付出和收到" }));
    expect(screen.getByRole("button", { name: /付出的资产：YY/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /收到的资产：XS/ })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /付出的资产：YY/ }));
    const dialog = await screen.findByRole("dialog", { name: "选择付出的资产" });
    const search = within(dialog).getByRole("combobox", { name: "搜索资产" });
    await waitFor(() => expect(search).toHaveFocus());
    expect(within(dialog).getByRole("option", { name: /XS/ })).toHaveTextContent("已选");
    await user.click(within(dialog).getByRole("button", { name: "南海链" }));
    expect(within(dialog).getByRole("button", { name: "南海链" })).toHaveAttribute("aria-pressed", "true");
    await user.click(within(dialog).getByRole("option", { name: /风铃积分/ }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: /付出的资产：FL/ })).toHaveFocus();

    await user.click(screen.getByRole("button", { name: /≈/ }));
    expect(screen.getByText("手续费")).toBeInTheDocument();

    const next = TOKENS.map((token) => (token.id === "fl" ? { ...token, price: 4 } : token));
    rerender(calm(swap({ tokens: next })));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(/约等于/));
  });
});
