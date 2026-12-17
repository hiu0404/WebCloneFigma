import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'ecolink-search-history-v1'
const CHANGE_EVENT = 'ecolink-search-history-change'
const MAX_ITEMS = 8

function readRaw(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) || '[]'
  } catch {
    return '[]'
  }
}

function parseHistory(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw)
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === 'string' && !!item.trim()).slice(0, MAX_ITEMS)
      : []
  } catch {
    return []
  }
}

function writeHistory(items: string[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    window.dispatchEvent(new Event(CHANGE_EVENT))
  } catch {
    // Search still works when the browser blocks local storage.
  }
}

function subscribe(callback: () => void) {
  window.addEventListener(CHANGE_EVENT, callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback)
    window.removeEventListener('storage', callback)
  }
}

export function useSearchHistory(): string[] {
  const raw = useSyncExternalStore(subscribe, readRaw, () => '[]')
  return parseHistory(raw)
}

export function addSearchHistory(value: string) {
  const term = value.trim().replace(/\s+/g, ' ')
  if (!term) return
  const items = parseHistory(readRaw()).filter((item) => item.toLocaleLowerCase() !== term.toLocaleLowerCase())
  writeHistory([term, ...items].slice(0, MAX_ITEMS))
}

export function removeSearchHistory(value: string) {
  writeHistory(parseHistory(readRaw()).filter((item) => item !== value))
}

export function clearSearchHistory() {
  writeHistory([])
}
