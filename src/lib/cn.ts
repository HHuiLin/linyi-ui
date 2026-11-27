import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind CSS classes safely while preserving conditional class expressions.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
