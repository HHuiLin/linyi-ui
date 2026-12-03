/**
 * 属性契约提取器：基于 TypeScript 编译器接口，解析每个组件源码导出的符号、属性类型、默认值与说明，
 * 并为主组件生成一段经过类型检查的最小可编译示例。由 scripts/build-registry.ts 在构建时调用。
 */
import path from "node:path";
import ts from "typescript";

import type {
  ApiComponent,
  ApiExport,
  ApiInherited,
  ApiProp,
  ComponentApi,
} from "../src/registry/api-types.ts";

export type { ApiComponent, ApiExport, ApiInherited, ApiProp, ComponentApi };

export interface ExtractTarget {
  key: string;
  section: string;
  slug: string;
  registryName: string;
  componentFile: string;
}

const TYPE_FLAGS =
  ts.TypeFormatFlags.NoTruncation |
  ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope |
  ts.TypeFormatFlags.WriteArrowStyleSignature;

const MAX_TYPE_LENGTH = 140;

function toPascal(slug: string): string {
  return slug
    .split("-")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join("");
}

function truncate(text: string, max = MAX_TYPE_LENGTH): string {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

function firstSentence(text: string): string | undefined {
  const flat = text.replace(/\s+/g, " ").trim();
  if (!flat) return undefined;
  const match = flat.match(/^(.+?[。.!?！？])(\s|$)/);
  return truncate(match ? match[1] : flat, 200);
}

function classifyDeclarationFile(fileName: string, root: string): "own" | "base-ui" | "react-dom" | "motion" | "other" {
  const normalized = fileName.split(path.sep).join("/");
  if (!normalized.includes("/node_modules/")) {
    return normalized.startsWith(root.split(path.sep).join("/")) ? "own" : "other";
  }
  if (normalized.includes("/node_modules/@base-ui/")) return "base-ui";
  if (normalized.includes("/node_modules/@types/react")) return "react-dom";
  if (/\/node_modules\/(motion|framer-motion|motion-dom|motion-utils)\//.test(normalized)) return "motion";
  if (normalized.includes("/node_modules/class-variance-authority/")) return "own";
  if (normalized.includes("/node_modules/typescript/lib/")) return "react-dom";
  return "other";
}

/** 读取组件函数第一个参数解构模式中的默认值：({ size = "md" }) => size: "md" */
function collectDestructuredDefaults(decl: ts.Node | undefined): Map<string, string> {
  const defaults = new Map<string, string>();
  if (!decl) return defaults;
  let fn: ts.SignatureDeclaration | undefined;
  if (ts.isFunctionDeclaration(decl) || ts.isArrowFunction(decl) || ts.isFunctionExpression(decl)) {
    fn = decl;
  } else if (ts.isVariableDeclaration(decl) && decl.initializer) {
    let init: ts.Expression = decl.initializer;
    // 解包 React.memo(...) / forwardRef(...) 等调用
    while (ts.isCallExpression(init) && init.arguments.length > 0) {
      init = init.arguments[0];
    }
    if (ts.isArrowFunction(init) || ts.isFunctionExpression(init)) fn = init;
  }
  const param = fn?.parameters[0];
  if (!param || !ts.isObjectBindingPattern(param.name)) return defaults;
  for (const el of param.name.elements) {
    if (!el.initializer || el.dotDotDotToken) continue;
    const key = el.propertyName
      ? el.propertyName.getText()
      : ts.isIdentifier(el.name)
        ? el.name.text
        : undefined;
    if (key) defaults.set(key, truncate(el.initializer.getText(), 80));
  }
  return defaults;
}

/** 读取同文件内所有 cva(...) 调用的 defaultVariants，作为变体属性默认值的兜底来源 */
function collectCvaDefaults(sourceFile: ts.SourceFile): Map<string, string> {
  const defaults = new Map<string, string>();
  const visit = (node: ts.Node) => {
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === "cva" &&
      node.arguments[1] &&
      ts.isObjectLiteralExpression(node.arguments[1])
    ) {
      for (const prop of node.arguments[1].properties) {
        if (
          ts.isPropertyAssignment(prop) &&
          prop.name.getText() === "defaultVariants" &&
          ts.isObjectLiteralExpression(prop.initializer)
        ) {
          for (const dv of prop.initializer.properties) {
            if (ts.isPropertyAssignment(dv)) {
              const name = dv.name.getText().replace(/^["']|["']$/g, "");
              if (!defaults.has(name)) defaults.set(name, dv.initializer.getText());
            }
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return defaults;
}

function isJsxLikeReturn(checker: ts.TypeChecker, sig: ts.Signature): boolean {
  const ret = checker.typeToString(checker.getReturnTypeOfSignature(sig), undefined, TYPE_FLAGS);
  return /Element|ReactNode|ReactElement|ReactPortal|null/.test(ret);
}

function displayType(checker: ts.TypeChecker, type: ts.Type, optional: boolean): string {
  let text = checker.typeToString(type, undefined, TYPE_FLAGS);
  if (optional) {
    text = text.replace(/ \| undefined$/, "").replace(/^undefined \| /, "");
  }
  return truncate(text);
}

interface PlaceholderContext {
  checker: ts.TypeChecker;
}

/** 为必填属性生成占位值，生成后的示例再整体经过一次类型检查 */
function placeholderFor(ctx: PlaceholderContext, name: string, type: ts.Type): string {
  const { checker } = ctx;
  if (type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) {
    return name === "value" ? `"overview"` : `"示例"`;
  }
  const nonNullable = checker.getNonNullableType(type);
  if (nonNullable.isUnion()) {
    const literal = nonNullable.types.find((t) => t.isStringLiteral() || t.isNumberLiteral());
    if (literal?.isStringLiteral()) return `"${literal.value}"`;
    if (literal?.isNumberLiteral()) return `{${literal.value}}`;
    if (nonNullable.types.some((t) => t.flags & ts.TypeFlags.String)) return `"示例"`;
  }
  if (nonNullable.isStringLiteral()) return `"${nonNullable.value}"`;
  if (nonNullable.flags & ts.TypeFlags.StringLike) return `"示例"`;
  if (nonNullable.flags & ts.TypeFlags.NumberLike) return "{0}";
  if (nonNullable.flags & ts.TypeFlags.BooleanLike) return "{false}";
  const signatures = nonNullable.getCallSignatures();
  if (signatures.length > 0) {
    const ret = checker.getNonNullableType(checker.getReturnTypeOfSignature(signatures[0]));
    if (ret.flags & ts.TypeFlags.Void) return "{() => {}}";
    if (ret.flags & ts.TypeFlags.StringLike) return `{() => "示例"}`;
    const raw = checker.getReturnTypeOfSignature(signatures[0]);
    if (raw.isUnion() && raw.types.some((t) => t.flags & ts.TypeFlags.Void)) return "{() => {}}";
    if (ret.isUnion() && ret.types.some((t) => t.flags & ts.TypeFlags.StringLike)) return `{() => "示例"}`;
    if (ret.flags & ts.TypeFlags.NumberLike) return "{() => 0}";
    if (ret.flags & ts.TypeFlags.BooleanLike) return "{() => false}";
    return "{() => null}";
  }
  if (checker.isArrayType(nonNullable) || checker.isTupleType(nonNullable)) return "{[]}";
  const text = checker.typeToString(nonNullable);
  if (/ReactNode|ReactElement|Element/.test(text)) return `{"示例内容"}`;
  if (name === "children") return `{"示例内容"}`;
  return "{{} as never}";
}

function extractPropsForSignature(
  checker: ts.TypeChecker,
  root: string,
  sourceFile: ts.SourceFile,
  sig: ts.Signature,
  destructured: Map<string, string>,
  cvaDefaults: Map<string, string>
): { props: ApiProp[]; inherited: ApiInherited[]; acceptsRef: boolean; propsType: ts.Type | null } {
  const param = sig.getParameters()[0];
  if (!param) return { props: [], inherited: [], acceptsRef: false, propsType: null };
  const propsType = checker.getTypeOfSymbolAtLocation(param, sourceFile);
  const own: ApiProp[] = [];
  const baseUi: ApiProp[] = [];
  const inheritedCount = { "react-dom": 0, motion: 0, other: 0 };
  let acceptsRef = false;

  for (const prop of checker.getPropertiesOfType(propsType)) {
    const name = prop.getName();
    if (name === "ref") {
      acceptsRef = true;
      continue;
    }
    if (name === "key") continue;
    const decls = prop.getDeclarations() ?? [];
    const origin = decls.length
      ? classifyDeclarationFile(decls[0].getSourceFile().fileName, root)
      : "own";
    // Base UI 的 className / style 均支持按状态传函数，与原生同名属性用法一致，不重复列出
    if (origin === "base-ui" && (name === "className" || name === "style")) {
      inheritedCount["react-dom"] += 1;
      continue;
    }
    if (origin === "react-dom" || origin === "motion" || origin === "other") {
      inheritedCount[origin] += 1;
      continue;
    }
    const optional = (prop.flags & ts.SymbolFlags.Optional) !== 0;
    const type = checker.getTypeOfSymbolAtLocation(prop, sourceFile);
    const doc = ts.displayPartsToString(prop.getDocumentationComment(checker));
    const docDefault = prop
      .getJsDocTags(checker)
      .find((t) => t.name === "default" || t.name === "defaultValue");
    const defaultValue =
      destructured.get(name) ??
      cvaDefaults.get(name) ??
      (docDefault ? truncate(ts.displayPartsToString(docDefault.text), 80) : undefined);
    const entry: ApiProp = {
      name,
      type: displayType(checker, type, optional),
      required: !optional,
      source: origin === "base-ui" ? "base-ui" : "own",
    };
    if (defaultValue !== undefined && defaultValue !== "") entry.defaultValue = defaultValue;
    const description = firstSentence(doc);
    if (description) entry.description = description;
    (origin === "base-ui" ? baseUi : own).push(entry);
  }

  baseUi.sort((a, b) => a.name.localeCompare(b.name, "en"));
  const inherited: ApiInherited[] = (["react-dom", "motion", "other"] as const)
    .filter((k) => inheritedCount[k] > 0)
    .map((k) => ({ from: k, count: inheritedCount[k] }));
  return { props: [...own, ...baseUi], inherited, acceptsRef, propsType };
}

function requiredAttrs(
  ctx: PlaceholderContext,
  propsType: ts.Type | null
): { attrs: string[]; children: string | null } {
  const attrs: string[] = [];
  let children: string | null = null;
  if (!propsType) return { attrs, children };
  for (const prop of ctx.checker.getPropertiesOfType(propsType)) {
    if (prop.flags & ts.SymbolFlags.Optional) continue;
    const name = prop.getName();
    if (name === "ref" || name === "key") continue;
    const decl = prop.valueDeclaration ?? prop.getDeclarations()?.[0];
    const type = decl
      ? ctx.checker.getTypeOfSymbolAtLocation(prop, decl)
      : ctx.checker.getDeclaredTypeOfSymbol(prop);
    const value = placeholderFor(ctx, name, type);
    if (name === "children") {
      children = value.startsWith('{"') ? value.slice(2, -2) : value;
    } else {
      attrs.push(`${name}=${value}`);
    }
  }
  return { attrs, children };
}

function renderElement(
  ctx: PlaceholderContext,
  name: string,
  propsType: ts.Type | null,
  children: string | null,
  indent: string
): string {
  const req = requiredAttrs(ctx, propsType);
  const attrText = req.attrs.length ? ` ${req.attrs.join(" ")}` : "";
  const inner = children ?? req.children;
  if (!inner) return `${indent}<${name}${attrText} />`;
  if (inner.includes("\n") || inner.startsWith(" ")) return `${indent}<${name}${attrText}>\n${inner}\n${indent}</${name}>`;
  return `${indent}<${name}${attrText}>${inner}</${name}>`;
}

/** 生成若干候选示例（复合骨架优先、单组件兜底），由类型检查选出第一个可编译的版本 */
function buildExampleCandidates(
  ctx: PlaceholderContext,
  primary: ApiComponent | undefined,
  propsTypes: Map<string, ts.Type | null>,
  importPath: string,
  companions: string[]
): string[] {
  if (!primary) {
    return [
      `// 该文件不导出 React 组件，请直接按导出符号调用。\nimport * as Linyi from "${importPath}";\n\nexport const api = Linyi;\n`,
    ];
  }
  const P = primary.name;
  const wrap = (names: string[], body: string) =>
    `import { ${names.join(", ")} } from "${importPath}";\n\nexport function Example() {\n  return (\n${body}\n  );\n}\n`;
  const candidates: string[] = [];
  const has = (n: string) => companions.includes(n);
  // 条目容器模式：AccordionItem 包裹 Trigger 与 Content（区别于菜单类 Content 内放 Item）
  const itemPanel = [`${P}Content`, `${P}Panel`].find(has);
  if (/Accordion|Collapsible/.test(P) && has(`${P}Item`) && has(`${P}Trigger`) && itemPanel) {
    const item = renderElement(
      ctx,
      `${P}Item`,
      propsTypes.get(`${P}Item`) ?? null,
      [
        renderElement(ctx, `${P}Trigger`, propsTypes.get(`${P}Trigger`) ?? null, "常见问题", "        "),
        renderElement(ctx, itemPanel, propsTypes.get(itemPanel) ?? null, "回答内容", "        "),
      ].join("\n"),
      "      "
    );
    candidates.push(wrap([P, `${P}Item`, `${P}Trigger`, itemPanel], renderElement(ctx, P, propsTypes.get(P) ?? null, item, "    ")));
  }
  const listName = has(`${P}List`) ? `${P}List` : undefined;
  const tabName = [`${P}Trigger`, `${P}Tab`].find(has);
  const panelName = [`${P}Panel`, `${P}Content`].find(has);
  if (listName && tabName && panelName) {
    const body = renderElement(
      ctx,
      P,
      propsTypes.get(P) ?? null,
      [
        renderElement(ctx, listName, propsTypes.get(listName) ?? null, renderElement(ctx, tabName, propsTypes.get(tabName) ?? null, "概览", "        "), "      "),
        renderElement(ctx, panelName, propsTypes.get(panelName) ?? null, "概览内容", "      "),
      ].join("\n"),
      "    "
    );
    candidates.push(wrap([P, listName, tabName, panelName], body));
  }
  const contentName = [`${P}Content`, `${P}Popup`, `${P}Panel`].find(has);
  if (has(`${P}Trigger`) && contentName) {
    const parts: string[] = [renderElement(ctx, `${P}Trigger`, propsTypes.get(`${P}Trigger`) ?? null, "打开", "      ")];
    const contentInner: string[] = [];
    if (has(`${P}Title`)) contentInner.push(renderElement(ctx, `${P}Title`, propsTypes.get(`${P}Title`) ?? null, "标题", "        "));
    if (has(`${P}Description`)) contentInner.push(renderElement(ctx, `${P}Description`, propsTypes.get(`${P}Description`) ?? null, "说明文字", "        "));
    if (has(`${P}Item`)) contentInner.push(renderElement(ctx, `${P}Item`, propsTypes.get(`${P}Item`) ?? null, "选项一", "        "));
    const used = [P, `${P}Trigger`, contentName, ...[`${P}Title`, `${P}Description`, `${P}Item`].filter(has)];
    parts.push(
      renderElement(ctx, contentName, propsTypes.get(contentName) ?? null, contentInner.length ? contentInner.join("\n") : "内容", "      ")
    );
    candidates.push(wrap(used, renderElement(ctx, P, propsTypes.get(P) ?? null, parts.join("\n"), "    ")));
  }
  const comment = companions.length
    ? `// 组合部件：${companions.join("、")}，完整组合方式参见组件详情页演示源码。\n`
    : "";
  candidates.push(comment + wrap([P], renderElement(ctx, P, propsTypes.get(P) ?? null, null, "    ")));
  return candidates;
}

export function extractRegistryApi(root: string, targets: ExtractTarget[]): Record<string, ComponentApi> {
  const configPath = path.join(root, "tsconfig.json");
  const configFile = ts.readConfigFile(configPath, ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, root);
  const options: ts.CompilerOptions = {
    ...parsed.options,
    noEmit: true,
    incremental: false,
    tsBuildInfoFile: undefined,
    plugins: undefined,
  };

  const rootNames = targets.map((t) => t.componentFile);
  const program = ts.createProgram({ rootNames, options });
  const checker = program.getTypeChecker();
  const ctx: PlaceholderContext = { checker };

  const results: Record<string, ComponentApi> = {};
  const exampleFiles = new Map<string, { key: string; index: number; text: string }>();
  const pendingExamples = new Map<string, string[]>();

  for (const target of targets) {
    const sourceFile = program.getSourceFile(target.componentFile);
    if (!sourceFile) throw new Error(`[api] 无法读取 ${target.componentFile}`);
    const moduleSymbol = checker.getSymbolAtLocation(sourceFile);
    const exportSymbols = moduleSymbol ? checker.getExportsOfModule(moduleSymbol) : [];
    const cvaDefaults = collectCvaDefaults(sourceFile);

    const exportsList: ApiExport[] = [];
    const components: ApiComponent[] = [];
    const propsTypes = new Map<string, ts.Type | null>();

    for (const sym of exportSymbols) {
      const name = sym.getName();
      const resolved = sym.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(sym) : sym;
      const isValue = (resolved.flags & ts.SymbolFlags.Value) !== 0;
      if (!isValue) {
        exportsList.push({ name, kind: "type" });
        continue;
      }
      const type = checker.getTypeOfSymbolAtLocation(sym, sourceFile);
      const signatures = type.getCallSignatures();
      const isComponent =
        /^[A-Z]/.test(name) && signatures.length > 0 && signatures.some((s) => isJsxLikeReturn(checker, s));
      if (isComponent) {
        const localDecl = sym.getDeclarations()?.[0];
        const destructured = collectDestructuredDefaults(localDecl);
        const sig = signatures.find((s) => isJsxLikeReturn(checker, s)) ?? signatures[0];
        const { props, inherited, acceptsRef, propsType } = extractPropsForSignature(
          checker,
          root,
          sourceFile,
          sig,
          destructured,
          cvaDefaults
        );
        const doc = firstSentence(ts.displayPartsToString(sym.getDocumentationComment(checker)));
        const component: ApiComponent = { name, props, inherited, acceptsRef };
        if (doc) component.description = doc;
        components.push(component);
        propsTypes.set(name, propsType);
        exportsList.push({ name, kind: "component" });
      } else if (signatures.length > 0) {
        exportsList.push({ name, kind: /Variants$/.test(name) ? "variants" : "function" });
      } else {
        exportsList.push({ name, kind: "constant" });
      }
    }

    const pascal = toPascal(target.slug);
    const primary =
      components.find((c) => c.name === pascal) ??
      components.find((c) => c.name.startsWith(pascal)) ??
      components[0];
    const companions = primary
      ? components
          .filter((c) => c.name !== primary.name && c.name.startsWith(primary.name))
          .map((c) => c.name)
          .slice(0, 8)
      : [];
    const consumerImport = `@/components/linyi/${target.registryName}`;
    const internalImport = `@/registry/${target.section}/${target.slug}/component`;
    const candidates = buildExampleCandidates(ctx, primary, propsTypes, consumerImport, companions);
    candidates.forEach((candidate, index) => {
      const exampleFile = path.join(root, "src", "__api_examples__", `${target.registryName}.${index}.tsx`);
      exampleFiles.set(exampleFile, {
        key: target.key,
        index,
        text: candidate.replace(consumerImport, internalImport),
      });
    });
    pendingExamples.set(target.key, candidates);

    results[target.key] = {
      exports: exportsList,
      components,
      primary: primary?.name ?? null,
      example: candidates[candidates.length - 1],
      exampleVerified: false,
    };
  }

  // 第二轮：在内存中挂载全部最小示例并复用首轮程序做类型检查，确认示例真实可编译
  const baseHost = ts.createCompilerHost(options);
  const host: ts.CompilerHost = {
    ...baseHost,
    fileExists: (f) => exampleFiles.has(path.resolve(f)) || baseHost.fileExists(f),
    readFile: (f) => exampleFiles.get(path.resolve(f))?.text ?? baseHost.readFile(f),
    getSourceFile: (f, lang, onError, shouldCreate) => {
      const virtual = exampleFiles.get(path.resolve(f));
      if (virtual) return ts.createSourceFile(f, virtual.text, lang, true, ts.ScriptKind.TSX);
      return baseHost.getSourceFile(f, lang, onError, shouldCreate);
    },
  };
  const verifyProgram = ts.createProgram({
    rootNames: [...rootNames, ...exampleFiles.keys()],
    options,
    host,
    oldProgram: program,
  });
  const passed = new Map<string, number>();
  const lastError = new Map<string, string>();
  for (const [file, { key, index }] of exampleFiles) {
    const sf = verifyProgram.getSourceFile(file);
    if (!sf) continue;
    const diagnostics = verifyProgram.getSemanticDiagnostics(sf);
    if (diagnostics.length === 0) {
      const prev = passed.get(key);
      if (prev === undefined || index < prev) passed.set(key, index);
    } else {
      lastError.set(key, ts.flattenDiagnosticMessageText(diagnostics[0].messageText, " "));
    }
  }
  const failures: string[] = [];
  for (const [key, candidates] of pendingExamples) {
    const index = passed.get(key);
    if (index !== undefined) {
      results[key].example = candidates[index];
      results[key].exampleVerified = true;
    } else {
      failures.push(`${key}: ${lastError.get(key) ?? "未知错误"}`);
    }
  }
  if (failures.length > 0) {
    console.warn(`[api] ${failures.length} 个最小示例未通过类型检查：\n  ${failures.join("\n  ")}`);
  }
  return results;
}
