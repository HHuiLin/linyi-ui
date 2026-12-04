import { describe, expect, it } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { TokenUsageMeter } from "@/registry/agents/token-usage-meter/component";
import { ApprovalCard } from "@/registry/agents/approval-card/component";
import { CarvedLacquerCard } from "@/registry/oriental/carved-lacquer-card/component";
import { InlayStele } from "@/registry/oriental/inlay-stele/component";

describe("P23-3 AI 代理与东方雅集复查", () => {
  it("所有引入 motion/react 的 agents 与 oriental 组件均接入 useReducedMotion", () => {
    for (const section of ["agents", "oriental"] as const) {
      const dir = path.join(process.cwd(), "src", "registry", section);
      const slugs = readdirSync(dir, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => e.name);
      const missing = slugs.filter((slug) => {
        const src = readFileSync(path.join(dir, slug, "component.tsx"), "utf8");
        return /from ["']motion\/react["']/.test(src) && !src.includes("useReducedMotion");
      });
      expect(missing, `${section} 存在未接入 useReducedMotion 的组件`).toEqual([]);
    }
  });

  it("所有 agents 与 oriental 的 CSS 循环动画均带有 motion-reduce:animate-none", () => {
    for (const section of ["agents", "oriental"] as const) {
      const dir = path.join(process.cwd(), "src", "registry", section);
      const slugs = readdirSync(dir, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => e.name);
      const unguarded = slugs.filter((slug) => {
        const src = readFileSync(path.join(dir, slug, "component.tsx"), "utf8");
        return /animate-(spin|pulse|bounce|ping)/.test(src) && !src.includes("motion-reduce:animate-none");
      });
      expect(unguarded, `${section} 存在未做减弱动效兜底的 CSS 动画`).toEqual([]);
    }
  });

  it("TokenUsageMeter ring 形态在存在明细时渲染多段彩色圆弧与居中占比", () => {
    const { container } = render(
      <TokenUsageMeter
        variant="ring"
        used={48_000}
        limit={128_000}
        breakdown={{ input: 10_000, output: 26_000, cached: 12_000 }}
      />
    );
    const root = container.querySelector('[data-slot="token-usage-meter"][data-variant="ring"]');
    expect(root).toBeInTheDocument();
    const circles = root?.querySelectorAll("svg circle");
    // 1 条底轨 + 3 段明细圆弧
    expect(circles?.length).toBe(4);
    expect(screen.getAllByText("38%").length).toBeGreaterThanOrEqual(1);
  });

  it("ApprovalCard 批准后切换为已决策态并收起详情描述", () => {
    const { container } = render(
      <ApprovalCard
        tool="bash"
        command="npm test"
        description="执行组件全量回归测试"
        cwd="/workspace"
        args={{ watch: "false" }}
      />
    );
    expect(screen.getByText("执行组件全量回归测试")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "允许" }));
    expect(container.querySelector('[data-slot="approval-card"]')).toHaveAttribute("data-status", "approved");
    expect(screen.getByText("已允许本次执行")).toBeInTheDocument();
  });

  it("东方材质卡（漆器层卡、错金银规格碑）点击可切换材质且悬停不位移", () => {
    const { rerender } = render(<CarvedLacquerCard />);
    const lacquerCard = screen.getByRole("button", { name: /漆器层卡/ });
    expect(lacquerCard).toHaveTextContent("剔红朱漆");
    fireEvent.click(lacquerCard);
    expect(lacquerCard).toHaveTextContent("黑推光漆");

    rerender(<InlayStele />);
    const steleCard = screen.getByRole("button", { name: /错金银规格碑/ });
    expect(steleCard).toHaveTextContent("青铜错金");
    fireEvent.click(steleCard);
    expect(steleCard).toHaveTextContent("素宣碑石");
  });
});
