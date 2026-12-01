import type { Metadata } from "next";
import { BlocksShowcase } from "@/components/blocks/blocks-showcase";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "区块与整页",
  description: "按营销、SaaS、AI、东方和完整单页查看，桌面、平板和手机宽度都可以直接预览。",
};

export default function BlocksPage() {
  return (
    <>
      <div className="mx-auto max-w-[1440px] px-3 pb-16 pt-6 sm:px-6 lg:px-8">
        <BlocksShowcase />
      </div>
      <SiteFooter maxWidthClass="max-w-[1440px]" />
    </>
  );
}
