import type { Metadata } from "next";
import Link from "next/link";
import {
  GithubIssueLink,
  LegalDocument,
  LegalList,
  LegalSection,
} from "@/components/legal-document";

export const metadata: Metadata = {
  title: "退款",
  description: "Linyi Pro 套件、全量合集和整站模板的退款条件。免费组件不收费。",
};

export default function RefundsPage() {
  return (
    <LegalDocument title="退款" updated="2026年11月30日">
      <p>
        Linyi Pro 的套件、全量合集和整站模板适用本页。免费组件不收费，不涉及退款。价格见{" "}
        <Link href="/pricing" className="underline underline-offset-4 hover:text-[var(--fg-primary)]">
          定价
        </Link>
        。
      </p>

      <LegalSection title="何时可以退">
        <p>付款后即可得到完整源码，一般不退款。</p>
        <p>买到的内容无法使用，并且我无法修好时，可以退款。请在购买后 14 天内提出。</p>
      </LegalSection>

      <LegalSection title="如何提出">
        <p>
          到 <GithubIssueLink>GitHub 仓库</GithubIssueLink>{" "}
          写一条问题，附上购买时的联系方式、订单或激活码，以及不能使用的部分。我先尝试修复，几天内回复。
        </p>
        <p>线上支付尚未接入。授权目前通过激活码完成，退款退回当时的付款方式。</p>
      </LegalSection>

      <LegalSection title="退款之后">
        <LegalList
          items={[
            "对应激活码停止使用。",
            "请从项目里移除已经加入的 Pro 源码。",
            "团队授权退款后，这一单的席位一并停止。",
          ]}
        />
      </LegalSection>
    </LegalDocument>
  );
}
