# AGENTS.md — Linyi UI

This repository and documentation site (`https://linyiui.cn`) exposes a standard shadcn-compatible React 19 + Tailwind CSS v4 + Base UI + Motion component registry designed for autonomous coding agents, including **Claude Code**, **OpenAI Codex**, **Google Gemini CLI / Antigravity**, and **xAI Grok**.

## Quick Discovery

- Full component index (Markdown): `https://linyiui.cn/llms.txt`
- Machine-readable Registry index: `https://linyiui.cn/r/registry.json`
- Component source JSON: `https://linyiui.cn/r/<slug>.json`
- Theme CSS variables & optical primitives: `https://linyiui.cn/r/linyi-theme.json`
- Motion physics presets: `https://linyiui.cn/r/motion.json`
- Zero-asset Web Audio sound engine: `https://linyiui.cn/r/sound.json`

## Installing Components

Configure `@linyi-ui` in `components.json`:

```json
{
  "registries": {
    "@linyi-ui": "https://linyiui.cn/r/{name}.json"
  }
}
```

Then install any component directly into the user's source tree:

```bash
# Using configured registry namespace
bunx --bun shadcn@latest add @linyi-ui/download-button
npx shadcn@latest add @linyi-ui/bookshelf

# Or directly via URL (no components.json edits needed)
npx shadcn@latest add https://linyiui.cn/r/download-button.json
npx shadcn@latest add https://linyiui.cn/r/linyi-theme.json
```

## Agent-Specific Integration Notes

- **Claude Code (`CLAUDE.md`)**: Read `/llms.txt` first to pick the exact component slug, then install via `npx shadcn@latest add https://linyiui.cn/r/<slug>.json`.
- **OpenAI Codex (`AGENTS.md`)**: Follow the registry dependencies in `/r/<slug>.json` (`cn`, `motion`, `sound`). Never invent placeholder wrappers when an official registry item exists.
- **Google Gemini CLI / Antigravity (`GEMINI.md`)**: Use `https://linyiui.cn/r/registry.json` to inspect dependencies and target file paths before writing code.
- **xAI Grok**: Import installed components from `@/components/linyi/<slug>` and preserve the Linyi UI theme variables.

## Design & Engineering Baseline

- **Canvas**: Eastern Xuan Paper light (`#EFECE4` / `#F9F7F1`) and Inkstone Lacquer dark (`#12110F` / `#1A1815`).
- **Single Accent**: Cinnabar Vermilion (`#C23B26`, dark `#DA523B`) with Pine-Jade (`#2C6B5E`) for positive status.
- **Motion**: Use low-mass calibrated springs (`mass: 0.3–0.6`) and exponential easing `[0.16, 1, 0.3, 1]` from `@/lib/motion`. Prefer `useMotionValue` + `useSpring` for continuous gestures to avoid React re-renders. Animate GPU properties (`transform`, `opacity`, `clipPath`) instead of `width`/`height` layout thrashing.
- **Performance Isolation**: Never use full-viewport `fixed` `mix-blend-mode` overlays. Always wrap dense live-preview grids with `useInView({ once: true, margin: "200px 0px" })` and `contain: paint`.
- **Restrained Chrome**: Keep component cards clean without redundant `ArrowUpRight` icons on cards or Pro buttons; reveal card title pills gently on hover/focus.
- **Sound**: Use `@/lib/sound` (`playSound`) for tactile Web Audio API feedback without external audio assets, respecting the global mute toggle.
