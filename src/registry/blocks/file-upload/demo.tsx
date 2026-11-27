"use client";

import { FileUpload } from "./component";

export interface FileUploadDemoProps {
  compact?: boolean;
}

export function FileUploadDemo({ compact = false }: FileUploadDemoProps) {
  return <FileUpload compact={compact} />;
}
