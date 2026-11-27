/**
 * 写作检查：按 scripts/writing-rules.mjs 的词表扫描界面文字、组件源码、注释与文档。
 *
 *   node scripts/check-writing.mjs            扫描整个仓库（npm run writing:check，构建前自动执行）
 *   node scripts/check-writing.mjs a.md b.tsx 只查指定文件（写稿时用）
 *
 * 豁免：Markdown 中反引号与代码块内的内容视为引用，不检查；
 * 确需保留的单行写 `writing: allow（原因）`。复制到其他项目时只需改 CONFIG。
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { selfCheck, wordHits } from "./writing-rules.mjs";

const CONFIG = {
  roots: ["src", "scripts", "packages/mcp", "tests", "docs", "public/AGENTS.md"],
  rootFiles: /\.md$/,
  extensions: new Set([".ts", ".tsx", ".mjs", ".js", ".css", ".md"]),
  skipDirs: new Set(["node_modules", "generated", ".next", "out"]),
  skipFiles: new Set(["scripts/writing-rules.mjs"]),
  copyScope: (rel) => rel.startsWith("src/"),
};

const ALLOW_MARK = "writing: allow";

async function walk(abs, root, out) {
  const stat = await fs.stat(abs).catch(() => null);
  if (!stat) return;
  if (stat.isFile()) {
    out.push(path.relative(root, abs));
    return;
  }
  for (const entry of await fs.readdir(abs, { withFileTypes: true })) {
    if (entry.isDirectory() && CONFIG.skipDirs.has(entry.name)) continue;
    await walk(path.join(abs, entry.name), root, out);
  }
}

export async function listFiles(root = process.cwd()) {
  const files = [];
  for (const r of CONFIG.roots) await walk(path.join(root, r), root, files);
  for (const entry of await fs.readdir(root, { withFileTypes: true })) {
    if (entry.isFile() && CONFIG.rootFiles.test(entry.name)) files.push(entry.name);
  }
  return files
    .map((f) => f.split(path.sep).join("/"))
    .filter((f) => CONFIG.extensions.has(path.extname(f)) && !CONFIG.skipFiles.has(f))
    .sort();
}

function maskMarkdown(text) {
  const blank = (m) => m.replace(/[^\n]/g, " ");
  return text.replace(/```[\s\S]*?```/g, blank).replace(/(`+)[^`\n]+?\1/g, blank);
}

export function checkText(text, rel) {
  const masked = rel.endsWith(".md") ? maskMarkdown(text) : text;
  const scope = CONFIG.copyScope(rel) ? "copy" : "docs";
  const rawLines = text.split("\n");
  const problems = [];
  masked.split("\n").forEach((line, i) => {
    if (rawLines[i].includes(ALLOW_MARK)) return;
    for (const hit of wordHits(line, { scope })) {
      problems.push({ file: rel, line: i + 1, ...hit });
    }
  });
  return problems;
}

export async function checkFiles(files, root = process.cwd()) {
  const problems = [];
  for (const rel of files) {
    const text = await fs.readFile(path.join(root, rel), "utf8");
    problems.push(...checkText(text, rel));
  }
  return problems;
}

async function main() {
  const broken = selfCheck();
  if (broken.length) {
    console.error(`写作词表自检未通过：${broken.join("、")}（反例需命中、正例不得命中）`);
    process.exit(1);
  }
  const args = process.argv.slice(2);
  const root = process.cwd();
  const files = args.length ? args.map((a) => path.relative(root, path.resolve(a)).split(path.sep).join("/")) : await listFiles(root);
  const problems = await checkFiles(files, root);
  if (!problems.length) {
    console.log(`写作检查通过：${files.length} 个文件，零命中。`);
    return;
  }
  for (const p of problems) console.error(`${p.file}:${p.line}  ${p.rule}「${p.word}」→ ${p.fix}`);
  console.error(`\n写作检查未通过：${problems.length} 处命中。改法见 scripts/writing-rules.mjs。`);
  process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await main();
}
