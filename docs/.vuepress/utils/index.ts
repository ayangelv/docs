// basic utilities library for docs and demo components
// keep it framework-agnostic and tree-shakeable

export type Nullable<T> = T | null | undefined

export function isDefined<T>(value: T | undefined | null): value is T {
  return value !== undefined && value !== null
}

export function toKebabCase(input: string): string {
  return input
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/\s+/g, '-')
    .replace(/_+/g, '-')
    .toLowerCase()
}

export function toCamelCase(input: string): string {
  return input
    .replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ''))
    .replace(/^(.)/, (m) => m.toLowerCase())
}

export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min
  if (min > max) [min, max] = [max, min]
  return Math.min(Math.max(value, min), max)
}

export function debounce<F extends (...args: any[]) => any>(fn: F, waitMs = 200) {
  let timeoutId: ReturnType<typeof setTimeout> | undefined
  const debounced = (...args: Parameters<F>) => {
    if (timeoutId) clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn(...args), waitMs)
  }
  debounced.cancel = () => {
    if (timeoutId) clearTimeout(timeoutId)
    timeoutId = undefined
  }
  return debounced as F & { cancel: () => void }
}

export function throttle<F extends (...args: any[]) => any>(fn: F, waitMs = 200) {
  let lastTime = 0
  let trailingArgs: Parameters<F> | null = null
  const throttled = (...args: Parameters<F>) => {
    const now = Date.now()
    const remaining = waitMs - (now - lastTime)
    trailingArgs = args
    if (remaining <= 0) {
      lastTime = now
      fn(...trailingArgs)
      trailingArgs = null
    } else if ((throttled as any)._timer == null) {
      ;(throttled as any)._timer = setTimeout(() => {
        lastTime = Date.now()
        if (trailingArgs) fn(...trailingArgs)
        trailingArgs = null
        clearTimeout((throttled as any)._timer)
        ;(throttled as any)._timer = null
      }, remaining)
    }
  }
  ;(throttled as any)._timer = null as ReturnType<typeof setTimeout> | null
  return throttled as F
}

export function uuid(prefix = ''): string {
  const rnd = Math.random().toString(36).slice(2)
  const time = Date.now().toString(36)
  return prefix ? `${prefix}_${time}_${rnd}` : `${time}_${rnd}`
}

export function deepClone<T>(value: T): T {
  if (value === null || typeof value !== 'object') return value
  if (Array.isArray(value)) return value.map((v) => deepClone(v)) as any
  if (value instanceof Date) return new Date(value.getTime()) as any
  if (value instanceof RegExp) return new RegExp(value.source, value.flags) as any
  const result: Record<string, any> = {}
  for (const key in value as Record<string, any>) {
    result[key] = deepClone((value as Record<string, any>)[key])
  }
  return result as T
}

export function assert(condition: unknown, message = 'Assertion failed'): asserts condition {
  if (!condition) throw new Error(message)
}

export function pick<T extends Record<string, any>, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
  const out = {} as Pick<T, K>
  for (const key of keys) if (key in obj) (out as any)[key] = obj[key]
  return out
}

export function omit<T extends Record<string, any>, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> {
  const set = new Set<keyof T>(keys)
  const out = {} as Omit<T, K>
  for (const k in obj) if (!set.has(k as K)) (out as any)[k] = obj[k]
  return out
}

export function deepMerge<T extends Record<string, any>, U extends Record<string, any>>(target: T, source: U): T & U {
  const result: any = Array.isArray(target) ? [...target] : { ...target }
  for (const key in source) {
    const sv = (source as any)[key]
    const tv = (result as any)[key]
    if (Array.isArray(sv) && Array.isArray(tv)) {
      (result as any)[key] = [...tv, ...sv]
    } else if (sv && typeof sv === 'object' && tv && typeof tv === 'object') {
      ;(result as any)[key] = deepMerge(tv, sv)
    } else {
      (result as any)[key] = deepClone(sv)
    }
  }
  return result as T & U
}

export async function sleep(ms = 0): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms))
}

export function formatDateISO(date: Date | number | string): string {
  const d = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19)
}

