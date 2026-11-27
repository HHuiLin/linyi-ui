/**
 * 组件属性契约类型：由 scripts/extract-api.ts 在构建时基于 TypeScript 编译器接口自动生成，
 * 供组件详情页接口表、/llms-full.txt、public/r/registry-api.json 与 MCP 服务共同消费。
 */

export type ApiExportKind = "component" | "function" | "variants" | "constant" | "type";

export interface ApiExport {
  name: string;
  kind: ApiExportKind;
}

export type ApiPropSource = "own" | "base-ui";

export interface ApiProp {
  name: string;
  type: string;
  required: boolean;
  defaultValue?: string;
  description?: string;
  source: ApiPropSource;
}

export interface ApiInherited {
  /** 继承来源：React DOM 原生属性 / Motion 动画属性 / 其他依赖 */
  from: "react-dom" | "motion" | "other";
  count: number;
}

export interface ApiComponent {
  name: string;
  description?: string;
  props: ApiProp[];
  inherited: ApiInherited[];
  acceptsRef: boolean;
}

export interface ComponentApi {
  exports: ApiExport[];
  components: ApiComponent[];
  primary: string | null;
  example: string;
  exampleVerified: boolean;
}

