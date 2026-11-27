/**
 * 归一化站内路径：去除除根路径外的末尾斜杠，
 * 避免 `trailingSlash: true` 静态导出模式下 `usePathname()` 与目标路由比较失配。
 */
export function normalizePathname(pathname: string | null | undefined): string {
  if (!pathname) return "/";
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed || "/";
}

export function isPathActive(
  pathname: string | null | undefined,
  target: string,
  exact = false
): boolean {
  const current = normalizePathname(pathname);
  const normalizedTarget = normalizePathname(target);
  if (exact) return current === normalizedTarget;
  if (normalizedTarget === "/") return current === "/";
  return current === normalizedTarget || current.startsWith(`${normalizedTarget}/`);
}
