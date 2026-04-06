import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function safeParseInt(value: string | undefined, fallback: number) {
  const parsed = Number.parseInt(value || '', 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

export function toArray(value: unknown) {
  if (Array.isArray(value)) return value
  if (typeof value === 'string' && value.trim()) return value.split('|').map((item) => item.trim()).filter(Boolean)
  return []
}

export function previewText(value: string | null | undefined, size = 220) {
  const text = (value || '').trim()
  return text.length > size ? `${text.slice(0, size).trimEnd()}...` : text
}
