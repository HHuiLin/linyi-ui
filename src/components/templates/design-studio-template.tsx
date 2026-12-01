"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { EASE_OUT, SPRING_SNAPPY } from "@/lib/motion";
import { Input } from "@/registry/ui/input/component";
import { Textarea } from "@/registry/ui/textarea/component";
import {
  MorphingDialog,
  MorphingDialogClose,
  MorphingDialogContent,
  MorphingDialogDescription,
  MorphingDialogShared,
  MorphingDialogTitle,
  MorphingDialogTrigger,
} from "@/registry/motion/morphing-dialog/component";
import { SiteFooterMatrix } from "@/registry/blocks/site-footer-matrix/component";
import { scrollSection } from "./template-utils";

const CATEGORIES = ["全部", "品牌", "空间", "编辑"] as const;

interface Work {
  id: string;
  category: Exclude<(typeof CATEGORIES)[number], "全部">;
  title: string;
  year: string;
  summary: string;
  process: string;
}

const WORKS: Work[] = [
  {
    id: "paper",
    category: "品牌",
    title: "宣纸样本",
    year: "2026",
    summary: "给纸厂用的样本册，封面只留纸名。",
    process: "先定纸的尺寸，再排目录。封面不放口号。",
  },
  {
    id: "room",
    category: "空间",
    title: "听雨茶席",
    year: "2025",
    summary: "四席的茶室平面，动线绕开正中的案。",
    process: "先画座位，再定光。案在房间中线，人从两侧进出。",
  },
  {
    id: "catalog",
    category: "编辑",
    title: "器物图录",
    year: "2025",
    summary: "目录按朝代排，规格用等宽数字。",
    process: "每件器物一页。规格放在页脚，不和正文抢位置。",
  },
  {
    id: "seal",
    category: "品牌",
    title: "印章与信纸",
    year: "2024",
    summary: "两字印章，信纸只印一条细线。",
    process: "印章先刻样，信纸按印章宽度留白。",
  },
  {
    id: "wall",
    category: "空间",
    title: "展墙编号",
    year: "2024",
    summary: "展签统一高度，编号写在左下。",
    process: "先定展签尺寸，再排墙。编号从入口向里数。",
  },
  {
    id: "manual",
    category: "编辑",
    title: "工序手册",
    year: "2023",
    summary: "六步工序，每步一页。",
    process: "每页只写一步。规格放在页脚，方便对照。",
  },
];

const SERVICES = [
  { id: "talk", title: "沟通", body: "先说用途、时间和预算范围。" },
  { id: "draft", title: "草案", body: "给出两版方向，选定一版再往下做。" },
  { id: "make", title: "制作", body: "按选定方向出完稿，中间改一轮。" },
  { id: "hand", title: "交付", body: "交付源文件，并附一份使用说明。" },
] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Cover({ label }: { label: string }) {
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-end bg-well p-3 text-[11px] text-fg-muted"
      style={{
        background:
          "linear-gradient(160deg, color-mix(in oklab, var(--accent) 32%, var(--bg-well)), var(--bg-surface))",
      }}
    >
      {label}
    </div>
  );
}

