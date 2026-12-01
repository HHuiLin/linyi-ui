import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profiler } from "react";
import { describe, expect, it, vi } from "vitest";
import { AgentChatShell } from "@/registry/blocks/agent-chat-shell/component";
import { ArtifactCollectionWall, type ArtifactItem } from "@/registry/blocks/artifact-collection-wall/component";
import { AtelierEditorialSplit, type MineralSwatch } from "@/registry/blocks/atelier-editorial-split/component";
import { CraftProcessTimeline, type CraftStep } from "@/registry/blocks/craft-process-timeline/component";
import { EvalBenchmarkMatrix, type EvalModelColumn } from "@/registry/blocks/eval-benchmark-matrix/component";
import { KnowledgeBaseManager, type KnowledgeDocument } from "@/registry/blocks/knowledge-base-manager/component";
import { OrientalExhibitionHero } from "@/registry/blocks/oriental-exhibition-hero/component";
import { VoiceAssistantStage } from "@/registry/blocks/voice-assistant-stage/component";
import { WorkflowNodeCanvas, type WorkflowEdge, type WorkflowNode } from "@/registry/blocks/workflow-node-canvas/component";

const NODES: WorkflowNode[] = [
  { id: "in", kind: "trigger", title: "收到消息", x: 32, y: 156 },
  { id: "model", kind: "model", title: "整理语境", x: 280, y: 156 },
  { id: "tool", kind: "tool", title: "检索图录", x: 540, y: 56 },
  { id: "branch", kind: "branch", title: "是否引用", x: 540, y: 256 },
];

const EDGES: WorkflowEdge[] = [
  { id: "e1", source: "in", target: "model" },
  { id: "e2", source: "model", target: "tool" },
  { id: "e3", source: "model", target: "branch" },
];

const MODELS: EvalModelColumn[] = [
  { id: "north", name: "北窗", output: "短展签", firstTokenMs: 420, tokensPerSecond: 38, cost: 0.0124 },
  { id: "rain", name: "听雨", output: "先写尺寸", firstTokenMs: 610, tokensPerSecond: 27, cost: 0.0098 },
];

const DOCS: KnowledgeDocument[] = [
  { id: "a", name: "器物图录.pdf", status: "ready", chunks: [{ id: "c", text: "天青釉洗" }] },
  { id: "b", name: "窑温记录.md", status: "indexing", progress: 0.5, chunks: [] },
];

const ARTIFACTS: ArtifactItem[] = [
  {
    id: "wash",
    name: "汝窑天青釉洗",
    dynasty: "宋",
    material: "porcelain",
    materialLabel: "瓷器",
    summary: "釉面匀净",
    specs: [{ label: "口径", value: "14.2 cm" }],
    note: "支钉痕细而疏",
  },
  {
    id: "jue",
    name: "青铜爵",
    dynasty: "商",
    material: "bronze",
    materialLabel: "青铜",
    summary: "三足外撇",
    specs: [{ label: "高", value: "18.6 cm" }],
  },
];

const STEPS: CraftStep[] = [
  { id: "select", title: "选泥", summary: "拣出砂粒", specs: [{ label: "含水", value: "22%" }] },
  { id: "glaze", title: "施釉", summary: "浸釉一次", specs: [{ label: "釉厚", value: "0.6 mm" }] },
  { id: "fire", title: "烧成", summary: "还原焰", specs: [{ label: "窑温", value: "1280°C" }] },
];

const SWATCHES: MineralSwatch[] = [
  { id: "azurite", name: "石青", code: "三青", color: "var(--oriental-atelier-azurite, #3E6B66)" },
  { id: "malachite", name: "石绿", code: "二绿", color: "var(--oriental-atelier-malachite, #6E8F62)" },
];

