export type RegistrySection = "ui" | "motion" | "oriental" | "agents" | "blocks";
export type RegistryTier = "free" | "pro";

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
  isNew?: boolean;
  featuredHome?: boolean;
  dependencies: string[];
  registryDependencies: string[];
  params?: RegistryParamDef[];
  specs?: [RegistrySpecCard, RegistrySpecCard, RegistrySpecCard];
}
