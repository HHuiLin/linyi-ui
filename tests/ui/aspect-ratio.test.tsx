import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AspectRatio, AspectRatioImage } from "@/registry/ui/aspect-ratio/component";

describe("AspectRatio 比例容器", () => {
  it("写上宽高比，可用 render 换外层标签", () => {
    render(
      <AspectRatio ratio={4 / 3} render={<section aria-label="封面" />}>
        <span>内容</span>
      </AspectRatio>
    );
    const box = screen.getByRole("region", { name: "封面" });
    expect(box.style.aspectRatio).toMatch(/^1\.333/);
    expect(box).toHaveTextContent("内容");
  });

  it("比例非法时按 1:1 显示并提示，不抛错", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { container } = render(<AspectRatio ratio={0} />);
    expect((container.firstChild as HTMLElement).style.aspectRatio).toMatch(/^1( \/ 1)?$/);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("图片加载失败时显示占位和说明", () => {
    render(
      <AspectRatio ratio={1} animated>
        <AspectRatioImage src="/missing.png" alt="远山" />
      </AspectRatio>
    );
    fireEvent.error(screen.getByRole("img", { name: "远山" }));
    expect(screen.getByRole("img", { name: "远山" })).toHaveTextContent("图片没有加载出来");
  });
});
