import * as React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LineChart, type LineChartSeries } from "@/registry/motion/line-chart/component";
import { SankeyChart } from "@/registry/motion/sankey-chart/component";
import { TreemapChart, type TreemapNode } from "@/registry/motion/treemap-chart/component";
import { HeatCalendar } from "@/registry/motion/heat-calendar/component";
import { ReturnsCalendar, compound } from "@/registry/motion/returns-calendar/component";
import { BumpChart } from "@/registry/motion/bump-chart/component";
import { CompositionChart } from "@/registry/motion/composition-chart/component";
import { UptimeBar, type UptimeDay } from "@/registry/motion/uptime-bar/component";
import { CandlestickChart, type Candle } from "@/registry/motion/candlestick-chart/component";
import { OrderBook } from "@/registry/motion/order-book/component";
import { DepthHeatmap } from "@/registry/motion/depth-heatmap/component";
import { VolumeProfile, computeValueArea } from "@/registry/motion/volume-profile/component";
import { TargetFanChart } from "@/registry/motion/target-fan-chart/component";

vi.mock("@/lib/sound", () => ({ playSound: vi.fn() }));

afterEach(() => {
  vi.clearAllMocks();
});

/** 模拟手机竖向滑过：位移 60px，超过 TAP_SLOP 后抬手 */
function swipeVertically(el: Element) {
  fireEvent.pointerDown(el, { pointerId: 1, pointerType: "touch", clientX: 100, clientY: 100 });
  fireEvent.pointerMove(el, { pointerId: 1, pointerType: "touch", clientX: 102, clientY: 160 });
  fireEvent.pointerUp(el, { pointerId: 1, pointerType: "touch", clientX: 102, clientY: 160 });
  fireEvent.click(el, { detail: 1 });
}

const LINE_SERIES: LineChartSeries[] = [
  { key: "a", label: "营收", values: [10, 20, null, 40] },
  { key: "b", label: "成本", values: [5, 8, 9, 12] },
];

describe("LineChart 折线图", () => {
  it("方向键逐个类目读数，Home、End 到两端，Escape 收起", () => {
    const onActive = vi.fn();
    render(<LineChart title="经营" categories={["一", "二", "三", "四"]} series={LINE_SERIES} onActiveIndexChange={onActive} />);
    const slider = screen.getByRole("slider", { name: "经营折线图" });
    expect(slider).toHaveAttribute("aria-valuetext", "未选中类目");
    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(slider).toHaveAttribute("aria-valuetext", "四：营收 40，成本 12");
    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(slider).toHaveAttribute("aria-valuetext", "三：成本 9");
    fireEvent.keyDown(slider, { key: "Home" });
    expect(slider).toHaveAttribute("aria-valuenow", "0");
    fireEvent.keyDown(slider, { key: "Escape" });
    expect(slider).toHaveAttribute("aria-valuetext", "未选中类目");
    expect(onActive).toHaveBeenLastCalledWith(null);
  });

  it("图例切换显隐，最后一条线不能隐藏；数据表里空值写无数据", async () => {
    const user = userEvent.setup();
    const onHidden = vi.fn();
    render(<LineChart categories={["一", "二", "三", "四"]} series={LINE_SERIES} onHiddenKeysChange={onHidden} />);
    const a = screen.getByRole("button", { name: "营收" });
    const b = screen.getByRole("button", { name: "成本" });
    await user.click(a);
    expect(a).toHaveAttribute("aria-pressed", "false");
    expect(onHidden).toHaveBeenLastCalledWith(["a"]);
    await user.click(b);
    expect(b).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("table")).toHaveTextContent("无数据");
  });

  it("加载中标记 aria-busy，手机竖向滑过不弹读数", () => {
    const { rerender } = render(<LineChart categories={["一", "二"]} series={LINE_SERIES} loading />);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toHaveTextContent("正在加载数据");
    rerender(<LineChart categories={["一", "二"]} series={LINE_SERIES} />);
    const slider = screen.getByRole("slider");
    swipeVertically(slider);
    expect(slider).toHaveAttribute("aria-valuetext", "未选中类目");
  });
});

