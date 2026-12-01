"use client";

import { useState } from "react";
import { KnowledgeBaseManager, type KnowledgeDocument, type RecallHit } from "./component";

const DOCS: KnowledgeDocument[] = [
  {
    id: "catalog",
    name: "器物图录.pdf",
    sizeLabel: "2.4 MB",
    status: "ready",
    progress: 1,
    chunks: [
      { id: "c1", text: "汝窑天青釉洗，口径约一掌，釉面匀净。", tokens: 18 },
      { id: "c2", text: "口沿一圈露褐色胎，底部支钉痕细而疏。", tokens: 18 },
    ],
  },
  {
    id: "kiln",
    name: "窑温记录.md",
    sizeLabel: "18 KB",
    status: "indexing",
    progress: 0.62,
    chunks: [],
  },
  {
    id: "scan",
    name: "损坏扫描件.pdf",
    sizeLabel: "8.1 MB",
    status: "error",
    error: "文件无法读取，请换一份再试",
    chunks: [],
  },
];

export function KnowledgeBaseManagerDemo({ compact = false }: { compact?: boolean }) {
  const [docs, setDocs] = useState(DOCS);
  const [active, setActive] = useState(DOCS[0].id);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<RecallHit[]>([]);

  const search = (text: string) => {
    if (!text) {
      setHits([]);
      return;
    }
    const next = docs.flatMap((doc) =>
      (doc.chunks ?? [])
        .filter((chunk) => chunk.text.includes(text))
        .map((chunk) => ({
          id: `${doc.id}-${chunk.id}`,
          documentName: doc.name,
          score: 0.86,
          text: chunk.text,
        }))
    );
    setHits(next);
  };

  return (
    <KnowledgeBaseManager
      documents={compact ? docs.slice(0, 2) : docs}
      activeId={active}
      onActiveChange={setActive}
      query={query}
      onQueryChange={setQuery}
      hits={hits}
      onSearch={search}
      onFilesAdded={(files) => {
        setDocs((prev) => [
          ...files.map((file, index) => ({
            id: `upload-${prev.length + index}`,
            name: file.name,
            sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
            status: "queued" as const,
            progress: 0,
            chunks: [],
          })),
          ...prev,
        ]);
      }}
    />
  );
}
