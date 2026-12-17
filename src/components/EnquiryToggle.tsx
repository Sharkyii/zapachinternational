import { Check, Plus } from 'lucide-react'
import { clsx } from 'clsx'
import { useEnquiryList } from '@/lib/enquiryList'

/** Adds a product to, or removes it from, the visitor's enquiry list. */
export default function EnquiryToggle({
  name,
  category,
  variant = 'icon',
  className,
}: {
  name: string
  category: string
  variant?: 'icon' | 'button'
  className?: string
}) {
  const { has, toggle } = useEnquiryList()
  const added = has(name)
  const label = added ? `Remove ${name} from enquiry list` : `Add ${name} to enquiry list`

  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={() => toggle({ name, category })}
        aria-pressed={added}
        className={clsx('btn', added ? 'btn-primary' : 'btn-outline', className)}
      >
        {added ? <Check size={16} aria-hidden /> : <Plus size={16} aria-hidden />}
        {added ? 'Added to enquiry list' : 'Add to enquiry list'}
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggle({ name, category })
      }}
      aria-pressed={added}
      aria-label={label}
      title={added ? 'In your enquiry list' : 'Add to enquiry list'}
      className={clsx(
        'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300',
        added
          ? 'border-brass-500 bg-brass-500 text-brand-950'
          : 'border-line bg-white text-ink-soft hover:border-brass-500 hover:text-brass-700',
        className,
      )}
    >
      {added ? <Check size={16} aria-hidden /> : <Plus size={16} aria-hidden />}
    </button>
  )
}
