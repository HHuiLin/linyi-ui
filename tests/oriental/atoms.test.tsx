import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ScrollRoller } from "@/registry/oriental/scroll-roller/component";
import { XuanDivider } from "@/registry/oriental/xuan-divider/component";
import { VerticalColophon } from "@/registry/oriental/vertical-colophon/component";
import { GongbiFrame } from "@/registry/oriental/gongbi-frame/component";

describe("ScrollRoller 卷轴展开容器", () => {
  it("进入视口自动展开；按钮切换，受控时只回调", async () => {
    const user = userEvent.setup();
    render(<ScrollRoller label="手卷">画心</ScrollRoller>);
    const toggle = screen.getByRole("button", { name: "收起手卷" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await user.click(toggle);
    expect(screen.getByRole("button", { name: "展开手卷" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("region", { name: "手卷", hidden: true })).toHaveAttribute("inert");

    const onOpenChange = vi.fn();
    render(<ScrollRoller label="长卷" open={false} onOpenChange={onOpenChange}>内容</ScrollRoller>);
    await user.click(screen.getByRole("button", { name: "展开长卷" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "展开长卷" })).toBeInTheDocument();
  });
});

describe("XuanDivider 宣纸印款分割线", () => {
  it("印文作为分隔线名称，白文与朱文切换样式", () => {
    const { rerender } = render(<XuanDivider seal="汝窑" sealType="bai" />);
    const sep = screen.getByRole("separator", { name: "汝窑" });
    expect(sep).toHaveAttribute("aria-orientation", "horizontal");
    rerender(<XuanDivider label="卷二" line="dashed" />);
    expect(screen.getByRole("separator", { name: "卷二" })).toHaveTextContent("卷二");
  });
});

describe("VerticalColophon 竖排题跋卡", () => {
  it("手动切换阅读方向，受控时回调", async () => {
    const user = userEvent.setup();
    const onDirectionChange = vi.fn();
    render(
      <VerticalColophon title="题汝窑洗" defaultDirection="vertical" signature="丙午冬月" onDirectionChange={onDirectionChange}>
        <p>雨过天青云破处</p>
      </VerticalColophon>
    );
    const toggle = screen.getByRole("button", { name: "改为横排阅读" });
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    await user.click(toggle);
    expect(onDirectionChange).toHaveBeenCalledWith("horizontal");
    expect(screen.getByRole("button", { name: "改为竖排阅读" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("heading", { name: "题汝窑洗" })).toBeInTheDocument();
    expect(screen.getByText("丙午冬月")).toBeInTheDocument();
  });
});

describe("GongbiFrame 绢本装裱画框", () => {
  it("按形制设置比例，画题作为 figure 名称", () => {
    const { rerender } = render(
      <GongbiFrame title="墨荷" caption="仿宋人笔意">
        <div>画心</div>
      </GongbiFrame>
    );
    const fig = screen.getByRole("figure", { name: "墨荷" });
    expect(fig.style.aspectRatio).toMatch(/^0.82/);
    expect(screen.getByText("仿宋人笔意").tagName).toBe("FIGCAPTION");
    rerender(
      <GongbiFrame format="hanging" title="墨荷">
        <div>画心</div>
      </GongbiFrame>
    );
    expect(screen.getByRole("figure", { name: "墨荷" }).style.aspectRatio).toMatch(/^0.42/);
  });
});
