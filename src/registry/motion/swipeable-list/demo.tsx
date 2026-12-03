"use client";

import * as React from "react";
import { Archive, BellOff, Check, Pin, Trash2 } from "lucide-react";
import { SwipeableList, type SwipeableListItem } from "./component";

interface Mail {
  id: string;
  from: string;
  subject: string;
  time: string;
}

const MAILS: Mail[] = [
  { id: "m1", from: "沈砚秋", subject: "周五评审的议程已更新", time: "09:12" },
  { id: "m2", from: "设计组", subject: "令牌命名再对一次", time: "昨天" },
  { id: "m3", from: "陆知远", subject: "新组件的读屏文案请看一下", time: "周二" },
  { id: "m4", from: "系统通知", subject: "本周构建全部通过", time: "周一" },
];

function initials(name: string) {
  return name.slice(0, 1);
}

export interface SwipeableListDemoProps {
  fullSwipe?: boolean;
  compact?: boolean;
}

export function SwipeableListDemo({ fullSwipe = true, compact = false }: SwipeableListDemoProps) {
  const [mails, setMails] = React.useState(compact ? MAILS.slice(0, 3) : MAILS);
  const remove = (id: string) => setMails((list) => list.filter((mail) => mail.id !== id));

  const items: SwipeableListItem[] = mails.map((mail) => ({
    id: mail.id,
    title: mail.from,
    description: mail.subject,
    meta: mail.time,
    leading: (
      <span aria-hidden="true" className="grid size-9 place-items-center rounded-pill bg-well font-serif text-sm text-fg-secondary">
        {initials(mail.from)}
      </span>
    ),
    leftActions: [
      { id: "read", label: "标为已读", icon: <Check />, tone: "accent" },
      { id: "pin", label: "置顶", icon: <Pin /> },
    ],
    rightActions: [
      { id: "delete", label: "删除", icon: <Trash2 />, tone: "danger", onClick: () => remove(mail.id) },
      { id: "archive", label: "归档", icon: <Archive />, onClick: () => remove(mail.id) },
      { id: "mute", label: "免打扰", icon: <BellOff /> },
    ],
  }));

  return (
    <div className="w-full max-w-sm">
      <SwipeableList items={items} fullSwipe={fullSwipe} />
      {mails.length === 0 ? (
        <button
          type="button"
          className="mt-3 text-xs text-fg-muted underline-offset-4 hover:text-fg hover:underline"
          onClick={() => setMails(compact ? MAILS.slice(0, 3) : MAILS)}
        >
          恢复邮件
        </button>
      ) : null}
    </div>
  );
}
