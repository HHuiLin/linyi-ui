#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createDataSource } from "./data-source.mjs";
import { createServer } from "./server.mjs";

const dataSource = createDataSource();
const server = createServer({ dataSource });
const transport = new StdioServerTransport();

await server.connect(transport);
// 标准输出专用于 MCP 协议消息，运行状态只写入标准错误
console.error(`[linyi-ui-mcp] 已启动，清单来源（${dataSource.mode}）：${dataSource.location}`);
