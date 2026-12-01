"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CodeBlock } from "@/registry/agents/code-block/component";
import { ChangelogFeed } from "@/registry/blocks/changelog-feed/component";
import {
  ComparisonTableBlock,
  type ComparisonGroup,
  type ComparisonPlan,
} from "@/registry/blocks/comparison-table-block/component";
import { HeroInteractiveTerminal, type TerminalTab } from "@/registry/blocks/hero-interactive-terminal/component";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs/component";
import { Textarea } from "@/registry/ui/textarea/component";
import { TreeView, type TreeNode } from "@/registry/ui/tree-view/component";
import { scrollSection } from "./template-utils";

const TABS: TerminalTab[] = [
  {
    id: "install",
    label: "安装",
    title: "zsh · 安装",
    steps: [
      { id: "pkg", comment: "安装 SDK", command: "npm install @yanbian/sdk", output: ["added @yanbian/sdk"] },
      { id: "env", comment: "写入当前终端", command: "export YANBIAN_KEY=yb_demo", output: ["密钥已写入当前终端"] },
    ],
  },
  {
    id: "auth",
    label: "鉴权",
    title: "zsh · 鉴权",
    steps: [
      { id: "who", command: "npx yanbian whoami", output: ["工作区：青简文档", "密钥前缀：yb_demo"] },
    ],
  },
  {
    id: "call",
    label: "调用",
    title: "zsh · 调用",
    steps: [
      {
        id: "chat",
        comment: "发送一句",
        command: 'npx yanbian chat "用三句话说明这件天青釉洗"',
        output: ["釉色近雨过天青。口沿一圈浅褐。"],
      },
    ],
  },
];

const LANGUAGES = [
  {
    id: "ts",
    label: "TypeScript",
    language: "ts",
    filename: "chat.ts",
    code: `import { Client } from "@yanbian/sdk";

const client = new Client({ apiKey: process.env.YANBIAN_KEY });

const reply = await client.chat.create({
  model: "yanbian-small",
  input: "用三句话说明这件天青釉洗",
});`,
  },
  {
    id: "python",
    label: "Python",
    language: "python",
    filename: "chat.py",
    code: `from yanbian import Client

client = Client(api_key="yb_demo")
reply = client.chat.create(
    model="yanbian-small",
    input="用三句话说明这件天青釉洗",
)
print(reply.text)`,
  },
  {
    id: "go",
    label: "Go",
    language: "go",
    filename: "chat.go",
    code: `client := yanbian.New(os.Getenv("YANBIAN_KEY"))
reply, err := client.Chat.Create(ctx, yanbian.ChatRequest{
    Model: "yanbian-small",
    Input: "用三句话说明这件天青釉洗",
})`,
  },
  {
    id: "curl",
    label: "cURL",
    language: "bash",
    filename: "chat.sh",
    code: `curl https://api.yanbian.example/v1/chat \\
  -H "Authorization: Bearer $YANBIAN_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"model":"yanbian-small","input":"用三句话说明这件天青釉洗"}'`,
  },
] as const;

type LangId = (typeof LANGUAGES)[number]["id"];

interface Endpoint {
  id: string;
  method: "GET" | "POST";
  path: string;
  summary: string;
  sample: string;
  response: string;
}

const ENDPOINTS: Endpoint[] = [
  {
    id: "chat-create",
    method: "POST",
    path: "/v1/chat",
    summary: "用一句话生成回复。",
    sample: '{ "model": "yanbian-small", "input": "用三句话说明这件天青釉洗" }',
    response: `{
  "id": "chat_2048",
  "model": "yanbian-small",
  "text": "釉色近雨过天青。口沿一圈浅褐。底部有细碎支钉痕。"
}`,
  },
  {
    id: "models",
    method: "GET",
    path: "/v1/models",
    summary: "列出当前密钥可以调用的模型。",
    sample: "",
    response: `{
  "models": ["yanbian-small", "yanbian-long"]
}`,
  },
  {
    id: "embeddings",
    method: "POST",
    path: "/v1/embeddings",
    summary: "把一段文字转成向量。",
    sample: '{ "model": "yanbian-embed", "input": "雨过天青" }',
    response: `{
  "id": "emb_18",
  "dimensions": 8
}`,
  },
  {
    id: "eval-create",
    method: "POST",
    path: "/v1/evals",
    summary: "给一条输出打分。",
    sample: '{ "model": "yanbian-small", "score": 4 }',
    response: `{
  "id": "eval_9",
  "score": 4
}`,
  },
];

