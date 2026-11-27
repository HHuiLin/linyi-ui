import axe from "axe-core";

export interface A11yViolation {
  id: string;
  impact: string | null | undefined;
  help: string;
  targets: string[];
}

/**
 * 对渲染结果运行 axe-core，返回严重（serious）与致命（critical）级违规。
 * jsdom 无布局与真实配色，颜色对比度改由 P1-3 的对比度脚本与浏览器抽检覆盖；
 * 组件片段不包含页面地标，地标类规则同样跳过。
 */
export async function findSevereViolations(node: Element): Promise<A11yViolation[]> {
  const results = await axe.run(node, {
    rules: {
      "color-contrast": { enabled: false },
      region: { enabled: false },
      "landmark-one-main": { enabled: false },
      "page-has-heading-one": { enabled: false },
    },
    resultTypes: ["violations"],
  });
  return results.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      targets: v.nodes.map((n) => n.target.join(" ")),
    }));
}

export function formatViolations(violations: A11yViolation[]): string {
  return violations
    .map((v) => `[${v.impact}] ${v.id}：${v.help}\n    ${v.targets.slice(0, 4).join("\n    ")}`)
    .join("\n");
}
