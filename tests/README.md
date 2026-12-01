# 测试与校验说明

| 命令 | 内容 |
| --- | --- |
| `npm test` | 运行全部用例：演示冒烟、无障碍、基础原语与动效交互、东方原子件、代理与区块、MCP 服务 |
| `npm run test:a11y` | 仅运行无障碍校验（`axe-core`，严重与致命级违规必须为 0） |
| `npm run registry:verify` | 源码清单完整性校验，`npm run build` 会在生成清单前自动执行 |
| `npm run writing:check` | 写作词表自检与全仓库扫描（词表在 `scripts/writing-rules.mjs`），`npm run build` 最先执行，`npm test` 中的 `registry/writing.test.ts` 同样检查 |
| `npm run mcp:smoke` | 以 stdio 方式真实启动 MCP 服务并调用 4 个工具 |

## 目录

- `setup.ts`：jsdom 补丁（`ResizeObserver`、`IntersectionObserver` 立即进入视口、`matchMedia`、指针捕获、画布返回 `null`）。
- `support/demos.ts`：自动收集 `src/registry/*/*/demo.tsx`，新增组件无需手动登记。
- `support/axe.ts`：无障碍校验工具。jsdom 没有真实布局与配色，颜色对比度与页面地标规则在此跳过，对比度由浏览器抽检覆盖。
- `registry/`：全部演示渲染冒烟；`a11y/`：全部演示无障碍校验；`ui/`：44 个基础原语交互；`motion/`：阶段 12 新增的文字、滚动、光效与交互动效；`oriental/`：东方雅集原子件；`agents-blocks/`：核心代理与业务区块，`marketing.test.tsx` 覆盖营销区块，`saas.test.tsx` 覆盖 SaaS 控制台区块，`studio.test.tsx` 覆盖 AI 工作台与东方展陈区块；`pages/`：6 套完整单页的数据与交互；`templates/`：整站模板的数据与 `T.05` 至 `T.08` 交互；`mcp/`：MCP 工具调用。

## 新增组件时

1. 按 `ROADMAP.md` 流程补齐 `meta.ts`、`component.tsx`、`demo.tsx` 并注册预览后，演示冒烟与无障碍用例会自动覆盖新组件。
2. 交互组件在对应分组文件中追加用例，至少覆盖：渲染与可访问名称、键盘操作、受控与非受控两种模式、禁用或错误态。可参考以下模板：

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MyWidget } from "@/registry/ui/my-widget/component";

describe("MyWidget 组件名", () => {
  it("非受控：点击与键盘切换", async () => {
    const user = userEvent.setup();
    render(<MyWidget aria-label="示例" />);
    const el = screen.getByRole("button", { name: "示例" });
    await user.click(el);
    await user.keyboard("{Enter}");
    expect(el).toHaveAttribute("aria-pressed", "false");
  });

  it("受控：只回调、不自行改变状态", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<MyWidget aria-label="示例" pressed={false} onPressedChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "示例" }));
    expect(onChange).toHaveBeenCalledWith(true, expect.anything());
  });
});
```

3. `npm run registry:verify` 会检查三件套、编号前缀与唯一性、注册名与中文名唯一、演示导出、预览注册、依赖声明与裸色值。确需写死色值（如画布绘制、默认色板数据）时，用 `// verify-registry: allow-hex（原因）` 或 `allow-hex-start` / `allow-hex-end` 区块标注；`scripts/hex-baseline.json` 记录东方器物存量材质常量，只允许减少。