const NODES: TreeNode[] = [
  {
    id: "group-chat",
    label: "对话",
    children: [
      { id: "chat-create", label: "创建补全" },
      { id: "models", label: "列出模型" },
    ],
  },
  {
    id: "group-embed",
    label: "向量",
    children: [{ id: "embeddings", label: "创建向量" }],
  },
  {
    id: "group-eval",
    label: "评测",
    children: [{ id: "eval-create", label: "提交打分" }],
  },
];

const PLANS: ComparisonPlan[] = [
  { id: "dev", name: "开发版", price: "¥0", period: "/ 月", action: { label: "开始使用" } },
  { id: "team", name: "团队版", price: "¥79", period: "/ 人·月", highlight: true, badge: "常用", action: { label: "查看额度" } },
  { id: "private", name: "专有部署", price: "按需报价", action: { label: "看部署说明" } },
];

const GROUPS: ComparisonGroup[] = [
  {
    id: "quota",
    label: "额度",
    rows: [
      { id: "requests", label: "每月请求", values: { dev: "1 万", team: "100 万", private: "不限" } },
      { id: "concurrency", label: "并发", values: { dev: "2", team: "20", private: "按机器" } },
      { id: "context", label: "上下文长度", values: { dev: "8k", team: "32k", private: "32k" } },
    ],
  },
  {
    id: "workspace",
    label: "工作区",
    rows: [
      { id: "kb", label: "私有知识库", values: { dev: false, team: true, private: true } },
      { id: "seats", label: "评测席位", values: { dev: "1", team: "15", private: "不限" } },
      { id: "audit", label: "审计保留", values: { dev: false, team: "90 天", private: "不限" } },
    ],
  },
];

type Phase = "idle" | "sending" | "done" | "error";

