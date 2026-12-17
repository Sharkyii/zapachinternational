import Link from 'next/link'
import { useRouter } from 'next/router'
import { ClipboardList, X } from 'lucide-react'
import { useEnquiryList } from '@/lib/enquiryList'

/** Floating summary of the enquiry list, shown once the visitor has added a product. */
export default function EnquiryBar() {
  const { items, clear } = useEnquiryList()
  const router = useRouter()
  if (items.length === 0 || router.pathname === '/request-quote') return null

  return (
    <div className="rise fixed bottom-5 left-4 z-30 flex max-w-[calc(100vw-7rem)] items-center gap-1 rounded-full bg-brand-950 py-1.5 pl-4 pr-1.5 text-white shadow-[0_12px_32px_-8px_rgba(20,18,16,0.55)] sm:left-6">
      <ClipboardList size={18} className="shrink-0 text-brass-300" aria-hidden />
      <span className="ml-1.5 mr-2 truncate text-sm">
        <span className="font-semibold">{items.length}</span>
        <span className="hidden sm:inline"> product{items.length === 1 ? '' : 's'} in enquiry list</span>
      </span>
      <Link
        href="/request-quote?list=1"
        className="shrink-0 rounded-full bg-brass-500 px-4 py-2 text-[13px] font-semibold text-brand-950 transition-colors hover:bg-brass-300"
      >
        Request quote
      </Link>
      <button
        type="button"
        onClick={clear}
        aria-label="Clear enquiry list"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-brand-200 hover:text-white"
      >
        <X size={15} aria-hidden />
      </button>
    </div>
  )
}
