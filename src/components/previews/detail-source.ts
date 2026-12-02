export interface DetailSource {
  targetPath: string;
  registryUrl: string;
  dependencies: string[];
  previewSnippet: string;
  /** 构建时上好色的组件源码，打开页面就能看见 */
  componentHtml: string;
  /** 复制用的原文。示例源码不放在这里，点到那一页再取 */
  componentText: string;
}
