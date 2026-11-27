import React from "react";

export type SupportedAgentId = "shadcn" | "claude" | "codex" | "gemini" | "cursor";

export function ShadcnIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true" className={className}>
      <line x1="19" y1="5" x2="5" y2="19" />
      <line x1="19" y1="13" x2="13" y2="19" />
    </svg>
  );
}

export function ClaudeIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true" className={className}>
      <path d="M12 3v18M3 12h18M5.64 5.64l12.72 12.72M18.36 5.64L5.64 18.36M8.5 3.6l7 16.8M20.4 8.5l-16.8 7" />
    </svg>
  );
}

export function CodexIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M12 3.2a4.3 4.3 0 0 1 3.9 2.5 4.3 4.3 0 0 1 4.1 6.2 4.3 4.3 0 0 1-2.1 5.9 4.3 4.3 0 0 1-5.9 2.9 4.3 4.3 0 0 1-5.9-2.1 4.3 4.3 0 0 1-2.1-6.5 4.3 4.3 0 0 1 3.7-6.4A4.3 4.3 0 0 1 12 3.2Z" />
      <circle cx="12" cy="12" r="2.7" />
    </svg>
  );
}

export function GeminiIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2.2c.6 5.1 4.7 9.2 9.8 9.8-5.1.6-9.2 4.7-9.8 9.8-.6-5.1-4.7-9.2-9.8-9.8 5.1-.6 9.2-4.7 9.8-9.8Z" />
    </svg>
  );
}

export function CursorIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M12 2.6 20 7.2v9.6l-8 4.6-8-4.6V7.2l8-4.6Z" />
      <path d="M12 12 20 7.2M12 12v9.4M12 12 4 7.2" />
    </svg>
  );
}

export const SUPPORTED_AGENTS: {
  id: SupportedAgentId;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "shadcn", label: "shadcn", Icon: ShadcnIcon },
  { id: "claude", label: "Claude Code", Icon: ClaudeIcon },
  { id: "codex", label: "Codex", Icon: CodexIcon },
  { id: "gemini", label: "Gemini", Icon: GeminiIcon },
  { id: "cursor", label: "Cursor", Icon: CursorIcon },
];
