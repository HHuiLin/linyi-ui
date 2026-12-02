"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { InstantNavContext, useInstantNav } from "@/components/site-path";
import {
  getCatalogItem,
  SECTION_META,
  type CatalogSection,
} from "@/data/catalog";
import { getPageBySlug } from "@/data/pages";
import { getTemplateBySlug } from "@/data/templates";
import { ComponentsShell } from "@/components/components-shell";
import { preloadPreview } from "@/components/previews/preload-preview";
import { normalizePathname } from "@/lib/pathname";

const SECTIONS = new Set<CatalogSection>(["ui", "motion", "oriental", "agents", "blocks"]);

type CatalogView =
  | { kind: "all" }
  | { kind: "section"; section: CatalogSection }
  | { kind: "detail"; section: CatalogSection; slug: string }
  | { kind: "charts" }
  | { kind: "sounds" }
  | { kind: "blocksSection" }
  | { kind: "blocksPage" }
  | { kind: "templates" }
  | { kind: "template"; slug: string }
  | { kind: "pricing" }
  | { kind: "pro" }
  | { kind: "page"; slug: string };

type LoaderKey =
  | "all"
  | "section"
  | "detail"
  | "charts"
  | "sounds"
  | "blocks"
  | "templates"
  | "template"
  | "pricing"
  | "pro"
  | "page";

type ViewComponent = ComponentType<Record<string, unknown>>;

const viewCache = new Map<LoaderKey, ViewComponent>();

const LOADERS: Record<LoaderKey, () => Promise<ViewComponent>> = {
  all: () => import("@/app/components/all-components-client").then((mod) => mod.AllComponentsClient as unknown as ViewComponent),
  section: () =>
    import("@/app/components/[section]/section-catalog-client").then((mod) => mod.SectionCatalogClient as unknown as ViewComponent),
  detail: () =>
    import("@/app/components/[section]/[slug]/component-detail-client").then(
      (mod) => mod.ComponentDetailClient as unknown as ViewComponent
    ),
  charts: () => import("@/app/charts/charts-client").then((mod) => mod.ChartsClient as unknown as ViewComponent),
  sounds: () => import("@/app/sounds/sounds-client").then((mod) => mod.SoundsClient as unknown as ViewComponent),
  blocks: () =>
    import("@/components/blocks-instant").then((mod) => {
      void mod.warmBlockSources();
      return mod.BlocksInstant as unknown as ViewComponent;
    }),
  templates: () => import("@/app/templates/page").then((mod) => mod.default as unknown as ViewComponent),
  template: () =>
    import("@/app/templates/[slug]/template-detail-client").then((mod) => mod.TemplateDetailClient as unknown as ViewComponent),
  pricing: () => import("@/app/pricing/page").then((mod) => mod.default as unknown as ViewComponent),
  pro: () => import("@/app/pro/page").then((mod) => mod.default as unknown as ViewComponent),
  page: () => import("@/app/pages/[slug]/page-detail-client").then((mod) => mod.PageDetailClient as unknown as ViewComponent),
};

function parseCatalogPath(pathname: string): CatalogView | null {
  const path = normalizePathname(pathname);
  if (path === "/components") return { kind: "all" };
  if (path === "/charts") return { kind: "charts" };
  if (path === "/sounds") return { kind: "sounds" };
  if (path === "/blocks") return { kind: "blocksPage" };
  if (path === "/templates") return { kind: "templates" };
  if (path === "/pricing") return { kind: "pricing" };
  if (path === "/pro") return { kind: "pro" };
  if (path.startsWith("/templates/")) {
    const slug = path.slice("/templates/".length);
    if (slug && !slug.includes("/")) return { kind: "template", slug };
  }
  if (path.startsWith("/pages/")) {
    const slug = path.slice("/pages/".length);
    if (slug && !slug.includes("/")) return { kind: "page", slug };
  }
  if (!path.startsWith("/components/")) return null;
  const parts = path.slice("/components/".length).split("/");
  if (parts.length === 1 && parts[0] === "blocks") return { kind: "blocksSection" };
  if (parts.length === 1 && SECTIONS.has(parts[0] as CatalogSection)) {
    return { kind: "section", section: parts[0] as CatalogSection };
  }
  if (parts.length === 2 && SECTIONS.has(parts[0] as CatalogSection)) {
    return { kind: "detail", section: parts[0] as CatalogSection, slug: parts[1] };
  }
  return null;
}

