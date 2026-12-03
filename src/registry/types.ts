export type RegistrySection = "ui" | "motion" | "oriental" | "agents" | "blocks";
export type RegistryTier = "free" | "pro";
export type BlockCategory = "marketing" | "saas" | "ai" | "oriental";
export type PreviewStageWidth = "narrow" | "card" | "wide";

export interface RegistryParamDef {
  key: string;
  label: string;
  type: "range" | "select" | "toggle";
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: { value: string; label: string }[];
  defaultValue: number | string | boolean;
}

export interface RegistrySpecCard {
  label: string;
  content: string;
}

export interface RegistryMeta {
  slug: string;
  registryName?: string;
  section: RegistrySection;
  code: string;
  name: string;
  summary: string;
  tier: RegistryTier;
  /** 仅 section === "blocks" 必填，用于区块页按场景分组 */
  blockCategory?: BlockCategory;
  /** 预览舞台宽度。未填时按分区与控件尺寸回退 */
  stageWidth?: PreviewStageWidth;
  /** 上线日期，形如 2026-12-03。「新」和首页后排、更新记录都按它算 */
  since: string;
  featuredHome?: boolean;
  dependencies: string[];
  registryDependencies: string[];
  params?: RegistryParamDef[];
  specs?: [RegistrySpecCard, RegistrySpecCard, RegistrySpecCard];
}
