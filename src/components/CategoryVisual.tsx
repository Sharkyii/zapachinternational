import { Citrus, Droplets, Flame, Flower2, Sprout, Wheat, type LucideIcon } from 'lucide-react'
import { clsx } from 'clsx'
import { CATEGORIES, CategorySlug } from '@/config/categories'
import Photo from './Photo'

const ICONS: Record<CategorySlug, LucideIcon> = {
  'essential-oils': Droplets,
  oleoresins: Flame,
  flavours: Citrus,
  fragrances: Flower2,
  'carrier-oils': Sprout,
  'natural-powders': Wheat,
}

interface Props {
  slug: CategorySlug
  /** Optional label shown in the tile (e.g. product name); defaults to the category number */
  label?: string
  className?: string
  size?: 'sm' | 'lg'
  /** Hide the text label (e.g. on product cards, where the name is shown below) */
  hideLabel?: boolean
  /** Always show the designed tile, even when the category has a photograph (used for individual products) */
  tile?: boolean
  /** Display width hint for the photograph */
  sizes?: string
}

/**
 * Designed placeholder for categories/products without their own photograph.
 * Shows the category photo instead when one is configured in categories.ts.
 */
export default function CategoryVisual({ slug, label, className, size = 'sm', hideLabel, tile, sizes }: Props) {
  const index = CATEGORIES.findIndex((c) => c.slug === slug)
  const category = CATEGORIES[index]
  const Icon = ICONS[slug]

  if (category?.photo && !tile) {
    return (
      <Photo
        name={category.photo}
        decorative
        sizes={sizes ?? '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'}
        className={clsx('img-zoom h-full w-full', className)}
      />
    )
  }

  return (
    <div
      className={clsx(
        'relative flex h-full w-full items-center justify-center overflow-hidden bg-brand-900',
        className,
      )}
    >
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.08]"
        style={{ backgroundImage: 'repeating-linear-gradient(135deg, #ffffff 0 1px, transparent 1px 18px)' }}
      />
      <div aria-hidden className="absolute inset-4 border border-brass-500/30" />
      <div className="relative flex flex-col items-center text-center">
        <Icon size={size === 'lg' ? 52 : 38} strokeWidth={1.1} className="text-brass-300" aria-hidden />
        {!hideLabel && (
          <span
            className={clsx(
              'mt-4 px-6 font-serif text-white/90',
              size === 'lg' ? 'text-2xl' : 'text-sm uppercase tracking-[0.22em]',
            )}
          >
            {label || `${String(index + 1).padStart(2, '0')} · ${category?.title}`}
          </span>
        )}
      </div>
    </div>
  )
}