function loaderKey(view: CatalogView): LoaderKey {
  if (view.kind === "blocksSection" || view.kind === "blocksPage") return "blocks";
  return view.kind;
}

function toHistoryPath(path: string) {
  if (path === "/") return "/";
  return `${path}/`;
}

function titleFor(view: CatalogView) {
  if (view.kind === "all") return "全部组件";
  if (view.kind === "charts") return "图表";
  if (view.kind === "sounds") return "交互音效";
  if (view.kind === "blocksSection") return "整页与复合区块";
  if (view.kind === "blocksPage") return "区块与整页";
  if (view.kind === "templates") return "模板";
  if (view.kind === "pricing") return "定价";
  if (view.kind === "pro") return "Pro";
  if (view.kind === "section") return SECTION_META[view.section].title;
  if (view.kind === "template") return getTemplateBySlug(view.slug)?.name ?? "模板";
  if (view.kind === "page") return getPageBySlug(view.slug)?.name ?? "单页";
  return getCatalogItem(view.section, view.slug)?.name ?? "组件";
}

function warmView(view: CatalogView) {
  const key = loaderKey(view);
  if (!viewCache.has(key)) {
    LOADERS[key]()
      .then((Comp) => {
        viewCache.set(key, Comp);
      })
      .catch(() => {});
  }
  if (view.kind === "detail") preloadPreview(view.section, view.slug);
}

function pushCatalogUrl(full: string) {
  window.history.pushState(null, "", full);
}

function anchorFromEvent(event: MouseEvent) {
  const target = event.target;
  const el = target instanceof Element ? target : target instanceof Node ? target.parentElement : null;
  if (!el) return null;
  const anchor = el.closest("a");
  return anchor instanceof HTMLAnchorElement ? anchor : null;
}

function readAnchor(event: MouseEvent) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const anchor = anchorFromEvent(event);
  if (!(anchor instanceof HTMLAnchorElement)) return null;
  if (anchor.target && anchor.target !== "_self") return null;
  if (anchor.hasAttribute("download")) return null;
  const raw = anchor.getAttribute("href");
  if (!raw || raw.startsWith("#") || raw.startsWith("mailto:") || raw.startsWith("tel:")) return null;
  let url: URL;
  try {
    url = new URL(anchor.href, window.location.href);
  } catch {
    return null;
  }
  if (url.origin !== window.location.origin) return null;
  const path = normalizePathname(url.pathname);
  if (/\.(json|txt|svg|png|jpe?g|webp|gif|xml|css|js|map|ico|woff2?)$/i.test(path)) return null;
  return { path, full: `${toHistoryPath(path)}${url.search}${url.hash}` };
}

export function InstantNavProvider({ children }: { children: ReactNode }) {
  const nextPath = normalizePathname(usePathname());
  const router = useRouter();
  const [clientPath, setClientPath] = useState<string | null>(null);
  const path = clientPath ?? nextPath;
  const pathRef = useRef(path);
  const nextPathRef = useRef(nextPath);
  const pending = useRef<string | null>(null);
  const clientPathRef = useRef(clientPath);
  const scrolls = useRef(new Map<string, number>());
  pathRef.current = path;
  nextPathRef.current = nextPath;
  clientPathRef.current = clientPath;

  const open = useCallback(
    (href: string) => {
      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return false;
      }
      if (url.origin !== window.location.origin) return false;
      const pathName = normalizePathname(url.pathname);
      const full = `${toHistoryPath(pathName)}${url.search}${url.hash}`;
      const view = parseCatalogPath(pathName);
      if (pathName === pathRef.current && normalizePathname(window.location.pathname) === pathName) return true;
      scrolls.current.set(pathRef.current, window.scrollY);
      pending.current = pathName;
      if (!view) {
        if (pathName === nextPathRef.current) {
          flushSync(() => setClientPath(null));
          pending.current = null;
          return true;
        }
        router.push(full);
        return true;
      }

      warmView(view);
      const title = `${titleFor(view)} — Linyi UI`;
      flushSync(() => setClientPath(pathName));
      document.title = title;
      if (normalizePathname(window.location.pathname) !== pathName) pushCatalogUrl(full);
      if (!url.hash) window.scrollTo(0, 0);
      return true;
    },
    [router]
  );

  useEffect(() => {
    if (pending.current) {
      if (nextPath === pending.current) {
        pending.current = null;
        if (!parseCatalogPath(nextPath)) setClientPath(null);
      }
      return;
    }
    if (clientPath && nextPath !== clientPath) {
      if (parseCatalogPath(nextPath)) setClientPath(nextPath);
      else setClientPath(null);
    }
  }, [nextPath, clientPath]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (document.documentElement.dataset.preview === "true") return;
      const link = readAnchor(event);
      if (!link) return;
      event.preventDefault();
      open(link.full);
    };
    const onIntent = (event: MouseEvent) => {
      const anchor = anchorFromEvent(event);
      if (!anchor) return;
      const view = parseCatalogPath(anchor.pathname);
      if (view) warmView(view);
    };
    const onPop = (event: PopStateEvent) => {
      const pathName = normalizePathname(window.location.pathname);
      const catalog = parseCatalogPath(pathName);
      if (!catalog && !clientPathRef.current) return;
      event.stopImmediatePropagation();
      pending.current = pathName;
      setClientPath(catalog ? pathName : null);
      if (catalog) {
        const title = `${titleFor(catalog)} — Linyi UI`;
        document.title = title;
        requestAnimationFrame(() => {
          document.title = title;
        });
      }
      const y = scrolls.current.get(pathName);
      if (y != null) requestAnimationFrame(() => window.scrollTo(0, y));
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("pointerover", onIntent, true);
    window.addEventListener("popstate", onPop, true);
    const warmId = window.setTimeout(() => {
      (["all", "section", "detail", "charts", "sounds", "templates", "pricing", "pro"] as LoaderKey[]).forEach(
        (key) => {
          if (viewCache.has(key)) return;
          LOADERS[key]()
            .then((Comp) => viewCache.set(key, Comp))
            .catch(() => {});
        }
      );
    }, 400);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerover", onIntent, true);
      window.removeEventListener("popstate", onPop, true);
      window.clearTimeout(warmId);
    };
  }, [open]);

  return (
    <InstantNavContext.Provider value={{ path, driving: clientPath !== null && parseCatalogPath(clientPath) !== null, open }}>
      {children}
    </InstantNavContext.Provider>
  );
}

