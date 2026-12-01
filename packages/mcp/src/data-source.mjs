import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const DEFAULT_BASE_URL = "https://linyiui.cn";

const PACKAGE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MONOREPO_REGISTRY_DIR = path.resolve(PACKAGE_DIR, "..", "..", "public", "r");

/**
 * 清单数据源：优先读取本地目录（仓库内运行或通过 LINYI_UI_REGISTRY_DIR 指定），
 * 否则从线上站点 `${baseUrl}/r/<file>` 读取。同一进程内按文件缓存。
 *
 * 设置 LINYI_UI_SOURCE=remote（或 options.source = "remote"）可强制读取线上清单。
 *
 * @param {{ registryDir?: string, baseUrl?: string, source?: "auto" | "local" | "remote", fetch?: typeof fetch }} [options]
 */
export function createDataSource(options = {}) {
  const baseUrl = (options.baseUrl ?? process.env.LINYI_UI_BASE_URL ?? DEFAULT_BASE_URL).replace(/\/$/, "");
  const explicitDir = options.registryDir ?? process.env.LINYI_UI_REGISTRY_DIR;
  const preferred = options.source ?? process.env.LINYI_UI_SOURCE ?? "auto";
  const registryDir = preferred === "remote"
    ? null
    : explicitDir
    ? path.resolve(explicitDir)
    : existsSync(path.join(MONOREPO_REGISTRY_DIR, "registry.json"))
      ? MONOREPO_REGISTRY_DIR
      : null;
  const fetchImpl = options.fetch ?? globalThis.fetch;
  const cache = new Map();

  async function load(file) {
    if (registryDir) {
      const text = await readFile(path.join(registryDir, file), "utf8");
      return JSON.parse(text);
    }
    const url = `${baseUrl}/r/${file}`;
    const res = await fetchImpl(url, { headers: { accept: "application/json" } });
    if (!res.ok) {
      const error = new Error(`读取 ${url} 失败：HTTP ${res.status}`);
      error.status = res.status;
      throw error;
    }
    return res.json();
  }

  /**
   * 读取私有 Pro 清单。仅当配置了本地目录，或远程地址加令牌时才访问。
   * @param {string} name
   */
  async function readProFile(name) {
    if (!/^[a-z0-9-]+$/.test(name)) {
      throw new Error(`非法组件名：${name}`);
    }
    const dir = options.proRegistryDir ?? process.env.LINYI_PRO_REGISTRY_DIR;
    if (dir) {
      try {
        const text = await readFile(path.join(path.resolve(dir), `${name}.json`), "utf8");
        return JSON.parse(text);
      } catch (err) {
        if (err && err.code === "ENOENT") return null;
        throw err;
      }
    }
    const remote = options.proRegistryUrl ?? process.env.LINYI_PRO_REGISTRY_URL;
    const token = options.proToken ?? process.env.LINYI_PRO_TOKEN;
    if (remote && token) {
      const res = await fetchImpl(`${String(remote).replace(/\/$/, "")}/${name}.json`, {
        headers: { accept: "application/json", authorization: `Bearer ${token}` },
      });
      if (res.status === 404) return null;
      if (!res.ok) {
        const error = new Error(`读取私有清单失败：HTTP ${res.status}`);
        error.status = res.status;
        throw error;
      }
      return res.json();
    }
    return null;
  }

  /** @param {string} file */
  function readJson(file) {
    if (!/^[a-z0-9-]+\.json$/.test(file)) {
      return Promise.reject(new Error(`非法清单文件名：${file}`));
    }
    if (!cache.has(file)) {
      const pending = load(file).catch((err) => {
        cache.delete(file);
        throw err;
      });
      cache.set(file, pending);
    }
    return cache.get(file);
  }

  return {
    baseUrl,
    mode: registryDir ? "local" : "remote",
    location: registryDir ?? `${baseUrl}/r`,
    readJson,
    readProFile,
  };
}