describe("AgentChatShell 三栏对话", () => {
  it("切换会话、新建，并打开侧栏", async () => {
    const user = userEvent.setup();
    render(
      <AgentChatShell
        defaultThreads={[
          { id: "a", title: "器物说明" },
          { id: "b", title: "展陈文案" },
        ]}
      />
    );
    await user.click(screen.getByRole("button", { name: "展陈文案" }));
    expect(screen.getByRole("heading", { name: "展陈文案" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "新建会话" }));
    expect(screen.getByRole("heading", { name: "新会话" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "打开侧栏" }));
    expect(screen.getByRole("tab", { name: "产物" })).toHaveAttribute("aria-selected", "true");
    await user.click(screen.getByRole("tab", { name: "上下文" }));
    expect(screen.getByRole("tab", { name: "上下文" })).toHaveAttribute("aria-selected", "true");
  });

  it("发送指令时回传原文", async () => {
    const user = userEvent.setup();
    const onPromptSubmit = vi.fn();
    render(<AgentChatShell onPromptSubmit={onPromptSubmit} />);
    await user.type(screen.getByRole("textbox", { name: "指令输入" }), "写一段说明");
    await user.click(screen.getByRole("button", { name: "发送" }));
    expect(onPromptSubmit).toHaveBeenCalledWith(expect.objectContaining({ prompt: "写一段说明" }));
  });
});

describe("WorkflowNodeCanvas 工作流画布", () => {
  it("拖动时不重渲染，松手才提交新坐标", () => {
    let commits = 0;
    const onNodesChange = vi.fn();
    render(
      <Profiler id="canvas" onRender={() => { commits += 1; }}>
        <WorkflowNodeCanvas defaultNodes={NODES} defaultEdges={EDGES} onNodesChange={onNodesChange} />
      </Profiler>
    );
    const node = screen.getByRole("button", { name: /整理语境/ });
    fireEvent.pointerDown(node, { clientX: 100, clientY: 100, button: 0, pointerId: 1 });
    const afterDown = commits;
    fireEvent.pointerMove(node, { clientX: 130, clientY: 116, button: 0, pointerId: 1 });
    fireEvent.pointerMove(node, { clientX: 148, clientY: 120, button: 0, pointerId: 1 });
    expect(node.style.transform).toBe("translate(328px, 176px)");
    expect(commits).toBe(afterDown);
    expect(onNodesChange).not.toHaveBeenCalled();
    fireEvent.pointerUp(node, { clientX: 148, clientY: 120, button: 0, pointerId: 1 });
    expect(onNodesChange).toHaveBeenCalledTimes(1);
    expect(onNodesChange.mock.calls[0][0].find((item: WorkflowNode) => item.id === "model")).toMatchObject({ x: 328, y: 176 });
  });

  it("点击节点标出上下游，并按连线跑完", async () => {
    const user = userEvent.setup();
    render(<WorkflowNodeCanvas defaultNodes={NODES} defaultEdges={EDGES} stepMs={15} />);
    await user.click(screen.getByRole("button", { name: /整理语境/ }));
    expect(screen.getByRole("button", { name: /收到消息/ })).toHaveAttribute("data-flow", "upstream");
    expect(screen.getByRole("button", { name: /检索图录/ })).toHaveAttribute("data-flow", "downstream");
    expect(screen.getByRole("button", { name: /是否引用/ })).toHaveAttribute("data-flow", "downstream");
    await user.click(screen.getByRole("button", { name: "运行" }));
    expect(await screen.findByText("运行完成")).toBeInTheDocument();
  });
});

describe("EvalBenchmarkMatrix 评测矩阵", () => {
  it("受控分数不自行改变，只回调", async () => {
    const user = userEvent.setup();
    const onScore = vi.fn();
    render(<EvalBenchmarkMatrix prompt="写展签" models={MODELS} scores={{ north: 2 }} onScore={onScore} />);
    expect(screen.getByText("420 ms")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "北窗 5 分" }));
    expect(onScore).toHaveBeenCalledWith("north", 5);
    expect(screen.getByRole("radio", { name: "北窗 2 分" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "北窗 5 分" })).toHaveAttribute("aria-checked", "false");
  });
});

