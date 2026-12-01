"use client";

import * as React from "react";
import { motion } from "motion/react";
import { AuditLogTimelineDemo } from "@/registry/blocks/audit-log-timeline/demo";
import { BillingSubscriptionBlockDemo } from "@/registry/blocks/billing-subscription-block/demo";
import { SettingsPanel } from "@/registry/blocks/settings-panel/component";
import { TeamRbacPanelDemo } from "@/registry/blocks/team-rbac-panel/demo";
import { EASE_OUT, SPRING_SNAPPY } from "@/lib/motion";

type SectionId = "general" | "team" | "billing" | "audit";

const SECTIONS: { id: SectionId; label: string }[] = [
  { id: "general", label: "常规" },
  { id: "team", label: "成员与权限" },
  { id: "billing", label: "账单" },
  { id: "audit", label: "审计" },
];

export function WorkspaceSettingsPage() {
  const [section, setSection] = React.useState<SectionId>("general");
  const sliderId = React.useId();
  const skipEnter = React.useRef(true);
  const sectionEnter = skipEnter.current ? false : { opacity: 0 };
  if (skipEnter.current) skipEnter.current = false;

  return (
    <div className="@container min-w-0 overflow-x-clip bg-canvas text-fg">
      <div className="mx-auto grid min-w-0 max-w-6xl gap-4 px-4 py-6 @[768px]:grid-cols-[12.5rem_minmax(0,1fr)] @[768px]:px-6">
        <div className="min-w-0">
          <p className="mb-3 text-sm font-semibold">青简</p>
          <nav aria-label="设置" className="flex gap-1 overflow-x-auto @[768px]:flex-col @[768px]:overflow-visible">
            {SECTIONS.map((item) => {
              const on = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={on ? "page" : undefined}
                  onClick={() => setSection(item.id)}
                  className={`relative h-9 shrink-0 rounded-[8px] px-3 text-left text-xs @[768px]:w-full ${on ? "font-medium text-fg" : "text-fg-secondary"}`}
                >
                  {on ? (
                    <motion.span
                      layoutId={sliderId}
                      data-settings-slider=""
                      transition={SPRING_SNAPPY}
                      className="pointer-events-none absolute inset-0 rounded-[8px] bg-well"
                    />
                  ) : null}
                  <span className="relative">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <motion.div
          key={section}
          data-settings-panel=""
          initial={sectionEnter}
          animate={{ opacity: 1 }}
          transition={EASE_OUT}
          className="min-w-0"
        >
          {section === "general" ? <SettingsPanel defaultWorkspaceName="青简" /> : null}
          {section === "team" ? <TeamRbacPanelDemo /> : null}
          {section === "billing" ? <BillingSubscriptionBlockDemo /> : null}
          {section === "audit" ? <AuditLogTimelineDemo /> : null}
        </motion.div>
      </div>
    </div>
  );
}