describe("SankeyChart 桑基流向图", () => {
  const nodes = [
    { id: "a", label: "搜索" },
    { id: "b", label: "社交" },
    { id: "c", label: "注册" },
    { id: "d", label: "付费" },
  ];
  const links = [
    { source: "a", target: "c", value: 30 },
    { source: "b", target: "c", value: 20 },
    { source: "c", target: "d", value: 25 },
    { source: "c", target: "c", value: 5 },
    { source: "a", target: "d", value: -3 },
  ];

  it("剔除自环与非正值，节点只占一个 Tab 停靠点", () => {
    render(<SankeyChart nodes={nodes} links={links} />);
    const rows = within(screen.getByRole("table")).getAllByRole("row");
    expect(rows).toHaveLength(1 + 3);
    const buttons = screen.getAllByRole("button");
    expect(buttons.filter((b) => b.tabIndex === 0)).toHaveLength(1);
    expect(screen.getByRole("button", { name: /注册，合计 50，流入 50，流出 25/ })).toBeInTheDocument();
  });

  it("上下键在列内移动，左右键跳列，聚焦即高亮，Escape 取消", () => {
    const onActive = vi.fn();
    render(<SankeyChart nodes={nodes} links={links} onActiveIdChange={onActive} />);
    const search = screen.getByRole("button", { name: /^搜索/ });
    act(() => search.focus());
    expect(onActive).toHaveBeenLastCalledWith("a");
    fireEvent.keyDown(search, { key: "ArrowDown" });
    expect(screen.getByRole("button", { name: /^社交/ })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: /^注册/ })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(onActive).toHaveBeenLastCalledWith(null);
  });
});

describe("TreemapChart 矩形树图", () => {
  const data: TreemapNode[] = [
    { id: "g", label: "计算", children: [{ id: "x", label: "云主机", value: 60 }, { id: "y", label: "容器", value: 40 }] },
    { id: "z", label: "监控", value: 100 },
  ];

  it("点击分组下钻并播报，Escape 返回上一层", async () => {
    const user = userEvent.setup();
    const onPath = vi.fn();
    render(<TreemapChart data={data} onPathChange={onPath} />);
    await user.click(screen.getByRole("button", { name: /^计算，100，占 50.0%，回车下钻/ }));
    expect(onPath).toHaveBeenLastCalledWith(["g"]);
    expect(screen.getByRole("status")).toHaveTextContent("已进入计算，共 2 项");
    const leaf = screen.getByRole("button", { name: /计算 \/ 云主机，60，占 60.0%/ });
    fireEvent.keyDown(leaf, { key: "Escape" });
    expect(onPath).toHaveBeenLastCalledWith([]);
    expect(screen.getByRole("status")).toHaveTextContent("已返回全部");
  });

  it("手机竖向滑过不下钻", () => {
    const onPath = vi.fn();
    render(<TreemapChart data={data} onPathChange={onPath} />);
    swipeVertically(screen.getByRole("button", { name: /^计算/ }));
    expect(onPath).not.toHaveBeenCalled();
  });
});

