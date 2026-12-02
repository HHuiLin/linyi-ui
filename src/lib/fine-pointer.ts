/** 只有能悬停的精确指针才跟手。触摸屏上关掉磁吸和倾斜，避免点一下停在悬停。 */
export function isFinePointer() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );
}
