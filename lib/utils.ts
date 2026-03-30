import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatName(firstName: string, lastName: string) {
  return `${firstName} ${lastName}`.trim();
}

export function makeMatchPair(a: string, b: string) {
  return [a, b].sort();
}

export function getInitials(firstName: string, lastName: string) {
  return `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();
}

export function unique<T>(items: T[]) {
  return Array.from(new Set(items));
}
