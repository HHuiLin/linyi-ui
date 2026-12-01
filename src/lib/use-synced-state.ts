"use client";

import { useState } from "react";

/**
 * 外部参数变了就跟上。
 * 按钮改过的值会留着，直到外部参数再变。
 */
export function useSyncedState<T>(prop: T) {
  const [value, setValue] = useState(prop);
  const [prev, setPrev] = useState(prop);
  if (prop !== prev) {
    setPrev(prop);
    setValue(prop);
  }
  return [value, setValue] as const;
}
