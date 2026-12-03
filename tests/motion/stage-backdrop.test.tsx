import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { CylinderCarousel, type CylinderCarouselItem } from "@/registry/motion/cylinder-carousel/component";
import { ShaderBackground } from "@/registry/motion/shader-background/component";
import { WaveReveal, type WaveRevealDetail } from "@/registry/motion/wave-reveal/component";

const WARES: CylinderCarouselItem[] = ["甲器", "乙器", "丙器", "丁器", "戊器"].map((label) => ({
  id: label,
  label,
  content: <span>{label}</span>,
}));

describe("CylinderCarousel 圆柱轮播", () => {
  it("方向键转一张、Home 与 End 到首尾，回调序号并播报", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    render(<CylinderCarousel items={WARES} autoPlay={false} onIndexChange={onIndexChange} />);
    const region = screen.getByRole("region", { name: "圆柱轮播" });
    region.focus();
    // 序号跟着旋转运动值走，转过半张才更新
    await user.keyboard("{ArrowRight}");
    await waitFor(() => expect(onIndexChange).toHaveBeenLastCalledWith(1));
    await user.keyboard("{End}");
    await waitFor(() => expect(onIndexChange).toHaveBeenLastCalledWith(4));
    await user.keyboard("{Home}");
    await waitFor(() => expect(onIndexChange).toHaveBeenLastCalledWith(0));
    await user.keyboard("{ArrowLeft}");
    await waitFor(() => expect(onIndexChange).toHaveBeenLastCalledWith(4));
    expect(screen.getByText("第 5 张，共 5 张：戊器")).toHaveAttribute("aria-live", "polite");
  });

  it("只有正前方一张可操作，其余对读屏隐藏", () => {
    render(<CylinderCarousel items={WARES} autoPlay={false} defaultIndex={2} />);
    const front = screen.getByRole("group", { name: "3 / 5：丙器" });
    expect(front).not.toHaveAttribute("aria-hidden");
    expect(screen.queryByRole("group", { name: "1 / 5：甲器" })).toBeNull();
  });
});

describe("ShaderBackground 墨韵流动背景", () => {
  it("拿不到 WebGL 时换成 CSS 渐变，前景内容照常渲染", async () => {
    const { container } = render(
      <ShaderBackground>
        <p>墨分五色</p>
      </ShaderBackground>
    );
    expect(screen.getByText("墨分五色")).toBeInTheDocument();
    await waitFor(() => expect(container.querySelector("canvas")).toBeNull());
    const layer = container.querySelector('[aria-hidden="true"]') as HTMLElement;
    expect(layer.style.background).toContain("radial-gradient");
  });
});

function Flow({ onRevealComplete }: { onRevealComplete?: (detail: WaveRevealDetail) => void }) {
  const [sent, setSent] = React.useState(false);
  return (
    <WaveReveal
      revealed={sent}
      duration={200}
      announcement="邀请已发出"
      onRevealComplete={onRevealComplete}
      next={
        <button type="button" onClick={() => setSent(false)}>
          再邀请一位
        </button>
      }
    >
      <button type="button" onClick={() => setSent(true)}>
        发送邀请
      </button>
    </WaveReveal>
  );
}

describe("WaveReveal 波纹换屏", () => {
  it("初始只有当前屏可操作，下一屏 inert 且对读屏隐藏", () => {
    render(<Flow />);
    expect(screen.getByRole("button", { name: "发送邀请" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "再邀请一位" })).toBeNull();
    const nextLayer = screen.getByText("再邀请一位").parentElement as HTMLElement;
    expect(nextLayer.inert).toBe(true);
  });

  it("换屏后焦点移到新屏，完成时播报并回调方向；收回时焦点回到旧屏", async () => {
    const user = userEvent.setup();
    const onRevealComplete = vi.fn();
    render(<Flow onRevealComplete={onRevealComplete} />);
    const send = screen.getByRole("button", { name: "发送邀请" });
    send.focus();
    await user.keyboard("{Enter}");
    const again = screen.getByRole("button", { name: "再邀请一位" });
    expect(again).toHaveFocus();
    expect(send.parentElement?.inert).toBe(true);

    await waitFor(() => expect(onRevealComplete).toHaveBeenLastCalledWith({ revealed: true, interrupted: false }));
    expect(screen.getByRole("status")).toHaveTextContent("邀请已发出");

    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "发送邀请" })).toHaveFocus();
    await waitFor(() => expect(onRevealComplete).toHaveBeenLastCalledWith({ revealed: false, interrupted: false }));
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("半路反向时从当前进度掉头，完成回调标记被打断并带最终方向", async () => {
    const onRevealComplete = vi.fn();
    const { rerender } = render(
      <WaveReveal revealed={false} duration={400} onRevealComplete={onRevealComplete} next={<p>新屏</p>}>
        <p>旧屏</p>
      </WaveReveal>
    );
    rerender(
      <WaveReveal revealed duration={400} onRevealComplete={onRevealComplete} next={<p>新屏</p>}>
        <p>旧屏</p>
      </WaveReveal>
    );
    await act(() => new Promise((resolve) => setTimeout(resolve, 80)));
    rerender(
      <WaveReveal revealed={false} duration={400} onRevealComplete={onRevealComplete} next={<p>新屏</p>}>
        <p>旧屏</p>
      </WaveReveal>
    );
    await waitFor(() => expect(onRevealComplete).toHaveBeenCalledWith({ revealed: false, interrupted: true }), { timeout: 2000 });
    expect(onRevealComplete).toHaveBeenCalledTimes(1);
  });
});