export function DesignStudioTemplate({ embedded }: { embedded?: boolean }) {
  const nameId = useId();
  const emailId = useId();
  const briefId = useId();
  const categorySliderId = useId();
  const serviceSliderId = useId();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("全部");
  const [service, setService] = useState<(typeof SERVICES)[number]["id"]>("talk");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [brief, setBrief] = useState("");
  const [formNote, setFormNote] = useState("");
  const [navHint, setNavHint] = useState<string | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipWorksEnter = useRef(true);
  const worksEnter = skipWorksEnter.current ? false : { opacity: 0 };
  if (skipWorksEnter.current) skipWorksEnter.current = false;
  const visible = WORKS.filter((work) => category === "全部" || work.category === category);
  const current = SERVICES.find((item) => item.id === service) ?? SERVICES[0];

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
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

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setFormNote("请填写姓名");
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setFormNote("请输入有效的邮箱地址");
      return;
    }
    if (!brief.trim()) {
      setFormNote("请填写想做的内容");
      return;
    }
    setFormNote("已收到，工作室会按邮箱回复");
  };

  return (
    <div className="@container min-w-0 overflow-x-clip bg-canvas text-fg">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 text-xs">
        <span className="font-semibold">听雨工作室</span>
        <nav aria-label="页内" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-fg-secondary">
          {(
            [
              ["tpl-studio-works", "作品"],
              ["tpl-studio-service", "服务"],
              ["tpl-studio-form", "委托"],
            ] as const
          ).map(([id, label]) => (
            <button key={id} type="button" onClick={() => jump(id, label)} className="cursor-pointer hover:text-fg">
              {label}
            </button>
          ))}
        </nav>
        {navHint && <span role="status" className="font-mono-num text-[11px] text-accent">{navHint}</span>}
      </header>

      <section className="mx-auto max-w-6xl px-4 py-12 @[768px]:py-16">
        <p className="text-xs text-fg-muted">样本、茶席、图录</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight @[768px]:text-6xl">听雨工作室</h1>
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-fg-secondary">
          按类别看作品。点开一张，可以看到这一次是怎么做的。
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" onClick={() => jump("tpl-studio-works", "作品")} className="lg-btn lg-accent btn-beam h-10 px-5 text-sm">
            <span>看作品</span>
          </button>
          <button type="button" onClick={() => jump("tpl-studio-form", "委托")} className="ui-btn ui-btn-default h-10 px-5 text-sm">
            <span>写委托</span>
          </button>
        </div>
      </section>

      <section id="tpl-studio-works" className="mx-auto min-w-0 max-w-6xl scroll-mt-4 space-y-4 px-4 pb-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">作品</h2>
          <div role="radiogroup" aria-label="类别" className="flex flex-wrap gap-1">
            {CATEGORIES.map((item) => {
              const on = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={`类别：${item}`}
                  onClick={() => setCategory(item)}
                  className={`relative h-8 rounded-full border px-3 text-xs ${on ? "border-accent text-fg" : "border-line text-fg-secondary"}`}
                >
                  {on ? (
                    <motion.span
                      layoutId={categorySliderId}
                      data-studio-slider=""
                      transition={SPRING_SNAPPY}
                      className="pointer-events-none absolute inset-0 rounded-full bg-accent-soft"
                    />
                  ) : null}
                  <span className="relative">{item}</span>
                </button>
              );
            })}
          </div>
        </div>
        <motion.div
          key={category}
          initial={worksEnter}
          animate={{ opacity: 1 }}
          transition={EASE_OUT}
          className="grid min-w-0 gap-3 @[720px]:grid-cols-2 @[1100px]:grid-cols-3"
        >
          {visible.map((work) => (
            <MorphingDialog key={work.id}>
              <MorphingDialogTrigger className="w-full border border-line bg-surface">
                <MorphingDialogShared id="cover" className="h-28">
                  <Cover label={work.category} />
                </MorphingDialogShared>
                <div className="space-y-1 p-3">
                  <MorphingDialogShared id="title" className="text-sm font-medium">
                    {work.title}
                  </MorphingDialogShared>
                  <p className="font-mono-num text-[11px] text-fg-muted">
                    {work.year} · {work.category}
                  </p>
                </div>
              </MorphingDialogTrigger>
              <MorphingDialogContent>
                <MorphingDialogShared id="cover" className="h-40">
                  <Cover label={work.category} />
                </MorphingDialogShared>
                <div className="space-y-3 p-5">
                  <MorphingDialogShared id="title">
                    <MorphingDialogTitle>{work.title}</MorphingDialogTitle>
                  </MorphingDialogShared>
                  <MorphingDialogDescription>
                    <p>{work.summary}</p>
                    <p className="mt-2">{work.process}</p>
                  </MorphingDialogDescription>
                  <div className="flex justify-end">
                    <MorphingDialogClose className="ui-btn ui-btn-default h-8 px-3 text-xs">收起</MorphingDialogClose>
                  </div>
                </div>
              </MorphingDialogContent>
            </MorphingDialog>
          ))}
        </motion.div>
        {visible.length === 0 && <p className="text-sm text-fg-muted">这一类还没有作品。</p>}
      </section>

      {!embedded && (
        <>
          <section id="tpl-studio-service" className="mx-auto min-w-0 max-w-6xl scroll-mt-4 space-y-4 px-4 pb-12">
            <h2 className="text-lg font-semibold">服务</h2>
            <div role="tablist" aria-label="服务步骤" className="flex flex-wrap gap-1">
              {SERVICES.map((item) => {
                const on = service === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setService(item.id)}
                    className={`relative h-8 rounded-full border px-3 text-xs ${on ? "border-accent text-fg" : "border-line text-fg-secondary"}`}
                  >
                    {on ? (
                      <motion.span
                        layoutId={serviceSliderId}
                        transition={SPRING_SNAPPY}
                        className="pointer-events-none absolute inset-0 rounded-full bg-accent-soft"
                      />
                    ) : null}
                    <span className="relative">{item.title}</span>
                  </button>
                );
              })}
            </div>
            <p className="max-w-lg text-sm leading-relaxed text-fg-secondary">{current.body}</p>
          </section>

          <section id="tpl-studio-form" className="mx-auto min-w-0 max-w-6xl scroll-mt-4 px-4 pb-12">
            <h2 className="text-lg font-semibold">委托</h2>
            <form noValidate onSubmit={submit} className="mt-4 max-w-lg space-y-3">
              <div className="space-y-1">
                <label htmlFor={nameId} className="text-xs text-fg-muted">
                  姓名
                </label>
                <Input id={nameId} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
              </div>
              <div className="space-y-1">
                <label htmlFor={emailId} className="text-xs text-fg-muted">
                  邮箱
                </label>
                <Input id={emailId} type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
              </div>
              <div className="space-y-1">
                <label htmlFor={briefId} className="text-xs text-fg-muted">
                  想做的内容
                </label>
                <Textarea id={briefId} value={brief} onChange={(event) => setBrief(event.target.value)} rows={4} autoResize={false} />
              </div>
              <button type="submit" className="ui-btn ui-btn-solid h-9 px-4 text-xs">
                <span>提交委托</span>
              </button>
              {formNote && (
                <p role="status" className="text-xs text-fg-secondary">
                  {formNote}
                </p>
              )}
            </form>
          </section>

          <SiteFooterMatrix
            brand={{ name: "听雨工作室", description: "样本、茶席与图录。" }}
            columns={[
              {
                id: "see",
                title: "查看",
                links: [
                  { label: "作品", href: "#tpl-studio-works" },
                  { label: "服务", href: "#tpl-studio-service" },
                ],
              },
              {
                id: "write",
                title: "联系",
                links: [{ label: "委托", href: "#tpl-studio-form" }],
              },
            ]}
            newsletter={{ title: "订阅新作", description: "有新作品时发一封邮件。" }}
            onSubscribe={async () => {
              await new Promise((resolve) => setTimeout(resolve, 300));
            }}
            status={{ state: "operational", label: "可以约时间" }}
            copyright="听雨工作室"
          />
        </>
      )}
    </div>
  );
}
