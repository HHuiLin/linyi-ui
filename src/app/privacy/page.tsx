import type { Metadata } from "next";
import {
  GithubIssueLink,
  LegalDocument,
  LegalList,
  LegalSection,
} from "@/components/legal-document";

export const metadata: Metadata = {
  title: "隐私政策",
  description: "linyiui.cn 在浏览器里保存哪些信息，以及这些信息是否送到服务器。",
};

export default function PrivacyPage() {
  return (
    <LegalDocument title="隐私政策" updated="2026年11月30日">
      <p>本页适用于 linyiui.cn 的免费组件库和 Linyi Pro。网站由阿霖制作和维护。</p>

      <LegalSection title="浏览器里保存的内容">
        <p>浏览组件、复制源码、用命令行安装，都不需要账号。页面不收集姓名或邮箱。</p>
        <LegalList
          items={[
            "主题：浅色、深色和主题预设写在这台浏览器里（linyi-theme-pref、linyi-theme-preset）。",
            "音效开关写在 linyi-sound。",
            "Pro 激活码和套件只保存在当前浏览器（linyi-pro、linyi-pro-tier、linyi-pro-key），用来在这台设备上显示源码，不发送到服务器。",
            "关掉 Pro 提示后，linyi-pro-popup-until 记下 30 天内不再出现。同一次访问看过的页数记在 linyi-pages-seen，关闭页面后清除。",
          ]}
        />
      </LegalSection>

      <LegalSection title="服务器">
        <p>
          网站没有统计脚本，也不设置自己的 Cookie，没有用户数据库。打开页面时，托管服务器会看到完成传输需要的请求信息，包括 IP 地址。这些信息不写入本站。
        </p>
        <p>线上支付尚未接入。Pro 解锁在当前浏览器内完成。</p>
      </LegalSection>

      <LegalSection title="保留时间">
        <p>
          上述记录留到你清除 linyiui.cn 的网站数据，或在定价页重置激活。服务器上没有对应的用户档案，无法远程删除。
        </p>
      </LegalSection>

      <LegalSection title="变更与联系">
        <p>正文改动后，更新本页顶部的日期。</p>
        <p>
          查询或更正请到 <GithubIssueLink>GitHub 仓库</GithubIssueLink> 留言。
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