describe("HeatCalendar 热力日历", () => {
  const records = [
    { date: "2026-11-30", count: 3 },
    { date: "2026-12-01", count: 5 },
    { date: "2026-12-02", count: 2 },
  ];

  it("两次点击选出区间并播报合计，Escape 清除", async () => {
    const user = userEvent.setup();
    const onSel = vi.fn();
    render(<HeatCalendar records={records} endDate="2026-12-02" weeks={2} onSelectionChange={onSel} />);
    const grid = screen.getByRole("grid");
    expect(within(grid).getAllByRole("button").filter((b) => b.tabIndex === 0)).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "11 月 30 日 星期一，3 次" }));
    await user.click(screen.getByRole("button", { name: "12 月 2 日 星期三，2 次" }));
    expect(onSel).toHaveBeenLastCalledWith({ start: "2026-11-30", end: "2026-12-02" });
    expect(screen.getByRole("status")).toHaveTextContent("合计 10 次");
    fireEvent.keyDown(screen.getByRole("button", { name: "12 月 2 日 星期三，2 次" }), { key: "Escape" });
    expect(onSel).toHaveBeenLastCalledWith(null);
  });

  it("方向键在格子间移动焦点", () => {
    render(<HeatCalendar records={records} endDate="2026-12-02" weeks={2} />);
    const tue = screen.getByRole("button", { name: "12 月 1 日 星期二，5 次" });
    act(() => tue.focus());
    fireEvent.keyDown(tue, { key: "ArrowUp" });
    expect(screen.getByRole("button", { name: "11 月 30 日 星期一，3 次" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowLeft" });
    expect(screen.getByRole("button", { name: "11 月 23 日 星期一，0 次" })).toHaveFocus();
  });
});

describe("ReturnsCalendar 月度收益日历", () => {
  const data = [
    { year: 2024, months: [1, -2, 3, 0, 0, 0, 0, 0, 0, 0, 0, 2] },
    { year: 2025, months: [2, 1, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  ];

  it("复利连乘", () => {
    expect(compound([10, 10])).toBeCloseTo(21, 6);
    expect(compound([null, -50, 100])).toBeCloseTo(0, 6);
  });

  it("跨年选区间按复利播报，读屏不靠颜色区分涨跌", async () => {
    const user = userEvent.setup();
    render(<ReturnsCalendar data={data} />);
    expect(screen.getByRole("button", { name: "2024 年 2 月，下跌 2.0%" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "2024 年 12 月，上涨 2.0%" }));
    await user.click(screen.getByRole("button", { name: "2025 年 1 月，上涨 2.0%" }));
    expect(screen.getByRole("status")).toHaveTextContent(`复利上涨 ${compound([2, 2]).toFixed(1)}%`);
  });

  it("点年份选整年", async () => {
    const user = userEvent.setup();
    const onSel = vi.fn();
    render(<ReturnsCalendar data={data} onSelectionChange={onSel} />);
    await user.click(screen.getByRole("button", { name: "选中 2025 年全年" }));
    expect(onSel).toHaveBeenLastCalledWith({ start: { row: 1, month: 0 }, end: { row: 1, month: 11 } });
    expect(screen.getByRole("status")).toHaveTextContent("2025 年全年");
  });
});

describe("BumpChart 排名变化图", () => {
  const series = [
    { key: "a", label: "甲", ranks: [2, 1] },
    { key: "b", label: "乙", ranks: [1, 2] },
  ];

  it("方向键逐期读出名次和升降", () => {
    render(<BumpChart periods={["上周", "本周"]} series={series} />);
    const slider = screen.getByRole("slider");
    fireEvent.keyDown(slider, { key: "End" });
    expect(slider).toHaveAttribute("aria-valuetext", "本周：甲 第 1，上升 1 名；乙 第 2，下降 1 名");
  });

  it("图例钉住与 Escape 清除", async () => {
    const user = userEvent.setup();
    const onKey = vi.fn();
    render(<BumpChart periods={["上周", "本周"]} series={series} onActiveKeyChange={onKey} />);
    const legend = screen.getByRole("button", { name: "甲" });
    await user.click(legend);
    expect(legend).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(screen.getByRole("slider"), { key: "Escape" });
    expect(onKey).toHaveBeenLastCalledWith(null);
    expect(legend).toHaveAttribute("aria-pressed", "false");
  });
});

describe("CompositionChart 构成占比图", () => {
  const series = [
    { key: "a", label: "搜索", values: [30, 0, 60] },
    { key: "b", label: "社交", values: [10, 0, 40] },
  ];

  it("默认最后一期，读数按占比排序；合计为零的期显示缺口", () => {
    const onPeriod = vi.fn();
    render(<CompositionChart periods={["一", "二", "三"]} series={series} onPeriodChange={onPeriod} />);
    const slider = screen.getByRole("slider");
    expect(slider).toHaveAttribute("aria-valuetext", "三：搜索 60.0%，社交 40.0%");
    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(onPeriod).toHaveBeenLastCalledWith(1);
    expect(screen.getByText("这一期没有数据")).toBeInTheDocument();
  });

  it("切换视图", async () => {
    const user = userEvent.setup();
    const onView = vi.fn();
    render(<CompositionChart periods={["一"]} series={series} onViewChange={onView} />);
    await user.click(screen.getByRole("button", { name: "面积" }));
    expect(onView).toHaveBeenLastCalledWith("area");
    expect(screen.getByRole("button", { name: "面积" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("UptimeBar 可用率条", () => {
  const days: UptimeDay[] = Array.from({ length: 100 }, (_, i) => ({
    id: `d${i}`,
    label: `第 ${i + 1} 天`,
    status: i === 99 ? "outage" : "operational",
    note: i === 99 ? "主库切换" : undefined,
  }));

  it("按宽度只留最近若干天并自动算可用率", () => {
    render(<UptimeBar title="接口" data={days} />);
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    // 默认宽度 480，竖条最窄 6、间距 2，最多 60 天
    expect(items).toHaveLength(60);
    expect(screen.getByText("98.33%")).toBeInTheDocument();
  });

  it("方向键读出日期、状态和说明，竖向滑过不弹读数", () => {
    render(<UptimeBar title="接口" data={days} />);
    const slider = screen.getByRole("slider", { name: "接口每日状态" });
    swipeVertically(slider);
    expect(slider).toHaveAttribute("aria-valuetext", "未选中");
    fireEvent.keyDown(slider, { key: "End" });
    expect(slider).toHaveAttribute("aria-valuetext", "第 100 天，故障，主库切换");
  });
});

describe("CandlestickChart K 线图", () => {
  const make = (id: string, close: number): Candle => ({ id, label: id, open: 10, high: 12, low: 9, close, volume: 1000 });

  it("默认读最新一根，十字线按 id 锚定，追加新一根后不跳", () => {
    const candles = [make("a", 11), make("b", 9.5), make("c", 11.5)];
    const { rerender } = render(<CandlestickChart candles={candles} />);
    const slider = screen.getByRole("slider");
    expect(slider).toHaveAttribute("aria-valuetext", "c，开 10.00，高 12.00，低 9.00，收 11.50，量 1000");
    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(slider).toHaveAttribute("aria-valuetext", expect.stringMatching(/^b，/));
    rerender(<CandlestickChart candles={[...candles.slice(1), make("d", 12)]} />);
    expect(slider).toHaveAttribute("aria-valuetext", expect.stringMatching(/^b，/));
    fireEvent.keyDown(slider, { key: "Escape" });
    expect(slider).toHaveAttribute("aria-valuetext", expect.stringMatching(/^d，/));
  });

  it("首次渲染时实体和成交量柱就带着高度，不从 0 起算，避免第一帧算出负高度", () => {
    const { container } = render(<CandlestickChart candles={[make("a", 11), make("b", 9.5), make("c", 11.5)]} />);
    const rects = [...container.querySelectorAll("rect")].filter((r) => r.getAttribute("fill") !== "transparent");
    expect(rects.length).toBeGreaterThanOrEqual(6);
    for (const rect of rects) {
      expect(rect.hasAttribute("height")).toBe(true);
      expect(Number.parseFloat(rect.getAttribute("height")!)).toBeGreaterThan(0);
    }
  });
});

describe("OrderBook 买卖盘", () => {
  const bids = [
    { price: 9.98, size: 3 },
    { price: 9.99, size: 2 },
  ];
  const asks = [
    { price: 10.02, size: 4 },
    { price: 10.01, size: 1 },
  ];

  it("卖上买下，中间价与价差正确，聚焦一档播报累计和均价", () => {
    render(<OrderBook bids={bids} asks={asks} />);
    const askList = screen.getByRole("list", { name: "卖盘" });
    const askButtons = within(askList).getAllByRole("button");
    // 卖盘最优价在最下面
    expect(askButtons[askButtons.length - 1]).toHaveAccessibleName("卖 10.01，数量 1，累计 1");
    expect(screen.getByText("10.00")).toBeInTheDocument();
    const deepBid = screen.getByRole("button", { name: "买 9.98，数量 3，累计 5" });
    act(() => deepBid.focus());
    expect(screen.getByRole("status")).toHaveTextContent("卖出至 9.98，累计 5，均价 9.98");
  });

  it("点击档位回调，竖向滑过不触发", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<OrderBook bids={bids} asks={asks} onLevelSelect={onSelect} />);
    const btn = screen.getByRole("button", { name: /^买 9.99/ });
    swipeVertically(btn);
    expect(onSelect).not.toHaveBeenCalled();
    await user.click(btn);
    expect(onSelect).toHaveBeenCalledWith("bid", { price: 9.99, size: 2 });
  });
});

describe("DepthHeatmap 深度热力图", () => {
  it("只有一个 Tab 停靠点，方向键移动并读出时间、价位和挂单", () => {
    render(
      <DepthHeatmap
        times={["10:00", "10:01"]}
        prices={[10.02, 10.0]}
        values={[
          [100, 2000],
          [300, 0],
        ]}
        trail={[10.0, 10.02]}
      />
    );
    const grid = screen.getByRole("grid");
    const buttons = within(grid).getAllByRole("button");
    expect(buttons).toHaveLength(4);
    expect(buttons.filter((b) => b.tabIndex === 0)).toHaveLength(1);
    const cell = screen.getByRole("button", { name: "10:01，价位 10.02，挂单 300" });
    act(() => cell.focus());
    fireEvent.keyDown(cell, { key: "ArrowDown" });
    expect(screen.getByRole("button", { name: "10:01，价位 10.00，挂单 0" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Home" });
    expect(screen.getByRole("button", { name: "10:00，价位 10.00，挂单 2.0 千" })).toHaveFocus();
  });
});

describe("VolumeProfile 成交量分布", () => {
  it("价值区间从最大成交档向量大的一侧扩展", () => {
    expect(computeValueArea([1, 2, 10, 6, 1], 0.7)).toEqual({ poc: 2, from: 2, to: 3 });
    expect(computeValueArea([], 0.7)).toEqual({ poc: -1, from: -1, to: -1 });
  });

  it("上下键逐档读数并标注区间内外", () => {
    const bins = [
      { id: "a", low: 10, high: 11, volume: 1 },
      { id: "b", low: 11, high: 12, volume: 10 },
      { id: "c", low: 12, high: 13, volume: 6 },
    ];
    render(<VolumeProfile bins={bins} />);
    const slider = screen.getByRole("slider");
    expect(slider).toHaveAttribute("aria-orientation", "vertical");
    expect(slider).toHaveAttribute("aria-valuetext", "11.00 至 12.00，成交 10，最大成交价位");
    fireEvent.keyDown(slider, { key: "ArrowDown" });
    fireEvent.keyDown(slider, { key: "ArrowDown" });
    expect(slider).toHaveAttribute("aria-valuetext", "10.00 至 11.00，成交 1，价值区间外");
  });
});

describe("TargetFanChart 目标价扇形图", () => {
  const history = [
    { date: "1 日", price: 10 },
    { date: "2 日", price: 11 },
  ];
  const targets = [
    { key: "high" as const, price: 15, analysts: 3 },
    { key: "mean" as const, price: 12 },
    { key: "low" as const, price: 9 },
  ];

  it("目标价签可选中，名称写明涨跌和分析师人数", async () => {
    const user = userEvent.setup();
    const onSel = vi.fn();
    render(<TargetFanChart history={history} targets={targets} onSelectedChange={onSel} />);
    const high = screen.getByRole("button", { name: "最高目标 15.00，较当前上涨 36.4%，3 位分析师" });
    await user.click(high);
    expect(high).toHaveAttribute("aria-pressed", "true");
    expect(onSel).toHaveBeenLastCalledWith("high");
    const slider = screen.getByRole("slider");
    fireEvent.keyDown(slider, { key: "Home" });
    expect(slider).toHaveAttribute("aria-valuetext", "1 日，10.00");
  });

  it("缺目标时显示空状态，不抛错", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<TargetFanChart history={history} targets={targets.slice(0, 2)} />);
    expect(screen.getByText("缺少历史价格或目标价，暂时无法绘制。")).toBeInTheDocument();
    warn.mockRestore();
  });
});

describe("阶段 20 图表在减弱动效下", () => {
  const demos = [
    ["line-chart", "LineChartDemo"],
    ["sankey-chart", "SankeyChartDemo"],
    ["treemap-chart", "TreemapChartDemo"],
    ["heat-calendar", "HeatCalendarDemo"],
    ["returns-calendar", "ReturnsCalendarDemo"],
    ["bump-chart", "BumpChartDemo"],
    ["composition-chart", "CompositionChartDemo"],
    ["uptime-bar", "UptimeBarDemo"],
    ["candlestick-chart", "CandlestickChartDemo"],
    ["order-book", "OrderBookDemo"],
    ["depth-heatmap", "DepthHeatmapDemo"],
    ["volume-profile", "VolumeProfileDemo"],
    ["target-fan-chart", "TargetFanChartDemo"],
  ] as const;

  for (const [slug, name] of demos) {
    it(`${slug} 直接到位渲染，不报错`, async () => {
      const { MotionConfig } = await import("motion/react");
      const mod = (await import(`@/registry/motion/${slug}/demo.tsx`)) as Record<string, React.ComponentType>;
      const Demo = mod[name];
      let container!: HTMLElement;
      await act(async () => {
        ({ container } = render(
          <MotionConfig reducedMotion="always">
            <Demo />
          </MotionConfig>
        ));
      });
      expect(container.firstChild).not.toBeNull();
      // 减弱动效时不保留无限循环的呼吸环
      if (slug === "target-fan-chart") expect(container.querySelectorAll("circle").length).toBe(1);
    });
  }
});
