# @linyi-ui/mcp

Linyi UI 原生 MCP 服务。编码代理通过它检索组件、读取源码与属性契约、遵守设计规范并选择主题预设，无需自行抓取网页。

## 工具

| 工具 | 作用 | 主要参数 |
| --- | --- | --- |
| `search_components` | 按场景、中英文名称或导出符号检索组件，支持中文场景同义词（如「弹窗」「数据表格」「上传」） | `query`、`section`、`tier`、`limit` |
| `get_component` | 返回完整源码、属性契约（导出符号、属性类型、默认值）、构建期已通过类型检查的最小示例、依赖与安装命令 | `name`（注册名 / slug / 中文名 / 编号）、`includeSource`、`includeBaseUiProps` |
| `get_design_rules` | 返回文案、视觉材质、动效与性能红线、反模式清单、样式变量约束与代理接入说明 | `topic` |
| `list_presets` | 列出东方素宣、端砚黑漆、中性浅色、中性深色四套主题与三档信息密度 | `mode`、`family`、`includeVariables` |

全部工具只读，同时返回文本 JSON 与 `structuredContent` 结构化数据。

## 数据来源

服务读取构建产物 `public/r/` 下的清单文件：`registry.json`、`<slug>.json`（含 `meta.api` 属性契约）、`design-rules.json` 与 `presets.json`。

- 在仓库内运行时自动读取本地 `public/r/`，离线可用；
- 设置 `LINYI_UI_REGISTRY_DIR=/path/to/public/r` 可指定任意本地目录；
- 不在仓库内且未指定目录时，从 `https://linyiui.cn/r/` 读取线上清单，可用 `LINYI_UI_BASE_URL` 改为自建镜像；设置 `LINYI_UI_SOURCE=remote` 可在仓库内强制读取线上清单。

## 接入编码代理

先克隆仓库（需要 Node.js 18.17 及以上），并在仓库根目录执行一次 `npm install`：

```bash
git clone https://github.com/HHuiLin/linyi-ui.git
cd linyi-ui && npm install
```

以下配置中的 `/path/to/linyi-ui` 替换为实际克隆路径。

**Claude Code**

```bash
claude mcp add linyi-ui -- node /path/to/linyi-ui/packages/mcp/src/index.mjs
```

**OpenAI Codex CLI**（`~/.codex/config.toml`）

```toml
[mcp_servers.linyi-ui]
command = "node"
args = ["/path/to/linyi-ui/packages/mcp/src/index.mjs"]
```

**Google Gemini CLI**（`~/.gemini/settings.json`）与 **Cursor**（`.cursor/mcp.json`）

```json
{
  "mcpServers": {
    "linyi-ui": {
      "command": "node",
      "args": ["/path/to/linyi-ui/packages/mcp/src/index.mjs"]
    }
  }
}
```

**VS Code**（`.vscode/mcp.json`）

```json
{
  "servers": {
    "linyi-ui": {
      "type": "stdio",
      "command": "node",
      "args": ["/path/to/linyi-ui/packages/mcp/src/index.mjs"]
    }
  }
}
```

发布至 npm 后，可将 `node /path/to/.../index.mjs` 替换为 `npx -y @linyi-ui/mcp`。

## 本地验证

```bash
npm run mcp:smoke
```

该命令以 stdio 方式真实启动服务进程，依次调用 4 个工具并校验返回结构。在代码中嵌入时可直接使用 `createServer()`：

```js
import { createServer } from "@linyi-ui/mcp";
const server = createServer({ registryDir: "./public/r" });
```
