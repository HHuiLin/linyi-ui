import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { publishableRules, readDesignChapters } from "../../scripts/agent-manifests";

// 参照来源不写在明处：随源码交付的文件、站点代码和对外规范里都不出现参照的站名和源码路径
const SOURCE_NAMES = /beui|ui\.shadcn\.com|shadcn-ui\/ui|apps\/v4/i;

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return filesUnder(full);
    return /\.(ts|tsx|css|mjs)$/.test(name) ? [full] : [];
  });
}

describe("参照来源不写在明处", () => {
  it("带「内部」标记的段落不进对外规范", () => {
    const md = "前\n\n<!-- 内部 -->\n\n只给自己看\n\n<!-- /内部 -->\n\n后";
    expect(publishableRules(md)).not.toContain("只给自己看");
    expect(publishableRules(md)).toContain("前");
    expect(publishableRules(md)).toContain("后");
  });

  it("对外规范里没有参照来源", async () => {
    const published = await readDesignChapters(process.cwd());
    expect(published.match(SOURCE_NAMES)?.[0]).toBeUndefined();
  });

  it("组件源码、站点代码和工具函数里没有参照来源", () => {
    const hits = ["src/registry", "src/components", "src/app", "src/lib", "src/data"]
      .flatMap((dir) => filesUnder(dir))
      .filter((file) => SOURCE_NAMES.test(readFileSync(file, "utf8")));
    expect(hits).toEqual([]);
  });
});
