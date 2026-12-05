import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AIWorkspace } from "@/registry/blocks/ai-workspace/component";

describe("AI 对话工作台的消息滚动", () => {
  afterEach(() => vi.restoreAllMocks());

  it("挂载时只滚自己的消息列表，不调用 scrollIntoView 带动整页", () => {
    const spy = vi.spyOn(Element.prototype, "scrollIntoView");
    const { container } = render(<AIWorkspace />);
    expect(spy).not.toHaveBeenCalled();
    const list = container.querySelector<HTMLElement>("[data-slot='ai-workspace-messages']");
    expect(list).not.toBeNull();
  });
});
