import { useCallback, useEffect, useState } from 'react'

/**
 * Products a visitor has marked for one combined quotation request ("enquiry list").
 * Kept in localStorage so it survives page changes; nothing is sent until the form is submitted.
 */
export interface EnquiryItem {
  name: string
  category: string
}

const KEY = 'zapach-enquiry-list'
const EVENT = 'zapach-enquiry-list'
export const MAX_ITEMS = 25

function read(): EnquiryItem[] {
  if (typeof window === 'undefined') return []
  try {
    const value = JSON.parse(window.localStorage.getItem(KEY) || '[]')
    return Array.isArray(value) ? value.filter((i) => i && typeof i.name === 'string').slice(0, MAX_ITEMS) : []
  } catch {
    return []
  }
}

function write(items: EnquiryItem[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(items.slice(0, MAX_ITEMS)))
  } catch {
    // Storage unavailable (private mode): the list simply is not kept
  }
  window.dispatchEvent(new Event(EVENT))
}

export function useEnquiryList() {
  const [items, setItems] = useState<EnquiryItem[]>([])

  useEffect(() => {
    const sync = () => setItems(read())
    sync()
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const has = useCallback((name: string) => items.some((i) => i.name === name), [items])

  const toggle = useCallback((item: EnquiryItem) => {
    const current = read()
    write(
      current.some((i) => i.name === item.name)
        ? current.filter((i) => i.name !== item.name)
        : [...current, item].slice(0, MAX_ITEMS),
    )
  }, [])

  const remove = useCallback((name: string) => write(read().filter((i) => i.name !== name)), [])
  const clear = useCallback(() => write([]), [])

  return { items, has, toggle, remove, clear }
}
