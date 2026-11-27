import path from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error 纯 ESM JavaScript 脚本，无类型声明
import { selfCheck, wordHits } from "../../scripts/writing-rules.mjs";
// @ts-expect-error 纯 ESM JavaScript 脚本，无类型声明
import { checkFiles, checkText, listFiles } from "../../scripts/check-writing.mjs";

const root = path.resolve(__dirname, "../..");

describe("写作词表", () => {
  it("每条规则的反例命中、正例不命中", () => {
    expect(selfCheck()).toEqual([]);
  });

  it("技术术语与促销用语范围", () => {
    expect(wordHits("支持拖拽排序与分面筛选", { scope: "copy" })).toEqual([]);
    expect(wordHits("立即获取", { scope: "copy" })).toHaveLength(1);
    expect(wordHits("计时器立即触发", { scope: "docs" })).toEqual([]);
  });

  it("Markdown 反引号内的列举与 allow 标记不检查", () => {
    expect(checkText("禁止使用 `喂`、`啃`。", "a.md")).toEqual([]); // writing: allow（反例）
    expect(checkText("把结果喂给模型", "a.md")).toHaveLength(1); // writing: allow（反例）
    expect(checkText('const s = "立即获取"; // writing: allow（测试）', "src/a.tsx")).toEqual([]);
  });

  it("仓库内界面文字、文档与注释零命中", async () => {
    const files: string[] = await listFiles(root);
    expect(files.length).toBeGreaterThan(100);
    const problems = await checkFiles(files, root);
    expect(problems.map((p: { file: string; line: number; word: string }) => `${p.file}:${p.line} ${p.word}`)).toEqual([]);
  });
});
