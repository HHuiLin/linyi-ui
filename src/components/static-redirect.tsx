"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function StaticRedirect({ to, label = "前往目标页面" }: { to: string; label?: string }) {
  const router = useRouter();

  useEffect(() => {
    router.replace(to);
  }, [router, to]);

  return (
    <main className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
      <meta httpEquiv="refresh" content={`0;url=${to}`} />
      <p className="text-xs text-fg-secondary">正在跳转…</p>
      <Link href={to} className="ui-btn ui-btn-default px-4 h-control-md text-xs">
        <span>{label}</span>
      </Link>
    </main>
  );
}
