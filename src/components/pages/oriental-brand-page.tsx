"use client";

import { ArtifactCollectionWallDemo } from "@/registry/blocks/artifact-collection-wall/demo";
import { AtelierEditorialSplitDemo } from "@/registry/blocks/atelier-editorial-split/demo";
import { CraftProcessTimelineDemo } from "@/registry/blocks/craft-process-timeline/demo";
import { OrientalExhibitionHero } from "@/registry/blocks/oriental-exhibition-hero/component";
import { DuobaogeBento } from "@/registry/oriental/duobaoge-bento/component";

function jump(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function OrientalBrandPage() {
  return (
    <div className="min-w-0 overflow-x-clip bg-canvas text-fg">
      <div className="mx-auto max-w-6xl space-y-16 px-4 py-8 sm:px-6 sm:py-12">
        <OrientalExhibitionHero
          title="听雨轩"
          subtitle="小件青瓷"
          headline="釉色跟天光走"
          caption="展柜不打顶光"
          defaultScrollOpen
          primaryAction={{ label: "看工序", onClick: () => jump("page-craft") }}
          secondaryAction={{ label: "看器物", onClick: () => jump("page-wall") }}
          colophon={{
            title: "题跋",
            body: "听雨轩只做小件。釉色当天看，口沿留一圈露胎。",
            signature: "听雨轩",
            seal: "雨",
          }}
        />
        <div id="page-craft">
          <CraftProcessTimelineDemo />
        </div>
        <div id="page-wall">
          <ArtifactCollectionWallDemo />
        </div>
        <DuobaogeBento />
        <AtelierEditorialSplitDemo />
      </div>
    </div>
  );
}
