"use client";

import * as React from "react";
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/registry/ui/button/component";
import { Input } from "@/registry/ui/input/component";
import { NativeSelect, NativeSelectOption } from "@/registry/ui/native-select/component";
import { Textarea } from "@/registry/ui/textarea/component";

export interface ContactChannel {
  id: string;
  label: string;
  value: string;
  /** 有链接时整行可点 */
  href?: string;
  icon?: React.ReactNode;
}

export interface ContactTopic {
  value: string;
  label: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export interface ContactSectionProps extends Omit<React.ComponentPropsWithRef<"section">, "title" | "onSubmit"> {
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  headingAs?: "h2" | "h3";
  /** 联系方式，不传用示例 */
  channels?: ContactChannel[];
  /** 回复时间，例如「一个工作日」；传空字符串时不写回复时间 */
  responseTime?: string;
  /** 主题下拉的选项，不传用示例 */
  topics?: ContactTopic[];
  /**
   * 提交表单。返回的 Promise 失败时显示错误句。
   * 不传时按演示处理：600 毫秒后当作成功。接入时务必传入。
   */
  onSubmit?: (payload: ContactPayload) => Promise<void>;
  submitLabel?: string;
  /** 内容最少字数，默认 10 */
  minMessageLength?: number;
}

type FieldKey = keyof ContactPayload;
type Errors = Partial<Record<FieldKey, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELD_ORDER: FieldKey[] = ["name", "email", "topic", "message"];
const EMPTY: ContactPayload = { name: "", email: "", topic: "", message: "" };

export const DEFAULT_CONTACT_CHANNELS: ContactChannel[] = [
  { id: "mail", label: "邮件", value: "hello@yunqi.example", href: "mailto:hello@yunqi.example", icon: <Mail /> },
  { id: "phone", label: "电话", value: "400-000-0000（工作日 9:00–18:00）", href: "tel:4000000000", icon: <Phone /> },
  { id: "chat", label: "在线客服", value: "页面右下角，工作时间内即时回复", icon: <MessageCircle /> },
  { id: "office", label: "办公室", value: "杭州市西湖区示例路 1 号", icon: <MapPin /> },
];

export const DEFAULT_CONTACT_TOPICS: ContactTopic[] = [
  { value: "sales", label: "购买咨询" },
  { value: "license", label: "授权与发票" },
  { value: "support", label: "使用问题" },
  { value: "partner", label: "合作" },
];

const demoSubmit = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

/** 分节通则的标题区（左栏版：不居中） */
function SectionHeader({
  eyebrow,
  title,
  description,
  headingAs: Heading = "h2",
}: Pick<ContactSectionProps, "eyebrow" | "title" | "description" | "headingAs">) {
  if (!eyebrow && !title && !description) return null;
  return (
    <header className="mb-8 max-w-2xl">
      {eyebrow && <p className="mb-3 font-mono-num text-[11px] text-fg-muted">{eyebrow}</p>}
      {title && <Heading className="text-balance text-2xl font-semibold tracking-tight text-fg @2xl:text-3xl">{title}</Heading>}
      {description && <p className="mt-3 text-pretty text-sm leading-relaxed text-fg-secondary">{description}</p>}
    </header>
  );
}

function ChannelRow({ channel }: { channel: ContactChannel }) {
  const body = (
    <>
      {channel.icon && (
        <span aria-hidden="true" className="inline-flex size-9 shrink-0 items-center justify-center rounded-well bg-well text-fg-secondary [&_svg]:size-4">
          {channel.icon}
        </span>
      )}
      <span className="min-w-0">
        <span className="block text-xs text-fg-muted">{channel.label}</span>
        <span className="block break-words text-sm text-fg">{channel.value}</span>
      </span>
    </>
  );
  const rowClass = "flex items-center gap-3 rounded-panel p-2";
  return (
    <li>
      {channel.href ? (
        <a href={channel.href} className={cn("ui-focus-ring transition-colors hover:bg-surface motion-reduce:transition-none", rowClass)}>
          {body}
        </a>
      ) : (
        <div className={rowClass}>{body}</div>
      )}
    </li>
  );
}

/**
 * 联系分节：左边联系方式和回复时间，右边表单。
 * 提交时逐字段校验，焦点移到第一个出错的字段；提交有加载、成功、失败三态。
 */
export function ContactSection({
  eyebrow,
  title = "有问题，直接写给我们。",
  description,
  headingAs,
  channels = DEFAULT_CONTACT_CHANNELS,
  responseTime = "一个工作日",
  topics = DEFAULT_CONTACT_TOPICS,
  onSubmit = demoSubmit,
  submitLabel = "发送",
  minMessageLength = 10,
  className,
  ...props
}: ContactSectionProps) {
  const [values, setValues] = React.useState<ContactPayload>(EMPTY);
  const [errors, setErrors] = React.useState<Errors>({});
  const [state, setState] = React.useState<"idle" | "submitting" | "success" | "error">("idle");
  const pending = React.useRef(false);
  const statusRef = React.useRef<HTMLParagraphElement>(null);
  const baseId = React.useId();
  const refs = {
    name: React.useRef<HTMLInputElement>(null),
    email: React.useRef<HTMLInputElement>(null),
    topic: React.useRef<HTMLSelectElement>(null),
    message: React.useRef<HTMLTextAreaElement>(null),
  };
  const id = (key: FieldKey) => `${baseId}-${key}`;
  const errorId = (key: FieldKey) => `${baseId}-${key}-error`;

  const validate = (v: ContactPayload): Errors => {
    const next: Errors = {};
    if (!v.name.trim()) next.name = "请填写称呼";
    if (!v.email.trim()) next.email = "请填写邮箱";
    else if (!EMAIL_PATTERN.test(v.email.trim())) next.email = "邮箱格式不对";
    if (!v.topic) next.topic = "请选择主题";
    if (!v.message.trim()) next.message = "请填写内容";
    else if (Array.from(v.message.trim()).length < minMessageLength) next.message = `内容至少 ${minMessageLength} 个字`;
    return next;
  };

  const set = (key: FieldKey) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = event.target.value;
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
    if (state === "success") setState("idle");
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (pending.current) return;
    const next = validate(values);
    setErrors(next);
    const first = FIELD_ORDER.find((key) => next[key]);
    if (first) {
      refs[first].current?.focus();
      return;
    }
    pending.current = true;
    setState("submitting");
    const payload: ContactPayload = {
      name: values.name.trim(),
      email: values.email.trim(),
      topic: values.topic,
      message: values.message.trim(),
    };
    try {
      await onSubmit(payload);
      setValues(EMPTY);
      setState("success");
    } catch {
      setState("error");
    } finally {
      pending.current = false;
    }
  };

