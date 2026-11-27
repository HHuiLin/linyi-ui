import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export default function NotFound() {
  return (
    <main className="max-w-xl mx-auto px-4 sm:px-6 py-24">
      <div className="specimen-panel p-6 sm:p-8 text-center space-y-5">
        <div className="font-mono-num text-xs text-fg-muted">404</div>
        <h1 className="text-2xl font-semibold tracking-tight">页面不存在</h1>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <Link href="/" className="ui-btn ui-btn-solid px-5 h-control-md text-xs">
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>返回首页</span>
          </Link>
          <Link href="/components/ui" className="ui-btn ui-btn-default px-5 h-control-md text-xs">
            <span>组件目录</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
          <Link href="/pricing" className="ui-btn ui-btn-default px-5 h-control-md text-xs">
            <span>定价</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
