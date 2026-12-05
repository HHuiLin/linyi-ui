import { Check } from "lucide-react";
import { PRO_DELIVERY, PRO_HERO_POINTS } from "@/data/pro-sales";

/** 首屏按钮下方的三条卖点 */
export function ProHeroPoints() {
  return (
    <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-fg-secondary">
      {PRO_HERO_POINTS.map((text) => (
        <li key={text} className="inline-flex items-center gap-1.5">
          <Check aria-hidden="true" className="size-3.5 text-accent" />
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}

/** 交付方式四格 */
export function ProDeliveryGrid() {
  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-semibold tracking-tight">交付方式</h2>
      <div className="lacquer-panel grid grid-cols-1 overflow-hidden rounded-panel md:grid-cols-2">
        {PRO_DELIVERY.map((item, idx) => (
          <div
            key={item.title}
            className={`flex flex-col gap-1.5 border-line p-5 sm:p-6 ${idx % 2 === 0 ? "md:border-r" : ""} ${
              idx < PRO_DELIVERY.length - 2 ? "border-b" : idx === PRO_DELIVERY.length - 2 ? "border-b md:border-b-0" : ""
            }`}
          >
            <h3 className="text-sm font-semibold">{item.title}</h3>
            <p className="text-sm text-fg-secondary">{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