  /** 发送成功后把焦点移到确认句上，读屏会读出来，键盘也不会落回页面开头 */
  React.useEffect(() => {
    if (state === "success") statusRef.current?.focus();
  }, [state]);

  const describe = (key: FieldKey) => (errors[key] ? errorId(key) : undefined);
  const labelClass = "mb-1.5 block text-xs font-medium text-fg";
  const errorText = (field: FieldKey) =>
    errors[field] ? (
      <p id={errorId(field)} className="mt-1 text-[11px] leading-snug text-danger">
        {errors[field]}
      </p>
    ) : null;

  return (
    <section data-slot="contact-section" className={cn("@container w-full", className)} {...props}>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @3xl:gap-12 @3xl:py-20">
        <div>
          <SectionHeader eyebrow={eyebrow} title={title} description={description} headingAs={headingAs} />
          {channels.length > 0 && (
            <ul className="-mx-2 space-y-1">
              {channels.map((channel) => (
                <ChannelRow key={channel.id} channel={channel} />
              ))}
            </ul>
          )}
          {responseTime && (
            <p className="mt-6 inline-flex items-center gap-1.5 text-xs text-fg-muted">
              <Clock className="size-3.5" aria-hidden="true" />
              通常{responseTime}内回复
            </p>
          )}
        </div>

        <form noValidate onSubmit={submit} className="rounded-panel border border-line bg-surface p-5 @2xl:p-6">
          {state === "success" && (
            <p
              ref={statusRef}
              role="status"
              tabIndex={-1}
              className="mb-4 rounded-control border border-success/30 bg-success/5 px-3 py-2 text-xs text-success outline-none"
            >
              {responseTime ? `收到了，${responseTime}内回复你。` : "收到了。"}
            </p>
          )}
          {state === "error" && (
            <p role="alert" className="mb-4 rounded-control border border-danger/30 bg-danger/5 px-3 py-2 text-xs text-danger">
              没发出去，稍后再试一次。
            </p>
          )}

          <div className="grid gap-4 @2xl:grid-cols-2">
            <div>
              <label htmlFor={id("name")} className={labelClass}>
                称呼
              </label>
              <Input
                ref={refs.name}
                id={id("name")}
                autoComplete="name"
                value={values.name}
                onChange={set("name")}
                invalid={Boolean(errors.name)}
                aria-describedby={describe("name")}
              />
              {errorText("name")}
            </div>
            <div>
              <label htmlFor={id("email")} className={labelClass}>
                邮箱
              </label>
              <Input
                ref={refs.email}
                id={id("email")}
                type="email"
                inputMode="email"
                autoComplete="email"
                value={values.email}
                onChange={set("email")}
                invalid={Boolean(errors.email)}
                aria-describedby={describe("email")}
              />
              {errorText("email")}
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor={id("topic")} className={labelClass}>
              主题
            </label>
            <NativeSelect
              ref={refs.topic}
              id={id("topic")}
              value={values.topic}
              onChange={set("topic")}
              invalid={Boolean(errors.topic)}
              aria-describedby={describe("topic")}
            >
              <NativeSelectOption value="" disabled>
                选一个主题
              </NativeSelectOption>
              {topics.map((topic) => (
                <NativeSelectOption key={topic.value} value={topic.value}>
                  {topic.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            {errorText("topic")}
          </div>

          <div className="mt-4">
            <label htmlFor={id("message")} className={labelClass}>
              内容
            </label>
            <Textarea
              ref={refs.message}
              id={id("message")}
              minRows={4}
              maxLength={1000}
              showCount
              value={values.message}
              onChange={set("message")}
              invalid={Boolean(errors.message)}
              aria-describedby={describe("message")}
            />
            {errorText("message")}
          </div>

          <div className="mt-5 flex items-center justify-end">
            <Button type="submit" variant="dark" loading={state === "submitting"}>
              {state === "submitting" ? (
                "提交中"
              ) : (
                <>
                  {submitLabel}
                  <Send data-icon="inline-end" aria-hidden="true" />
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
