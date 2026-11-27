import { ComponentsShell } from "@/components/components-shell";

export default function ComponentsLayout({ children }: { children: React.ReactNode }) {
  return <ComponentsShell>{children}</ComponentsShell>;
}