describe("KnowledgeBaseManager 知识库", () => {
  it("切换文档、提交召回，并接收新文件", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const onFilesAdded = vi.fn();
    render(<KnowledgeBaseManager documents={DOCS} onSearch={onSearch} onFilesAdded={onFilesAdded} />);
    expect(screen.getByText("天青釉洗")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "窑温记录.md 索引进度" })).toHaveAttribute("aria-valuenow", "50");
    await user.click(screen.getByRole("button", { name: /窑温记录/ }));
    expect(screen.getByText("还没有切片")).toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: "召回查询" }), "天青");
    await user.click(screen.getByRole("button", { name: "召回" }));
    expect(onSearch).toHaveBeenCalledWith("天青");
    const file = new File(["正文"], "note.md", { type: "text/markdown" });
    await user.upload(screen.getByLabelText("添加文档"), file);
    expect(onFilesAdded).toHaveBeenCalledWith([file]);
  });
});

describe("VoiceAssistantStage 语音舞台", () => {
  it("静音、打断和切换输入设备", async () => {
    const user = userEvent.setup();
    const onInterrupt = vi.fn();
    const onDeviceChange = vi.fn();
    render(
      <VoiceAssistantStage
        status="speaking"
        lines={[{ id: "1", role: "assistant", text: "放在第三厅", partial: true }]}
        devices={[
          { id: "a", label: "内置麦克风" },
          { id: "b", label: "桌面麦克风" },
        ]}
        onInterrupt={onInterrupt}
        onDeviceChange={onDeviceChange}
      />
    );
    expect(screen.getByText("放在第三厅")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "打断" }));
    expect(onInterrupt).toHaveBeenCalledTimes(1);
    await user.selectOptions(screen.getByRole("combobox", { name: "输入设备" }), "b");
    expect(onDeviceChange).toHaveBeenCalledWith("b");
    await user.click(screen.getByRole("button", { name: "静音" }));
    expect(screen.getByRole("status")).toHaveTextContent("已静音");
    expect(screen.getByRole("button", { name: "打断" })).toBeDisabled();
  });
});

describe("东方展陈区块", () => {
  it("开场卷轴保留两个操作和题跋", async () => {
    const user = userEvent.setup();
    const onPrimary = vi.fn();
    render(
      <OrientalExhibitionHero
        title="听雨器物"
        defaultScrollOpen
        primaryAction={{ label: "看典藏", onClick: onPrimary }}
        secondaryAction={{ label: "看工序" }}
        colophon={{ body: "天青一色", seal: "雨" }}
      />
    );
    expect(screen.getByText("听雨器物")).toBeInTheDocument();
    expect(screen.getByText("天青一色")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "看典藏" }));
    expect(onPrimary).toHaveBeenCalledTimes(1);
  });

  it("按朝代筛选，并展开器物规格", async () => {
    const user = userEvent.setup();
    render(<ArtifactCollectionWall items={ARTIFACTS} />);
    await user.click(screen.getByRole("radio", { name: "朝代：宋" }));
    expect(screen.queryByRole("button", { name: /青铜爵/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /汝窑天青釉洗/ }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("14.2 cm")).toBeInTheDocument();
    expect(screen.getByText("支钉痕细而疏")).toBeInTheDocument();
  });

  it("工序可切换到烧成参数", async () => {
    const user = userEvent.setup();
    render(<CraftProcessTimeline steps={STEPS} />);
    expect(screen.getByText("22%")).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: /烧成/ }));
    expect(screen.getByText("1280°C")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /烧成/ })).toHaveAttribute("aria-selected", "true");
  });

  it("切换矿物色后更新落款", async () => {
    const user = userEvent.setup();
    render(<AtelierEditorialSplit title="听雨轩" swatches={SWATCHES} frameTitle="青瓷" />);
    expect(screen.getByText("石青 · 三青")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: /石绿/ }));
    expect(screen.getByText("石绿 · 二绿")).toBeInTheDocument();
  });
});
