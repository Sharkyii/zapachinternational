import { createElement, useEffect, useRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react'
import { clsx } from 'clsx'

type Variant = 'up' | 'left' | 'right' | 'zoom' | 'fade' | 'mask'

interface RevealProps extends HTMLAttributes<HTMLElement> {
  as?: keyof JSX.IntrinsicElements
  variant?: Variant
  /** Delay in milliseconds, used to stagger items in a row */
  delay?: number
  children?: ReactNode
}

/** Fades or slides its content into view the first time it is scrolled to. */
export default function Reveal({
  as = 'div',
  variant = 'up',
  delay = 0,
  className,
  style,
  children,
  ...rest
}: RevealProps) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-in')
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.classList.add('is-in')
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return createElement(
    as,
    {
      ref,
      className: clsx('reveal', className),
      'data-reveal': variant,
      style: delay ? ({ ...style, '--reveal-delay': `${delay}ms` } as CSSProperties) : style,
      ...rest,
    },
    children,
  )
}