function useViewComponent(kind: LoaderKey | null) {
  const cached = kind ? (viewCache.get(kind) ?? null) : null;
  const [loaded, setLoaded] = useState<{ kind: LoaderKey; Comp: ViewComponent } | null>(null);
  const Comp = cached ?? (loaded && kind && loaded.kind === kind ? loaded.Comp : null);
  useEffect(() => {
    if (!kind || Comp) return;
    let cancel = false;
    LOADERS[kind]()
      .then((Loaded) => {
        viewCache.set(kind, Loaded);
        if (!cancel) setLoaded({ kind, Comp: Loaded });
      })
      .catch(() => {});
    return () => {
      cancel = true;
    };
  }, [kind, Comp]);
  return Comp;
}

function isShell(view: CatalogView) {
  return (
    view.kind === "all" ||
    view.kind === "section" ||
    view.kind === "detail" ||
    view.kind === "charts" ||
    view.kind === "sounds"
  );
}

export function InstantCatalog({ path }: { path: string }) {
  const view = parseCatalogPath(path);
  const Comp = useViewComponent(view ? loaderKey(view) : null);

  const ready =
    view && Comp ? (isShell(view) ? <ComponentsShell>{renderBody(view, Comp)}</ComponentsShell> : renderBody(view, Comp)) : null;
  const lastReady = useRef<ReactNode>(null);
  if (ready) lastReady.current = ready;
  return ready ?? lastReady.current;
}

function renderBody(view: CatalogView, Comp: ViewComponent | null) {
  if (!Comp) return null;
  if (view.kind === "all" || view.kind === "charts" || view.kind === "sounds" || view.kind === "templates" || view.kind === "pricing" || view.kind === "pro") {
    return <Comp />;
  }
  if (view.kind === "section") return <Comp rawSection={view.section} key={view.section} />;
  if (view.kind === "detail") {
    return <Comp section={view.section} slug={view.slug} demo={null} key={`${view.section}/${view.slug}`} />;
  }
  if (view.kind === "blocksSection") return <Comp variant="section" />;
  if (view.kind === "blocksPage") return <Comp variant="page" />;
  if (view.kind === "template") return <Comp slug={view.slug} key={view.slug} />;
  return <Comp slug={view.slug} key={view.slug} />;
}

export function InstantNavFrame({ children }: { children: ReactNode }) {
  const { path, driving } = useInstantNav();
  return (
    <div id="main-content">
      {driving ? <InstantCatalog path={path} /> : null}
      <Suspense fallback={null}>{driving ? <div hidden>{children}</div> : children}</Suspense>
    </div>
  );
}