export function DevtoolDocsTemplate({ embedded }: { embedded?: boolean }) {
  const bodyId = useId();
  const [lang, setLang] = useState<LangId>("ts");
  const [navHint, setNavHint] = useState<string | null>(null);
  const [endpointId, setEndpointId] = useState(ENDPOINTS[0].id);
  const [body, setBody] = useState(ENDPOINTS[0].sample);
  const [phase, setPhase] = useState<Phase>("idle");
  const [response, setResponse] = useState("");
  const [planNote, setPlanNote] = useState("");
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sendTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const endpoint = ENDPOINTS.find((item) => item.id === endpointId) ?? ENDPOINTS[0];

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
      if (sendTimer.current) clearTimeout(sendTimer.current);
    },
    []
  );

  const jump = (id: string, label: string) => {
    if (embedded) {
      setNavHint(`已定位：${label}`);
      if (resetTimer.current) clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => setNavHint(null), 1600);
      return;
    }
    scrollSection(id);
  };

  const pickEndpoint = (id: string) => {
    const next = ENDPOINTS.find((item) => item.id === id);
    if (!next) return;
    if (sendTimer.current) clearTimeout(sendTimer.current);
    setEndpointId(next.id);
    setBody(next.sample);
    setPhase("idle");
    setResponse("");
  };

  const send = () => {
    if (endpoint.method === "POST" && body.trim() === "") {
      setPhase("error");
      setResponse("");
      return;
    }
    setPhase("sending");
    setResponse("");
    if (sendTimer.current) clearTimeout(sendTimer.current);
    sendTimer.current = setTimeout(() => {
      setPhase("done");
      setResponse(endpoint.response);
    }, 400);
  };

  const statusText =
    phase === "sending" ? "正在请求" : phase === "error" ? "请填写请求内容" : phase === "done" ? "请求完成" : "还没有发送";

  return (
    <div className="@container min-w-0 overflow-x-clip bg-canvas text-fg">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 text-xs">
        <span className="font-semibold">青简文档</span>
        <nav aria-label="页内" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-fg-secondary">
          {(
            [
              ["tpl-docs-sdk", "SDK"],
              ["tpl-docs-api", "接口"],
              ["tpl-docs-plans", "方案"],
              ["tpl-docs-changelog", "更新记录"],
            ] as const
          ).map(([id, label]) => (
            <button key={id} type="button" onClick={() => jump(id, label)} className="cursor-pointer hover:text-fg">
              {label}
            </button>
          ))}
        </nav>
        {navHint && <span role="status" className="font-mono-num text-[11px] text-accent">{navHint}</span>}
      </header>

      <HeroInteractiveTerminal
        badge="青简 API"
        title={
          <>
            安装、鉴权、调用
            <br />
            写在同一页
          </>
        }
        description="终端按顺序执行。往下可以换语言看同一段调用，也可以在文档树里选一条接口直接发送。"
        highlights={embedded ? [] : ["TypeScript、Python、Go 和 cURL 使用同一组字段", "文档树和调试台指向同一条接口", "方案差别列在对比表里"]}
        primaryAction={{ label: "查看 SDK", onClick: () => jump("tpl-docs-sdk", "SDK") }}
        secondaryAction={{ label: "调试接口", onClick: () => jump("tpl-docs-api", "接口") }}
        tabs={TABS}
      />

      {!embedded && (
        <>
          <section id="tpl-docs-sdk" className="mx-auto min-w-0 max-w-6xl scroll-mt-4 space-y-3 px-4 pb-12">
            <h2 className="text-lg font-semibold">多语言 SDK</h2>
            <Tabs value={lang} onValueChange={(value) => setLang(value as LangId)}>
              <div className="max-w-full overflow-x-auto">
                <TabsList aria-label="SDK 语言">
                  {LANGUAGES.map((item) => (
                    <TabsTrigger key={item.id} value={item.id}>
                      {item.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>
              {LANGUAGES.map((item) => (
                <TabsContent key={item.id} value={item.id}>
                  <div className="min-w-0">
                    <CodeBlock code={item.code} language={item.language} filename={item.filename} />
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </section>

          <section id="tpl-docs-api" className="mx-auto min-w-0 max-w-6xl scroll-mt-4 space-y-3 px-4 pb-12">
            <h2 className="text-lg font-semibold">接口调试</h2>
            <div className="grid min-w-0 gap-4 @[768px]:grid-cols-[14rem_minmax(0,1fr)]">
              <nav aria-label="文档" className="min-w-0">
                <TreeView
                  nodes={NODES}
                  defaultExpandedIds={["group-chat", "group-embed", "group-eval"]}
                  selectedIds={[endpointId]}
                  onSelectedChange={(ids) => pickEndpoint(ids[0] ?? "")}
                />
              </nav>
              <div className="min-w-0 space-y-3 rounded-panel border border-line bg-surface p-4">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="rounded-badge border border-line bg-well px-1.5 py-0.5 font-mono-num text-[10px]">{endpoint.method}</span>
                  <span className="min-w-0 truncate font-mono-num text-sm">{endpoint.path}</span>
                </div>
                <p className="text-sm text-fg-secondary">{endpoint.summary}</p>
                {endpoint.method === "POST" ? (
                  <div className="space-y-1">
                    <label htmlFor={bodyId} className="text-xs text-fg-muted">
                      请求内容
                    </label>
                    <Textarea
                      id={bodyId}
                      value={body}
                      onChange={(event) => setBody(event.target.value)}
                      rows={4}
                      autoResize={false}
                      className="font-mono-num"
                    />
                  </div>
                ) : (
                  <p className="text-xs text-fg-muted">这个接口没有请求体。</p>
                )}
                <button
                  type="button"
                  onClick={send}
                  disabled={phase === "sending"}
                  aria-busy={phase === "sending"}
                  className="ui-btn ui-btn-solid h-9 px-4 text-xs"
                >
                  <span>{phase === "sending" ? "发送中" : "发送请求"}</span>
                </button>
                <p role="status" className="font-mono-num text-xs text-fg-secondary">
                  {statusText}
                </p>
                {response && (
                  <pre className="max-w-full overflow-x-auto rounded-control border border-line bg-well p-3 font-mono-num text-xs leading-6">
                    {response}
                  </pre>
                )}
              </div>
            </div>
          </section>

          <section id="tpl-docs-plans" className="scroll-mt-4 pb-4">
            <ComparisonTableBlock
              eyebrow="方案"
              title="按调用量选择"
              description="开发版可以先把接口跑通。团队版加上知识库和审计。专有部署按机器单独约定。"
              plans={PLANS.map((plan) => ({
                ...plan,
                action: plan.action
                  ? { ...plan.action, onClick: () => setPlanNote(`已选择${plan.name}`) }
                  : undefined,
              }))}
              groups={GROUPS}
            />
            {planNote && (
              <p role="status" className="mx-auto max-w-6xl px-4 pb-8 text-xs text-fg-muted">
                {planNote}
              </p>
            )}
          </section>

          <section id="tpl-docs-changelog" className="mx-auto min-w-0 max-w-6xl scroll-mt-4 space-y-3 px-4 pb-12">
            <h2 className="text-lg font-semibold">更新记录</h2>
            <ChangelogFeed className="max-w-none" />
          </section>
        </>
      )}
    </div>
  );
}
